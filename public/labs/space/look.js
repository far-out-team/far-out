// How everything looks: noise, sky, baked planet surfaces, stars, galaxies, the black hole and the final camera pass.
const T=THREE,TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rng=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const C=h=>new T.Color(h).convertSRGBToLinear(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const U={t:{value:0},sun:{value:V(0,0,0)},sky:{value:null},px:{value:1},lamp:{value:new T.Vector4(0,0,0,1)}};// shared by every shader: time, where the light is, the sky

// Noise comes from one small block of random numbers on the graphics card, which keeps every shader short and quick to start.
const GL2=(()=>{try{return!!document.createElement('canvas').getContext('webgl2')}catch{return false}})();
U.nz={value:null};if(GL2){const n=64,d=new Uint8Array(n*n*n),r=rng(9);for(let i=0;i<d.length;i++)d[i]=r()*256;const x=new T.DataTexture3D(d,n,n,n);x.format=T.RedFormat;x.type=T.UnsignedByteType;x.minFilter=x.magFilter=T.LinearFilter;x.wrapS=x.wrapT=x.wrapR=T.RepeatWrapping;x.unpackAlignment=1;x.needsUpdate=true;U.nz.value=x}
const SM=o=>new T.ShaderMaterial({...o,uniforms:{...o.uniforms,...(GL2?{nz:U.nz}:{})}});
const NOISE=`
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
${GL2?`uniform highp sampler3D nz;float n3(vec3 x){vec3 i=floor(x),f=x-i;return textureLod(nz,(i+f*f*(3.-2.*f)+.5)/64.,0.).r;}`:`float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`}
const mat3 RM=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=RM*p*2.03;a*=.5;}return s;}
float fb3(vec3 p){return n3(p)*.55+n3(RM*p*2.03)*.28+n3(p*4.1+7.)*.17;}
`;

// ---- the renderer: draws to a high range picture, adds glow around bright things, then grades it like film
function makeView(canvas){
 const ren=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__shot});
 ren.outputEncoding=T.LinearEncoding;ren.toneMapping=T.NoToneMapping;ren.autoClear=true;
 const gl2=ren.capabilities.isWebGL2,cam=new T.PerspectiveCamera(62,1,.15,9000),tri=new T.BufferGeometry;tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const fsC=new T.OrthographicCamera(-1,1,1,-1,0,1),fsS=new T.Scene,fsM=new T.Mesh(tri);fsM.frustumCulled=false;fsS.add(fsM);
 const pass=(m,to)=>{fsM.material=m;ren.setRenderTarget(to);ren.render(fsS,fsC)};
 const vs='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',sm=(f,un)=>SM({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false});
 const down=sm(`uniform sampler2D a;uniform vec2 px;uniform float k;vec3 s(vec2 o){vec3 c=texture2D(a,u+o*px).rgb;return (c.r+c.g+c.b>=0.&&c.r+c.g+c.b<1e6)?min(c,vec3(14.)):vec3(0.);}
  void main(){vec3 c=s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(2,0))+s(vec2(-2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625;if(k>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(k,k*2.4,l);}gl_FragColor=vec4(c,1.);}`,{a:{value:null},px:{value:new T.Vector2},k:{value:0}});
 const up=sm(`uniform sampler2D a,b;uniform vec2 px;uniform float m;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(a,u+vec2(x,y)*px).rgb*w;}gl_FragColor=vec4(c/16.*m+texture2D(b,u).rgb,1.);}`,{a:{value:null},b:{value:null},px:{value:new T.Vector2},m:{value:1}});
 const last=sm(`uniform sampler2D a,b;uniform float fl,wp,t,ex;uniform vec3 fc;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 q=u-.5;vec3 c;if(wp>.001){c=vec3(0.);for(int i=0;i<9;i++){vec2 w=.5+q*(1.-wp*float(i)/9.);c+=texture2D(a,w).rgb;}c/=9.;}else c=texture2D(a,u).rgb;
   c+=texture2D(b,u).rgb*.16;c*=1.-dot(q,q)*.62;c=aces(c*ex);c=pow(c,vec3(1./2.2));c=mix(c,fc,fl);c+=(fract(sin(dot(u*913.+fract(t),vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},fl:{value:0},wp:{value:0},t:U.t,ex:{value:1.15},fc:{value:new T.Color(1,1,1)}});
 let rt,mips=[],W=0,H=0,dpr=1,q=2;
 const size=()=>{W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;const p=Math.min(devicePixelRatio||1,[.8,1,1.5][q])*([.85,1,1][q]);dpr=p;ren.setPixelRatio(p);ren.setSize(W,H,false);const w=Math.max(2,W*p|0),h=Math.max(2,H*p|0);U.px.value=h;
  rt?.dispose();mips.forEach(m=>m.dispose());const o={type:gl2?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,stencilBuffer:true};rt=gl2&&q>0?new T.WebGLMultisampleRenderTarget(w,h,o):new T.WebGLRenderTarget(w,h,o);if(rt.samples)rt.samples=4;
  mips=[];for(let i=0,a=w,b=h;i<(q?6:5);i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);mips.push(new T.WebGLRenderTarget(a,b,{type:o.type,format:T.RGBAFormat,depthBuffer:false}))}
  cam.aspect=W/H;cam.updateProjectionMatrix()};
 return{ren,cam,gl2,last,pass,sm,size,get q(){return q},setQ(v){q=clamp(v,0,2)|0;size()},get W(){return W},get H(){return H},
  draw(sc,eye){ren.setRenderTarget(rt);ren.render(sc,eye||cam);let src=rt;mips.forEach((m,i)=>{down.uniforms.a.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);down.uniforms.k.value=i?0:.62;pass(down,m);src=m});
   // glow is gathered upward into spare targets, smallest first
   for(let i=mips.length-2;i>=0;i--){const m=mips[i];m.up=m.up||(()=>{const r=new T.WebGLRenderTarget(m.width,m.height,{type:m.texture.type,format:T.RGBAFormat,depthBuffer:false});m.addEventListener('dispose',()=>r.dispose());return r})();up.uniforms.a.value=(mips[i+1].up||mips[i+1]).texture;up.uniforms.b.value=m.texture;up.uniforms.px.value.set(1/mips[i+1].width,1/mips[i+1].height);pass(up,m.up)}
   last.uniforms.a.value=rt.texture;last.uniforms.b.value=mips[0].up.texture;pass(last,null)}};
}

// ---- the sky: painted once per place onto a cube around you, so it is there in every direction
function makeSky(view){
 const cube=new T.WebGLCubeRenderTarget(matchMedia('(pointer:coarse)').matches?768:1280,{type:view.gl2?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cc=new T.CubeCamera(.1,50,cube),sc=new T.Scene;U.sky.value=cube.texture;
 const m=SM({side:T.BackSide,depthWrite:false,uniforms:{ax:{value:V(.35,.86,.36).normalize()},co:{value:V(-.5,.1,-.86).normalize()},A:{value:C('#3a4a8c')},B:{value:C('#a8443c')},k:{value:.4},w:{value:1},web:{value:0},sd:{value:3}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+`varying vec3 d;uniform vec3 ax,co,A,B;uniform float k,w,web,sd;
  void main(){vec3 n=normalize(d);vec3 c=vec3(.0011,.0013,.0024);
   float la=dot(n,ax),cen=max(dot(n,co),0.);float wob=(fb(n*2.2+sd)-.5)*.34;la+=wob*.5;
   float band=exp(-la*la*(17.-7.*cen)),thin=exp(-la*la*95.);float cl=fb(n*4.+sd*2.),fine=fb(n*15.+3.);
   vec3 mw=mix(vec3(.30,.40,.72),vec3(1.,.70,.44),smoothstep(.1,.95,cen)+(cl-.5)*.5);
   float dust=smoothstep(.40,.66,fb(n*6.5+9.+cl))*exp(-la*la*42.);
   float gl=band*(.018+.05*cen*cen+.11*pow(cen,9.))*(.35+1.5*cl*cl+.8*fine*cl);
   c+=mw*gl*(1.-.9*dust)*w;c+=vec3(.5,.16,.08)*dust*band*.010*w;
   float g=n3(n*340.),g2=n3(n*620.+5.);c+=mix(vec3(.75,.85,1.),vec3(1.,.8,.6),h3(floor(n*300.)))*(pow(g,20.)*1.1+pow(g2,15.)*.7)*(.012+band*.8)*w*(1.-.8*dust);
   vec3 q=n*1.7+sd;vec3 wr=vec3(fb(q+1.),fb(q+5.2),fb(q+9.7));float f=fb(q*1.4+wr*2.6),r=1.-abs(2.*fb(q*2.3+wr*1.8+4.)-1.);
   float neb=smoothstep(.44,.86,f)*(.35+.65*wr.x);vec3 nc=mix(A,B,smoothstep(.35,.68,wr.y+(f-.5)*.4));
   c+=nc*neb*k*(.22+1.35*pow(r,5.))*.5;c+=mix(nc,vec3(1.,.86,.7),.5)*pow(neb,3.)*pow(r,12.)*k*.8;c*=1.-.75*smoothstep(.55,.8,fb(q*3.1+wr*3.))*step(.01,k)*min(1.,k);
   if(web>0.){vec3 p=n*3.2;vec3 z=vec3(fb(p),fb(p+3.),fb(p+7.))*1.5;float a=1.-abs(2.*fb(p*1.2+z)-1.),b=1.-abs(2.*fb(p*2.6+z+4.)-1.);float lg=smoothstep(.35,.7,fb(p*.6+11.));c+=web*(mix(vec3(.10,.10,.46),vec3(.85,.30,.42),b*b)*pow(a,14.)*.055*(.25+lg)+vec3(.75,.7,1.)*pow(a*b,22.)*.35*lg);
    vec3 e=n*46.,i=floor(e),h=h33(i),o=e-i-.5-(h-.5)*.6;float s=length(o*(1.+2.*h.zxy));c+=web*mix(vec3(1.,.72,.45),vec3(.55,.7,1.),h.y)*exp(-s*s*130.)*step(.72,h.x)*.55;}
   gl_FragColor=vec4(max(c,0.),1.);}`});
 sc.add(new T.Mesh(new T.SphereGeometry(20,32,24),m));
 // sharp stars drawn as points, always infinitely far away
 const R=rng(5),n=7000,p=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n),tint=['#9bb8ff','#c4d4ff','#ffffff','#fff1dc','#ffd9a6','#ffb27a'].map(C);
 for(let i=0;i<n;i++){let a;do{a=V(R()*2-1,R()*2-1,R()*2-1)}while(a.lengthSq()>1||a.lengthSq()<.01);a.normalize();if(i%5<2){const x=V(.35,.86,.36).normalize();a.addScaledVector(x,-a.dot(x)*(.75+.25*R())).normalize()}a.toArray(p,i*3);const b=Math.pow(R(),7);s[i]=1.05+b*2.6;const q=tint[Math.min(5,R()*6|0)];const k=.16+b*5;c[i*3]=q.r*k;c[i*3+1]=q.g*k;c[i*3+2]=q.b*k}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('s',new T.BufferAttribute(s,1));
 const stars=new T.Points(g,SM({transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,uniforms:{px:U.px,st:{value:0}},vertexShader:'attribute float s;attribute vec3 color;varying vec3 c;uniform float px,st;void main(){c=color;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;gl_Position.z*=.99999;gl_PointSize=max(1.5,s*px/620.);}',fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-d*d*4.)*smoothstep(1.,.7,d),1.);}'}));stars.frustumCulled=false;stars.renderOrder=-5;
 const pm=new T.PMREMGenerator(view.ren);let env;
 return{cube,stars,paint(o){const u=m.uniforms;u.A.value=C(o.a);u.B.value=C(o.b);u.k.value=o.k;u.w.value=o.w;u.web.value=o.web||0;u.sd.value=o.seed;cc.update(view.ren,sc);
   // what shiny metal reflects: the sky, a hard sun and the planet below
   const e=new T.Scene,b=new T.Mesh(new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:C(o.low||'#141826'),side:T.BackSide}));b.scale.y=1;e.add(b);const L=new T.Mesh(new T.SphereGeometry(1.1,12,8),new T.MeshBasicMaterial({color:new T.Color(26,24,21)}));L.position.copy(o.L).normalize().multiplyScalar(7);e.add(L);if(o.glow){const q=new T.Mesh(new T.SphereGeometry(5,20,12),new T.MeshBasicMaterial({color:C(o.glow)}));q.position.set(0,-9,0);e.add(q)}
   env?.dispose();env=pm.fromScene(e,.03);view.ren.setRenderTarget(null);return env.texture}};
}

// ---- planet surfaces, painted once each. rgb is colour (square rooted), alpha is height
const BAKE=NOISE+`varying vec2 u;uniform vec3 a,b,c,e;uniform float s,k,enc;uniform sampler2D land;
float crat(vec3 p){float o=0.,f=3.,w=.55;for(int k=0;k<4;k++){vec3 q=p*f+float(k)*7.3,i=floor(q-.5);float c=0.;for(int j=0;j<8;j++){vec3 g=i+vec3(mod(float(j),2.),mod(floor(float(j)*.5),2.),floor(float(j)*.25)),h=h33(g+s);float r=(.14+.32*h.z*h.z)*step(.8,h.x+h.y)+1e-4,d=length(q-g-.25-h*.5)/r;c+=(smoothstep(1.3,1.,d)*smoothstep(.72,1.,d)*.55-smoothstep(.95,.35,d)*.8)*r;}o+=c*w;f*=2.27;w*=.55;}return o;}
void main(){float ph=u.x*6.2831853,th=(1.-u.y)*3.14159265;vec3 n=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));vec3 col;float h=0.;
 
#if MODE==0
 {float f=fb(n*2.2+s),g=fb(n*7.+s*2.),m=fb(n*28.+s);h=f*.5+g*.25+m*.08;h+=k*crat(n);col=mix(a,b,smoothstep(.34,.64,f+(g-.5)*.4));col=mix(col,c,smoothstep(.55,.75,g)*.55);col*=.72+.55*m;col*=.8+.5*clamp(h-.2,0.,1.);if(e.r>=0.){float cap=smoothstep(.86,.94,abs(n.y)+(g-.5)*.12);col=mix(col,e,cap);}}

#elif MODE==1
 {float w=fb(vec3(n.x*2.,n.y*7.,n.z*2.)+s);vec3 q=vec3(n.x*3.,n.y*15.,n.z*3.)+s;float t1=fb(q+vec3(w*1.6,0.,w*1.6)*k),t2=fb(q*vec3(3.,2.3,3.)+t1*3.*k);float y=n.y+(t1-.5)*.07*k+(t2-.5)*.03*k;float bd=.5+.5*sin(y*21.+sin(y*9.+s)*2.2);float bb=.5+.5*sin(y*47.+s*3.);
  col=mix(a,b,smoothstep(.2,.8,bd));col=mix(col,c,smoothstep(.55,1.,bb)*.55);col*=.80+.42*t2;col=mix(col,a*.62,smoothstep(.72,1.,abs(n.y))*.7);
  if(e.r>=0.){vec3 sp=normalize(vec3(.55,-.36,.72));vec3 dd=n-sp;float r=length(vec2(length(dd.xz)*.62,dd.y*1.35))/.17;float sw=fb(vec3(r*5.,atan(dd.y,dd.x)*1.5+r*4.,1.));col=mix(col,vec3(.98,.86,.72),smoothstep(1.5,1.05,r)*.5);col=mix(col,e*(.75+.6*sw),smoothstep(1.08,.8,r));}h=t2*.02;}

#elif MODE==2
 {vec2 q=u;vec3 wv=vec3(fb(n*30.),fb(n*30.+9.),0.)-.48;float l=texture2D(land,q+wv.xy*.007).r;float f=fb(n*6.+3.),g=fb(n*24.);float ld=smoothstep(.40,.56,l+(g-.5)*.16);float lat=abs(n.y);
  vec3 sea=mix(vec3(.004,.022,.085),vec3(.010,.085,.16),smoothstep(.12,.45,l)+.25*g);
  float dry=exp(-(lat-.40)*(lat-.40)/.0225)*smoothstep(.30,.60,f+.12);vec3 gr=mix(vec3(.035,.085,.022),vec3(.11,.13,.045),g);vec3 ld3=mix(gr,vec3(.50,.33,.17),clamp(dry*1.35,0.,1.));ld3=mix(ld3,vec3(.20,.17,.12),smoothstep(.62,.80,lat));ld3*=.62+.8*g;
  float ic=smoothstep(.885,.93,lat+(g-.5)*.10+(n.y<0.?.02:0.));if(n.y>.8&&l>.5)ic=max(ic,smoothstep(.80,.92,lat+(f-.5)*.3));col=mix(sea,ld3,ld);col=mix(col,vec3(.82,.88,.94),ic);h=ld*(.30+.7*fb(n*18.)*g*1.6)+ic*.2;}

#elif MODE==3
 {vec3 w=vec3(fb(n*2.6+s),fb(n*2.6+s+4.),fb(n*2.6+s+8.))-.5;float lat=n.y;vec3 q=n*vec3(3.4,5.2,3.4)+w*2.4+s;float f=fb(q),g=fb(q*3.6+w*3.),d=fb(q*11.);float bn=.10*cos(lat*9.)+.07*cos(lat*17.);float v=smoothstep(.54,.80,f*.62+g*.30+d*.14+bn);v*=.45+.7*d;col=vec3(clamp(v*1.25,0.,1.));h=col.r;}

#elif MODE==5
 {vec3 wv=vec3(fb(n*30.),fb(n*30.+9.),0.)-.48;float l=texture2D(land,u+wv.xy*.007).r;float f=fb(n*6.+3.),g=fb(n*24.);l+=(g-.5)*.1;float rd=1.-abs(2.*fb(n*7.5+4.)-1.);float mt=pow(rd,5.)*smoothstep(.42,.6,fb(n*2.7+8.))*1.3+.28*fb(n*13.);
  float el=l<.48?.5*smoothstep(-.12,.48,l+(f-.5)*.12*(1.-smoothstep(.3,.48,l))):.5+.02+.46*mt*smoothstep(.47,.8,l);float lat=abs(n.y);float dry=exp(-(lat-.40)*(lat-.40)/.0225)*smoothstep(.30,.60,f+.12);col=vec3(el,g,dry);h=el*.5+.5*fb(n*40.)*.25;}

#elif MODE==6
 {vec3 w=vec3(fb(n*1.6+s),fb(n*1.6+s+5.2),fb(n*1.6+s+9.7));float f=fb(n*6.+3.+s),g=fb(n*24.+s);float l=fb(n*k+w*1.9+s*1.7);float rd=1.-abs(2.*fb(n*7.5+4.+s)-1.);float el=clamp((l-.485)*2.5+.44+(g-.5)*.10,0.,1.);float mt=pow(rd,5.)*smoothstep(.40,.6,fb(n*2.7+8.+s));el=el<.5?el:.5+(el-.5)*.45+.42*mt*smoothstep(.5,.62,el);float lat=abs(n.y);float dry=exp(-(lat-.36)*(lat-.36)/.03)*smoothstep(.34,.62,f+.1);col=vec3(el,g,dry);h=el*.5+.5*fb(n*40.+s)*.25;}

#else
 {float f=fb(n*2.6+s),r=1.-abs(2.*fb(n*4.+s+f)-1.),g=fb(n*20.);col=mix(a,b,f);col=mix(col,c,pow(r,10.)*k);col*=.8+.35*g;h=g*.1-pow(r,10.)*.1*k;}
#endif

 gl_FragColor=vec4(enc>.5?sqrt(max(col,0.)):col,h);}`;
function makeBaker(view){const un={a:{value:0},b:{value:0},c:{value:0},e:{value:0},s:{value:0},k:{value:1},enc:{value:1},land:{value:null}},MM={},mat=i=>MM[i]=MM[i]||view.sm(`\n#define MODE ${i}\n`+BAKE.replace('varying vec2 u;',''),un);const white=new T.DataTexture(new Uint8Array([90,90,90,255]),1,1);white.needsUpdate=true;un.land.value=white;
 const ready=new Promise(ok=>{const im=new Image;im.onload=()=>{const t=new T.Texture(im);t.wrapS=T.RepeatWrapping;t.needsUpdate=true;un.land.value=t;ok()};im.onerror=ok;im.src=LAND});const cache={};
 return{ready,bake(key,o,w=1024){if(cache[key])return cache[key];const f=o.enc===0;const rt=new T.WebGLRenderTarget(w,w/2,{type:f&&view.gl2?T.HalfFloatType:T.UnsignedByteType,format:T.RGBAFormat,depthBuffer:false,generateMipmaps:view.gl2,minFilter:view.gl2?T.LinearMipmapLinearFilter:T.LinearFilter,wrapS:T.RepeatWrapping});rt.texture.anisotropy=8;
  const N=new T.Color(-1,-1,-1);un.a.value=C(o.a||'#888');un.b.value=C(o.b||'#666');un.c.value=C(o.c||'#aaa');un.e.value=o.e?C(o.e):N;un.s.value=o.s||1;un.k.value=o.k??1;un.enc.value=f||o.raw?0:1;view.pass(mat(o.m||0),rt);view.ren.setRenderTarget(null);return cache[key]=rt.texture}}}

// ---- a planet, lit by the real sun position, with bump, ocean glint, clouds, city lights and air
const PV='varying vec2 u;varying vec3 N,W,O,K,A;void main(){u=uv;O=position;K=vec3(1.);mat4 M=modelMatrix;\n#ifdef USE_INSTANCING\nM=M*instanceMatrix;\n#endif\n#ifdef USE_INSTANCING_COLOR\nK=instanceColor;\n#endif\nN=normalize(mat3(M)*normal);A=mat3(M)*vec3(0.,1.,0.);vec4 w=M*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
function planetMat(map,o={}){return SM({extensions:{derivatives:true},uniforms:{map:{value:map},cl:{value:o.clouds||null},hc:{value:o.clouds?1:0},sun:U.sun,lamp:U.lamp,t:U.t,air:{value:C(o.air||'#000')},ak:{value:o.air?(o.ak??1):0},bump:{value:o.bump??1},sea:{value:o.sea||0},lc:{value:o.light?C(o.light):new T.Color(1,.965,.91)},far:{value:o.far??1},sun2:{value:V(0,0,1)},lc2:{value:new T.Color(0,0,0)},ring:{value:o.ring||0}},vertexShader:PV,fragmentShader:NOISE+`varying vec2 u;varying vec3 N,W,O,K,A;uniform vec4 lamp;uniform sampler2D map,cl;uniform float hc,t,ak,bump,sea,far,ring;uniform vec3 sun,air,lc,sun2,lc2;
 void main(){vec4 m=texture2D(map,u);vec3 col=m.rgb*m.rgb*K;vec3 n=normalize(N),v=normalize(cameraPosition-W),l=normalize(sun-W);float raw=dot(n,l);
  vec3 E=normalize(cross(A,n)+1e-5),Nn=cross(n,E);float ew=1./2048.,cl_=max(length(cross(normalize(A),n)),.08);float h0=m.a,hx=texture2D(map,u+vec2(ew,0.)).a-texture2D(map,u-vec2(ew,0.)).a,hy=texture2D(map,u+vec2(0.,ew)).a-texture2D(map,u-vec2(0.,ew)).a;vec3 b=normalize(n-(E*hx/(12.566*ew*cl_)+Nn*hy/(6.283*ew))*bump*far);
  float nl=dot(b,l),li=smoothstep(-.02,.25,raw)*max(nl,0.);float water=sea*(1.-smoothstep(.0,.12,m.a));if(water>.5){b=n;li=max(raw,0.);}
  float c=0.;if(hc>.5){vec2 q=u+vec2(t*.0006,0.);c=texture2D(cl,q).r;c*=c;float sh=texture2D(cl,q+vec2(.0022,.0014)).r;li*=1.-.55*sh*(1.-c);}
  if(sea>.5){vec3 on=O/length(O);float dt=fb3(on*55.)*.6+fb3(on*170.)*.4;col*=mix(1.,.55+.9*dt,1.-water*.8);}vec3 l2=normalize(sun2-W);float raw2=lc2.r+lc2.b>0.?dot(n,l2):-1.;vec3 lq=lamp.xyz-W;vec3 o=col*(li*2.9*lc+smoothstep(-.02,.25,raw2)*max(dot(b,l2),0.)*2.9*lc2+vec3(.012,.015,.026)+vec3(1.,.93,.78)*max(dot(b,normalize(lq)),0.)*1.1*exp(-length(lq)/lamp.w));
  if(water>0.){vec3 h=normalize(l+v);float s=max(dot(n,h),0.);o+=water*lc*(pow(s,260.)*1.6+pow(s,34.)*.14)*smoothstep(0.,.1,raw)*(1.-c);}
  if(sea>.5){float nt=smoothstep(.06,-.12,max(raw,raw2))*(1.-water)*(1.-c);if(nt>0.){float d=smoothstep(.50,.72,fb3(O/length(O)*9.))*pow(n3(O/length(O)*150.),5.)*3.5+pow(n3(O/length(O)*300.),12.)*4.;o+=vec3(1.,.62,.26)*d*nt*.55*step(m.r,.72);}}
  o=mix(o,(lc*(max(raw,0.)*1.25+.008)+lc2*max(raw2,0.)*1.25)*vec3(.94,.97,1.),c*.94);
  float nv=max(dot(n,v),0.);float day=smoothstep(-.28,.35,raw);float tw=exp(-raw*raw/.0169);o+=ak*(air*(pow(max(1.-nv,0.),2.6)*1.55+.055)*day+vec3(1.,.36,.12)*tw*pow(max(1.-nv,0.),1.8)*.38);
  gl_FragColor=vec4(o,1.);}`})}
const airMat=(c,k=1)=>SM({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{sun:U.sun,c:{value:C(c)},k:{value:k}},vertexShader:PV,fragmentShader:'varying vec3 N,W;uniform vec3 sun,c;uniform float k;void main(){vec3 n=normalize(N),v=normalize(cameraPosition-W);float r=dot(n,normalize(sun-W)),e=max(-dot(n,v),0.);float a=pow(clamp(e*2.6,0.,1.),2.4);gl_FragColor=vec4((c*smoothstep(-.35,.4,r)*1.3+vec3(1.,.35,.1)*exp(-(r+.05)*(r+.05)/.0144)*.5)*a*k,1.);}'});
const ringMat=(a,b)=>SM({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{sun:U.sun,a:{value:C(a)},b:{value:C(b)},o:{value:1}},vertexShader:'varying vec3 W,P,Q;varying float s;void main(){P=position;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;Q=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;s=length(modelMatrix[0].xyz);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:NOISE+`varying vec3 W,P,Q;varying float s;uniform float o;uniform vec3 sun,a,b;void main(){float r=length(P.xy);float f=fb(vec3(r*16.,1.,2.)),g=n3(vec3(r*90.,3.,1.));float d=smoothstep(1.22,1.32,r)*smoothstep(2.32,2.26,r);d*=mix(.35,1.,smoothstep(1.48,1.56,r));d*=1.-.93*smoothstep(1.98,2.0,r)*smoothstep(2.08,2.06,r);d*=.45+.75*f*(.6+.6*g);
 vec3 l=normalize(sun-W),k=Q-W;float t=dot(k,l),m=length(k-l*t)/s;float sh=t>0.?smoothstep(.96,1.03,m):1.;gl_FragColor=vec4(mix(b,a,f)*2.1*(sh+.02),clamp(d,0.,.97)*o);}`});

// ---- stars, drawn as glowing balls that always face you. one draw call for all of them
const starGeo=()=>new T.PlaneGeometry(2,2);
const BILL='vec4 q=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float s=length((modelMatrix*instanceMatrix*vec4(1.,0.,0.,0.)).xyz);';
const starMat=()=>SM({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:U.t},vertexShader:`varying vec2 p;varying vec3 c;varying float id,sz;void main(){${BILL}p=position.xy*5.;c=instanceColor;id=fract(dot(instanceMatrix[3].xyz,vec3(.13,.37,.71)));sz=s;vec4 v=viewMatrix*q;v.xy+=position.xy*s*5.;v.z+=s*.6;gl_Position=projectionMatrix*v;}`.replace('varying vec2 p;','varying vec2 p;\n#ifndef USE_INSTANCING_COLOR\nattribute vec3 instanceColor;\n#endif\n'),
 fragmentShader:NOISE+`varying vec2 p;varying vec3 c;varying float id,sz;uniform float t;void main(){float d=length(p);if(d>5.)discard;vec3 o=vec3(0.);float a=0.;float e=max(fwidth(d),.01);
 if(d<1.+e){float z=sqrt(max(0.,1.-d*d));vec3 n=vec3(p,z);float cs=cos(t*.05+id*6.),sn=sin(t*.05+id*6.);n.xz=mat2(cs,-sn,sn,cs)*n.xz;float g=fb3(n*9.+vec3(0.,t*.11,id*30.)),f=fb3(n*2.6+vec3(id*9.,0.,t*.04));float sp=smoothstep(.36,.26,f);float limb=.32+.68*pow(z,.55);vec3 hot=mix(c,vec3(1.,.95,.86)*max(c.r,max(c.g,c.b)),.38*z);o=hot*limb*(.62+1.05*g*g*1.7)*(1.-.72*sp)*2.3+c*pow(1.-z,2.5)*1.6;a=smoothstep(1.+e,1.-e,d);o*=a;}
 float ou=max(d-1.,0.);float an=atan(p.y,p.x);float ry=fb3(vec3(cos(an)*2.4,sin(an)*2.4,d*.42-t*.05+id*20.));float gl=exp(-ou*3.4)*1.05*(.45+1.1*ry)+.075/(ou*ou*1.7+.32)*(.7+.6*ry);gl*=smoothstep(5.,2.4,d);o+=c*gl*(1.-a)*.95;gl_FragColor=vec4(o,a);}`,extensions:{derivatives:true}});
const glowMat=(k=1)=>SM({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:k}},vertexShader:`\n#ifndef USE_INSTANCING_COLOR\nattribute vec3 instanceColor;\n#endif\nvarying vec2 p;varying vec3 c;void main(){${BILL}p=position.xy;c=instanceColor;vec4 v=viewMatrix*q;v.xy+=position.xy*s;gl_Position=projectionMatrix*v;}`,fragmentShader:'varying vec2 p;varying vec3 c;uniform float k;void main(){float d=length(p);gl_FragColor=vec4(c*k*(exp(-d*d*26.)*1.7+exp(-d*7.)*.8)*smoothstep(1.,.5,d),1.);}'});
// ---- galaxies: a tilted disc of arms, dust and pink star nurseries, plus a glowing middle
const galMat=()=>SM({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:U.t},vertexShader:'\n#ifndef USE_INSTANCING_COLOR\nattribute vec3 instanceColor;\n#endif\nvarying vec2 p;varying vec3 c;varying float id;void main(){p=position.xy;c=instanceColor;id=fract(dot(instanceColor,vec3(17.3,31.7,11.9)));gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 p;varying vec3 c;varying float id;uniform float t;void main(){float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);float ty=fract(id*7.);float k=2.4+2.2*fract(id*13.);float arms=id>.82?3.:2.;float sp=a*arms+log(r+.03)*k*arms-t*.02+id*40.;float w=.5+.5*cos(sp);float n=fb3(vec3(p*7.,id*50.)),n2=fb3(vec3(p*19.,id*20.));
 w=pow(w,1.6+r*1.4)*(.35+1.3*n);float el=step(.8,ty);w=mix(w,.32,el);float disk=exp(-r*3.1)*smoothstep(1.,.55,r);float bar=exp(-r*r*46.)*2.6;
 vec3 o=mix(vec3(1.,.74,.48),c,smoothstep(.06,.42,r))*(w*disk*3.4+disk*.42);o+=vec3(1.,.82,.6)*bar;float dst=(1.-el)*smoothstep(.45,.75,.5+.5*cos(sp+1.1))*smoothstep(.40,.62,n)*disk*3.;o*=1.-clamp(dst,0.,.8);o+=(1.-el)*vec3(1.,.22,.42)*smoothstep(.66,.80,n2)*w*disk*5.;o+=vec3(.8,.9,1.)*pow(n3(vec3(p*95.,id*9.)),14.)*disk*9.*(1.-el);
 gl_FragColor=vec4(o*1.25,clamp(dst*.8+disk*.5,0.,.85));}`});
// ---- soft clouds of gas between the stars
const gasMat=(a,b,s)=>SM({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{a:{value:C(a)},b:{value:C(b)},s:{value:s},t:U.t},vertexShader:'varying vec2 p;varying float f;void main(){p=position.xy;vec4 q=modelMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[0].xyz);vec4 v=viewMatrix*q;f=smoothstep(s*.25,s*1.1,-v.z);v.xy+=position.xy*s;gl_Position=projectionMatrix*v;}',fragmentShader:NOISE+`varying vec2 p;varying float f;uniform vec3 a,b;uniform float s,t;void main(){float d=length(p);if(d>1.)discard;vec3 q=vec3(p*1.9,s+t*.006);vec3 w=vec3(fb(q),fb(q+4.),fb(q+8.));float n=fb(q*1.3+w*2.3),r=1.-abs(2.*fb(q*2.+w*1.6)-1.);float m=smoothstep(1.,.15,d+(w.x-.5)*.7);m*=smoothstep(1.,.75,d);float k=smoothstep(.38,.8,n)*m*f;vec3 o=mix(a,b,smoothstep(.35,.65,w.y))*k*(.25+1.5*pow(r,5.));float du=smoothstep(.5,.74,w.z+n*.25)*m*f*.55;gl_FragColor=vec4(o*(1.-du)*.75,clamp(k*.22+du*.5,0.,.8));}`});

// ---- the black hole. light really is bent here, step by step, so you see the far side of its disc and the sky behind it
const holeMat=(hot=1)=>SM({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{t:U.t,sky:U.sky,hot:{value:hot}},vertexShader:'varying vec3 W,Q,X,Y,Z;varying float s;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;Q=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;s=length(modelMatrix[0].xyz);X=normalize(modelMatrix[0].xyz);Y=normalize(modelMatrix[1].xyz);Z=normalize(modelMatrix[2].xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:NOISE+`varying vec3 W,Q,X,Y,Z;varying float s;uniform float t,hot;uniform samplerCube sky;
 void main(){mat3 R=mat3(X,Y,Z);const float RS=9.;vec3 ro=(cameraPosition-Q)*R/s*RS,rd=normalize((W-cameraPosition)*R);float b=dot(ro,rd),c=dot(ro,ro)-RS*RS,h=b*b-c;if(h<0.)discard;float t0=max(0.,-b-sqrt(h));vec3 p=ro+rd*t0,v=rd;float im=length(cross(ro,rd));vec3 hv=cross(p,v);float h2=dot(hv,hv);vec3 col=vec3(0.);float tr=1.;bool in_=false;p+=v*h3(vec3(gl_FragCoord.xy,1.))*.06;
  for(int i=0;i<110;i++){float r=length(p);if(r<1.){in_=true;break;}if(r>RS*1.02&&dot(p,v)>0.)break;float st=clamp(r*.11,.04,.6);if(abs(p.y)<.5&&r<7.)st=min(st,max(.05,abs(p.y)*.5+.05));vec3 o=p;v+=-1.5*h2*p/(r*r*r*r*r)*st;p+=v*st;
   if(o.y*p.y<0.){float k=o.y/(o.y-p.y);vec3 q=mix(o,p,k);float d=length(q.xz);if(d>2.3&&d<7.6){float a=atan(q.z,q.x),w=4.2/pow(d,1.5);float sp=a+t*w*.5;float n=fb(vec3(cos(sp)*d*1.1,sin(sp)*d*1.1,d*2.2)),m=fb(vec3(d*6.,1.,2.));float f=smoothstep(2.3,3.,d)*smoothstep(7.6,4.2,d);vec3 tg=normalize(vec3(-q.z,0.,q.x));float dop=1.+.55*dot(tg,-normalize(v))*sqrt(2.6/d);dop=pow(dop,3.);float T_=pow(2.8/d,1.3);vec3 cc=mix(vec3(1.,.22,.05),vec3(1.,.78,.48),smoothstep(.25,.85,T_));cc=mix(cc,vec3(.86,.93,1.),smoothstep(.85,1.2,T_*dop)*.6);float de=f*(.25+1.25*n*n*1.6)*(.55+.8*m);col+=tr*cc*de*dop*T_*3.4*hot;tr*=1.-clamp(de*1.1,0.,.93);}}
   if(tr<.03)break;}
  float ed=smoothstep(RS,RS*.72,im);if(!in_){vec3 dir=normalize(R*v);col+=tr*textureCube(sky,dir).rgb;}gl_FragColor=vec4(col,in_?1.:ed);if(in_)gl_FragColor=vec4(col,1.);}`});
