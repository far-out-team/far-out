// Graphics engine: PCSS soft shadows, GPU-made textures and flow maps, planar reflections, and the post chain
// (ambient occlusion + volumetric light, bloom, tone mapping).
{ // Percentage-closer soft shadows: find what blocks the sun, then blur more the farther away the blocker is.
 const f=`
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 vec2 vogel(int i,float n,float a){float r=sqrt((float(i)+.5)/n),t=float(i)*2.39996323+a;return vec2(cos(t),sin(t))*r;}
 float PCSS(sampler2D m,vec4 c,float K){float a=ign(gl_FragCoord.xy)*6.2831853,sr=clamp(K*.035,.0006,.02),zb=0.,nb=0.;
  for(int i=0;i<10;i++){float d=unpackRGBAToDepth(texture2D(m,c.xy+vogel(i,10.,a)*sr));if(d<c.z){zb+=d;nb+=1.;}}
  if(nb<.5)return 1.;zb/=nb;float w=clamp((c.z-zb)*K,.00035,.022),s=0.;
  for(int i=0;i<PCSS_N;i++)s+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+vogel(i,float(PCSS_N),a)*w)));
  return s/float(PCSS_N);}
 `;
 const C=THREE.ShaderChunk;C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace('#ifdef USE_SHADOWMAP','#ifdef USE_SHADOWMAP\n#define PCSS_N 16\n'+f).replace('#if defined( SHADOWMAP_TYPE_PCF )','return PCSS(shadowMap,shadowCoord,shadowRadius);\n#if defined( SHADOWMAP_TYPE_PCF )');
}
const QUADV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function makeGfx(ren){
 const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);qm.frustumCulled=false;qs.add(qm);
 const pass=(m,t)=>{qm.material=m;ren.setRenderTarget(t||null);ren.render(qs,qc)};
 const mk=(fs,u={})=>new THREE.ShaderMaterial({vertexShader:QUADV,fragmentShader:'varying vec2 v;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
 // ---- textures drawn once on the GPU; every one tiles
 const TN=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float tn(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,w),b=mod(i+1.,w);return mix(mix(h2(a),h2(vec2(b.x,a.y)),f.x),mix(h2(vec2(a.x,b.y)),h2(b),f.x),f.y);}
 float tf(vec2 u,float s){float r=0.,a=.5;for(int i=0;i<6;i++){r+=a*tn(u*s,s);s*=2.;a*=.5;}return r;}
 vec2 tc(vec2 u,float s){vec2 p=u*s,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,s),o=vec2(h2(c),h2(c+7.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}`;
 const bake=(n,fs)=>{const t=new THREE.WebGLRenderTarget(n,n,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false});t.texture.anisotropy=8;const m=mk(TN+fs);pass(m,t);m.dispose();ren.setRenderTarget(null);return t.texture};
 const ground=bake(1024,`void main(){float n=tf(v,6.);
  float soil=clamp(n*.75+.35*(1.-tc(v+n*.03,22.).x)*tf(v+.3,12.),0.,1.);
  float w=tf(v+.7,3.);float rip=pow(.5+.5*sin(6.2831853*(14.*v.y+3.*w+1.2*sin(6.2831853*v.x))),1.6)*.75+.25*tf(v,24.);
  vec2 c=tc(v+(n-.5)*.05,9.),c2=tc(v+.4,27.);float rock=clamp(smoothstep(0.,.16,c.y)*.55+smoothstep(0.,.2,c2.y)*.2+n*.3,0.,1.);
  float gr=0.;for(int i=0;i<3;i++){float f=float(i);vec2 q=v+vec2(f*.31,f*.17);gr=max(gr,tn(vec2(q.x*150.+6.*tn(q*20.,20.),q.y*24.),6.+144.*step(0.,1.))*(1.-f*.15));}
  gl_FragColor=vec4(soil,rip,rock,clamp(gr*.7+n*.35,0.,1.));}`);
 // flow map: a swirling, divergence-free current stored in RG, plus ripple height in B
 const flow=bake(512,`void main(){float e=.004;float a=tf(v,3.),b=tf(v+vec2(e,0.),3.),c=tf(v+vec2(0.,e),3.);vec2 f=vec2(c-a,a-b)/e*.16;float r=1.-abs(2.*tf(v,10.)-1.);gl_FragColor=vec4(clamp(f*.5+.5,0.,1.),r*r,tf(v+.5,18.));}`);
 // ---- post chain
 const HF=THREE.HalfFloatType,rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:HF,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,...o});
 let S=null,A=null,A2=null,B=[],ms=null;const U=o=>Object.fromEntries(Object.entries(o).map(([k,x])=>[k,{value:x}]));
 const aoM=mk(`uniform sampler2D tD,tS,tF;uniform mat4 pi,cw,sm,pj;uniform vec3 sd,cp;uniform vec2 px;uniform float R,K,far,on,vo,ca,tm;
  #include <packing>
  vec3 vp(vec2 u){u=(floor(u/px+.25)+.5)*px;vec4 p=pi*vec4(u*2.-1.,texture2D(tD,u).r*2.-1.,1.);return p.xyz/p.w;}
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){float d=texture2D(tD,v).r;vec3 P=vp(v);float ao=1.,n0=ign(gl_FragCoord.xy);
   if(on>.5&&d<.99999){vec3 r=vp(v+vec2(px.x,0.)),l=vp(v-vec2(px.x,0.)),u=vp(v+vec2(0.,px.y)),b=vp(v-vec2(0.,px.y));vec3 dx=abs(r.z-P.z)<abs(P.z-l.z)?r-P:P-l,dy=abs(u.z-P.z)<abs(P.z-b.z)?u-P:P-b;vec3 N=normalize(cross(dx,dy));
    float rad=R*pj[1][1]*.5/-P.z,o=0.;rad=min(rad,.09);for(int i=0;i<14;i++){float t=float(i)*2.39996+n0*6.283,q=(float(i)+.6)/14.;vec2 uv=v+vec2(cos(t)*px.x/px.y,sin(t))*rad*q;if(uv.x<=0.||uv.x>=1.||uv.y<=0.||uv.y>=1.)continue;vec3 s=vp(uv)-P;float dd=dot(s,s);o+=max(0.,dot(s,N)-.03*R)/(dd+.02*R*R)*max(0.,1.-dd/(R*R*2.));}ao=clamp(1.-o*R*.17,0.,1.);}
   float L=0.;if(vo>.5){vec3 w=(cw*vec4(P,1.)).xyz,D=w-cp;float len=min(length(D),far);D=normalize(D);float st=len/20.;vec3 p=cp+D*st*n0;for(int i=0;i<20;i++){vec4 s=sm*vec4(p,1.);float lit=1.;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.)lit=step(s.z-.002,unpackRGBAToDepth(texture2D(tS,s.xy)));
     if(ca>0.){vec2 q=(p.xz-sd.xz/max(sd.y,.2)*p.y)*.035;lit*=1.-ca+ca*2.6*pow(texture2D(tF,q+tm*.006).b*texture2D(tF,q*1.3-tm*.005).b,1.3);}
     L+=lit;p+=D*st;}L=L/20.*(1.-exp(-len*K));float c=dot(D,sd);L*=.35+1.1*pow(max(0.,c*.5+.5),5.);}
   gl_FragColor=vec4(ao,L,-P.z,1.);}`,U({tD:null,tS:null,tF:flow,pi:new THREE.Matrix4(),cw:new THREE.Matrix4(),sm:new THREE.Matrix4(),pj:new THREE.Matrix4(),sd:new THREE.Vector3(),cp:new THREE.Vector3(),px:new THREE.Vector2(),R:.5,K:.02,far:60,on:1,vo:1,ca:0,tm:0}));
 const blM=mk(`uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,v);vec2 s=vec2(0.);float w=0.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec4 q=texture2D(t,v+(vec2(x,y)+.5)*px);float k=1./(1.+20.*abs(q.b-c.b)/max(c.b,.1));s+=q.rg*k;w+=k;}gl_FragColor=vec4(s/w,c.b,1.);}`,U({t:null,px:new THREE.Vector2()}));
 const prM=mk(`uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 c=min(texture2D(t,v+px*vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)).rgb,vec3(12.));if(!(c.r+c.g+c.b>=0.))c=vec3(0.);float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(.95,1.9,l);}gl_FragColor=vec4(s*.25,1.);}`,U({t:null,px:new THREE.Vector2()}));
 const dnM=mk(`uniform sampler2D t;uniform vec2 px;void main(){vec4 s=texture2D(t,v)*.5;for(int i=0;i<4;i++)s+=texture2D(t,v+px*vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.))*.125;gl_FragColor=s;}`,U({t:null,px:new THREE.Vector2()}));
 const upM=mk(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture2D(t,v+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(s/16.+texture2D(b,v).rgb,1.);}`,U({t:null,b:null,px:new THREE.Vector2()}));
 const fnM=mk(`uniform sampler2D t,a,b;uniform vec3 sc;uniform float ex,bl,vs,fd;vec3 fit(vec3 x){vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.432951)+.238081;return a/b;}
  void main(){vec3 c=texture2D(t,v).rgb;if(!(c.r+c.g+c.b>=0.))c=vec3(.2);vec4 g=texture2D(a,v);float f=exp(-pow(g.b*fd,2.));c*=mix(1.,mix(.28,1.,g.r),f);c+=sc*g.g*vs;c+=texture2D(b,v).rgb*bl;c*=ex/.6;
  c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=fit(c);c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;c=clamp(c,0.,1.);
  vec2 q=v-.5;c*=1.-.28*dot(q,q);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,U({t:null,a:null,b:null,sc:new THREE.Color(),ex:.95,bl:.1,vs:1,fd:.01}));
 const wht=new THREE.DataTexture(new Uint8Array([255,0,0,255]),1,1,THREE.RGBAFormat),blk=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);wht.needsUpdate=blk.needsUpdate=true;
 const G={on:{ao:1,vol:1,bloom:1},ground,flow,q:2,vol:.5,volK:.02,volFar:70,ao:.5,ca:0,fogD:.01,sunC:fnM.uniforms.sc.value,W:0,H:0};
 const alloc=()=>{const v=ren.getDrawingBufferSize(new THREE.Vector2()),w=v.x,h=v.y,m=true;if(S&&G.W==w&&G.H==h&&ms==m)return;[S,A,A2,...B].forEach(t=>{t?.depthTexture?.dispose();t?.dispose()});ms=m;G.W=w;G.H=h;const dt=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);dt.minFilter=dt.magFilter=THREE.NearestFilter;const o={type:HF,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:false};S=m?new THREE.WebGLMultisampleRenderTarget(w,h,o):new THREE.WebGLRenderTarget(w,h,o);S.depthTexture=dt;if(m)S.samples=4;A=rt(w/2,h/2);A2=rt(w/2,h/2);B=[];for(let i=1;i<=6;i++)B.push(rt(w/2**i,h/2**i),rt(w/2**i,h/2**i))};
 // Quality 0 low, 1 medium, 2 high
 G.render=(scene,cam,sun,t)=>{alloc();ren.setRenderTarget(S);ren.clear();ren.render(scene,cam);const u=aoM.uniforms,go=G.q>=1;
  if(go){u.tD.value=S.depthTexture;u.tS.value=sun.shadow.map?sun.shadow.map.texture:wht;u.vo.value=G.on.vol&&sun.shadow.map&&sun.castShadow?1:0;u.on.value=G.on.ao;u.pi.value.copy(cam.projectionMatrixInverse);u.pj.value.copy(cam.projectionMatrix);u.cw.value.copy(cam.matrixWorld);u.sm.value.copy(sun.shadow.matrix);u.cp.value.setFromMatrixPosition(cam.matrixWorld);u.px.value.set(1/G.W,1/G.H);u.R.value=G.ao;u.K.value=G.volK;u.far.value=G.volFar;u.ca.value=G.ca;u.tm.value=t;u.sd.value.copy(sun.position).sub(sun.target.position).normalize();pass(aoM,A);blM.uniforms.t.value=A.texture;blM.uniforms.px.value.set(2/G.W,2/G.H);pass(blM,A2)}
  const n=G.q>=1?6:4;prM.uniforms.t.value=S.texture;prM.uniforms.px.value.set(1/G.W,1/G.H);pass(prM,B[0]);for(let i=1;i<n;i++){dnM.uniforms.t.value=B[(i-1)*2].texture;dnM.uniforms.px.value.set(1/B[(i-1)*2].width,1/B[(i-1)*2].height);pass(dnM,B[i*2])}
  let last=B[(n-1)*2];for(let i=n-2;i>=0;i--){upM.uniforms.t.value=last.texture;upM.uniforms.b.value=B[i*2].texture;upM.uniforms.px.value.set(1/last.width,1/last.height);pass(upM,B[i*2+1]);last=B[i*2+1]}
  const f=fnM.uniforms;f.t.value=S.texture;f.a.value=go?A2.texture:wht;f.b.value=last.texture;f.vs.value=go&&G.on.vol?G.vol:0;f.bl.value=G.on.bloom?.11:0;f.fd.value=G.fogD;pass(fnM,null)};
 // ---- mirror camera for flat water at height y
 const mc=new THREE.PerspectiveCamera(),mt=rt(640,400,{depthBuffer:true}),mm=new THREE.Matrix4(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),pl=new THREE.Plane(),cl=new THREE.Vector4(),qv=new THREE.Vector4(),v0=new THREE.Vector3(),v1=new THREE.Vector3();
 G.mirror=mt.texture;G.mirrorM=mm;
 G.reflect=(scene,cam,y,hide)=>{cam.updateMatrixWorld();v0.setFromMatrixPosition(cam.matrixWorld);mc.position.set(v0.x,2*y-v0.y,v0.z);v1.set(0,0,-1).transformDirection(cam.matrixWorld);v1.y*=-1;mc.up.set(0,1,0).transformDirection(cam.matrixWorld);mc.up.y*=-1;mc.up.negate();mc.up.set(0,-1,0);mc.lookAt(v0.set(mc.position.x+v1.x,mc.position.y+v1.y,mc.position.z+v1.z));mc.updateMatrixWorld();mc.projectionMatrix.copy(cam.projectionMatrix);
  mm.copy(bias).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse.copy(mc.matrixWorld).invert());
  pl.setComponents(0,1,0,-(y-.03)).applyMatrix4(mc.matrixWorldInverse);cl.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const p=mc.projectionMatrix,e=p.elements;qv.x=(Math.sign(cl.x)+e[8])/e[0];qv.y=(Math.sign(cl.y)+e[9])/e[5];qv.z=-1;qv.w=(1+e[10])/e[14];cl.multiplyScalar(2/cl.dot(qv));e[2]=cl.x;e[6]=cl.y;e[10]=cl.z+1;e[14]=cl.w;
  hide.forEach(o=>{o._v=o.visible;o.visible=false});const au=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(mt);ren.clear();ren.render(scene,mc);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=au;hide.forEach(o=>o.visible=o._v)};
 return G}
