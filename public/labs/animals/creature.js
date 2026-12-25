// Turns an anatomy into three.js meshes: skin with procedural detail, fur shells, feathers, fins, teeth, claws, eyes, bones, organs.
const rgb=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b]},mx=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vadd=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],vlen=a=>Math.hypot(...a),nrm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

const GLSL_ANIM=`attribute vec4 aA;attribute vec2 aB;uniform vec3 uNk;
#ifdef INST
attribute vec4 aI;
#define pT (uT+aI.x)
#define pG aI.y
#define pH aI.z
#define pF max(uFlap,aI.w)
#else
uniform float uG,uH;
#define pT uT
#define pG uG
#define pH uH
#define pF uFlap
#endif
uniform float uIn,uT,uSwim,uTail,uFlap,uBr;uniform vec4 uPo;uniform vec2 uPq;varying vec3 vP;varying vec3 vON;varying float vF;
vec3 animate(vec3 p){vec3 q=p;float h=max(aA.y-p.y,0.);float s=sin(pT+aA.x)*aA.z*pG;p.x+=s*h*.42;p.y+=max(0.,cos(pT+aA.x))*aA.z*pG*h*.16;
 p.z+=sin(pT*.8+p.x*3.6)*aA.w*(uTail+uSwim*.8);p.y+=sin(pT*.9)*aB.x*aB.x*pF;p.y+=sin(uBr)*.005*(1.-aA.z);
 p.y+=abs(sin(pT))*.018*pG*(1.-uSwim);
 float w=smoothstep(uNk.x,uNk.y,q.x)*smoothstep(uNk.z-.16,uNk.z+.04,q.y)*(1.-aA.z);float an=pH*w;vec2 d=p.xy-vec2(uNk.x,uNk.z+.08);p.xy+=vec2(cos(an)*d.x+sin(an)*d.y,-sin(an)*d.x+cos(an)*d.y)-d;
 // a fighter's pose (see poser in battle.js): uPo = bend, reach, rear, paw. uPq = whip, twist. All zero everywhere else.
 float up=smoothstep(0.,max(.05,uNk.z*.8),q.y),fr=smoothstep(-.6,.6,q.x);float ft=aA.z*h*smoothstep(-.02,.2,q.x);p.x+=uPo.y*(w*.34+fr*.3)+uPo.w*ft*.62;p.y+=uPo.z*fr*fr+abs(uPo.w)*ft*.3;
 p.z+=uPo.x*q.x*q.x*mix(.3,1.,up)+aA.w*uPq.x*4.;float tw=uPq.y*up;p.xz=vec2(cos(tw)*p.x-sin(tw)*p.z,sin(tw)*p.x+cos(tw)*p.z);
 return p;}
`;
const GLSL_NOISE=`float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;}
vec2 cells(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int X=-1;X<=1;X++){vec3 g=vec3(X,y,z);vec3 r=g+vec3(h1(i+g),h1(i+g+19.),h1(i+g+47.))*.75-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b)-sqrt(a));}
`;
// One material family. kind: skin | shell(fur) | card(feather, fin) | hard | eye
let rampT=null;const ramp=()=>{if(!rampT){const v=[96,120,168,204,216],d=new Uint8Array(20);v.forEach((x,i)=>d.set([x,x,x,255],i*4));rampT=new THREE.DataTexture(d,5,1,THREE.RGBAFormat);rampT.minFilter=rampT.magFilter=THREE.LinearFilter;rampT.needsUpdate=true}return rampT};
function mat(kind,a,U,o={}){
 const m=new THREE.MeshToonMaterial({vertexColors:true,side:o.side||THREE.FrontSide,gradientMap:ramp(),...(o.m||{})});
 const D={...(U.inst?{INST:1}:{}),SK:o.plain?9:(a.b||{}).skin?3:{scales:1,shell:1,moist:2,blubber:3,fur:4,feathers:5}[a.skin]||6,CAMO:+(a.extras.includes('camo')&&!(a.b||{}).nocamo&&a.skin!='feathers'),POIS:+a.extras.includes('poison'),FROST:+a.extras.includes('antifreeze'),KIND:{skin:0,shell:1,card:2,hard:3,scute:4,muscle:5}[kind]};
 m.defines={...(m.defines||{}),...D,KG:(kind=='skin'||kind=='muscle'||kind=='card')?'1.':'0.'};m.customProgramCacheKey=()=>JSON.stringify(D)+kind;
 m.onBeforeCompile=s=>{for(const k in U)if(k!='inst')s.uniforms[k]=U[k];
  s.vertexShader=GLSL_ANIM+(kind=='shell'?'attribute float aS;varying float vS;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`vP=position;vON=normal;vF=aB.y;vec3 transformed=animate(position-normal*uIn*KG);${kind=='shell'?`vS=aS;float L=aB.y*.04;vec3 cd=normalize(vec3(-.75,-.5,0.)-normal*dot(normal,vec3(-.75,-.5,0.))+1e-4);transformed+=(normal*aS+cd*aS*aS*.9)*L;`:''}`);
  s.fragmentShader=(kind=='shell'?'varying float vS;\n':'')+'varying vec3 vP;varying vec3 vON;varying float vF;\n'+GLSL_NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float bmp=0.;
   #if KIND<2
    float up=clamp(vON.y*.5+.5,0.,1.);
    diffuseColor.rgb*=.9+.2*smoothstep(.35,.65,fbm(vP*vec3(4.,7.,7.)));
    #if CAMO==1
     float cm=smoothstep(.5,.56,fbm(vec3(vP.x*5.5,vP.y*2.4,vP.z*3.)+3.));diffuseColor.rgb*=mix(1.,.5,cm*smoothstep(.12,.45,up));
    #endif
    #if POIS==1
     float bd=smoothstep(-.08,.08,sin(vP.x*15.+fbm(vP*4.)*7.)+.25);diffuseColor.rgb=mix(vec3(.02,.02,.04),diffuseColor.rgb*1.15,bd);
    #endif
    #if FROST==1
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.6,.68),.35*smoothstep(.45,.65,fbm(vP*9.)));
    #endif
   #endif
   #if KIND==0
    #if SK==1
     vec2 c=cells(vP*vec3(13.,16.,16.));diffuseColor.rgb*=.8+.24*smoothstep(.04,.22,c.y);
    #elif SK==2
     diffuseColor.rgb*=.86+.24*smoothstep(.48,.56,fbm(vP*7.+9.));
    #elif SK==3
     
    #elif SK==4||SK==5
     diffuseColor.rgb*=.9+.2*smoothstep(.4,.62,ns(vP*vec3(16.,34.,34.)));
    
    #endif
   #elif KIND==1
    vec3 q=vP*vec3(80.,112.,112.);vec3 ci=floor(q);float len=h1(ci);vec3 cf=fract(q)-.5;
    if(vF<.03||len<vS*.95+.03||length(cf)>.78*(1.-vS*.72))discard;
    diffuseColor.rgb*=(.38+.8*vS)*(.72+.56*h1(ci+7.))*(.8+.45*fbm(vP*vec3(9.,16.,16.)));
   #elif KIND==4
    vec2 c=cells(vP*vec3(5.2,5.2,5.2));bmp=smoothstep(0.,.13,c.y)*.012;diffuseColor.rgb*=.62+.42*smoothstep(.02,.12,c.y);
   #elif KIND==5
    diffuseColor.rgb*=.93+.12*smoothstep(.4,.6,ns(vP*vec3(50.,50.,50.)));
   #endif`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   #if KIND==0||KIND==4
   {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=clamp(dFdx(bmp),-.02,.02),hy=clamp(dFdy(bmp),-.02,.02);vec3 nA=cross(dy,normal),nB=cross(normal,dx);float det=dot(dx,nA);vec3 gd=sign(det)*(hx*nA+hy*nB);normal=normalize(abs(det)*normal-gd);}
   #endif`).replace('gl_FragColor = vec4( outgoingLight','outgoingLight+=diffuseColor.rgb*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.)*.22;\n gl_FragColor = vec4( outgoingLight')};
 return m}
function depthMat(U){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});if(U.inst){m.defines={INST:1};m.customProgramCacheKey=()=>'di'}m.onBeforeCompile=s=>{for(const k in U)if(k!='inst')s.uniforms[k]=U[k];s.vertexShader=GLSL_ANIM+s.vertexShader.replace('#include <begin_vertex>','vP=position;vON=vec3(0.);vF=0.;vec3 transformed=animate(position);')};return m}

class Buf{constructor(){this.P=[];this.N=[];this.C=[];this.A=[];this.B=[];this.I=[]}
 v(p,n,c,an){if(!(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])>.01))n=[0,1,0];this.P.push(...p);this.N.push(...n);this.C.push(...c);this.A.push(...an.A);this.B.push(...an.B);return this.P.length/3-1}
 geo(){const g=new THREE.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));f('position',this.P,3);f('normal',this.N,3);f('color',this.C,3);f('aA',this.A,4);f('aB',this.B,2);g.setIndex(this.I);return g}
 tube(pts,rad,col,an,seg=8,flat=1){let prev=null;const n=pts.length;for(let i=0;i<n;i++){const T=nrm(vsub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)])),ref=Math.abs(T[1])>.95?[1,0,0]:[0,1,0],S=nrm(crs(T,ref)),U=crs(S,T),row=[];const c=Array.isArray(col[0])?col[i]:col;for(let j=0;j<=seg;j++){const t=j/seg*Math.PI*2,d=vadd(S.map(x=>x*Math.cos(t)*flat),U.map(x=>x*Math.sin(t)));row.push(this.v(vadd(pts[i],d,rad[i]),nrm(vadd(d,T,i==n-1?.6:.15)),c,typeof an=='function'?an(pts[i]):an))}if(prev)for(let j=0;j<seg;j++)this.I.push(prev[j],row[j],prev[j+1],prev[j+1],row[j],row[j+1]);prev=row}}
 // grid of points [rows][cols]
 sheet(G,colf,an){const id=G.map((r,i)=>r.map((p,j)=>{const a=G[Math.max(0,i-1)][j],b=G[Math.min(G.length-1,i+1)][j],c=r[Math.max(0,j-1)],d=r[Math.min(r.length-1,j+1)];return this.v(p,nrm(crs(vsub(b,a),vsub(d,c))),colf(i/(G.length-1),j/(r.length-1)),typeof an=='function'?an(p):an)}));for(let i=0;i<G.length-1;i++)for(let j=0;j<G[0].length-1;j++)this.I.push(id[i][j],id[i+1][j],id[i][j+1],id[i][j+1],id[i+1][j],id[i+1][j+1])}
 // one feather: root, direction, surface normal, length, width
 feather(p,t,n,l,w,c,an,tip=c){const s=nrm(crs(n,t)),R=5,G=[];for(let i=0;i<R;i++){const u=i/(R-1),ww=w*[.35,.9,1,.82,.12][i],q=vadd(vadd(p,t,l*u),n,l*(.05+.09*u*u));G.push([vadd(vadd(q,s,-ww),n,-ww*.28),q,vadd(vadd(q,s,ww),n,-ww*.28)])}const dk=mx(c,[0,0,0],.3),v0=this.P.length;this.sheet(G,(u,v)=>v==.5?dk:u>.7?tip:mx(c,dk,1-u),an);for(let i=v0,j=0;i<this.P.length;i+=3,j++){const z=nrm(vadd(vadd(n,s,(j%3-1)*.35),t,.25));this.N[i]=z[0];this.N[i+1]=z[1];this.N[i+2]=z[2]}}}

// Builds a creature. q: 0 = world detail, 1 = lab detail.
function creature(a,o={}){
 const A0=a;a=bodyOf(a);const q=o.q??1,bd=a.b,an=anatomy(a,o.sea),has=x=>x=='hollow'?a.bone=='hollow':a.extras.includes(x),g=new THREE.Group(),sc=scaleFor(a.size,o.len),R=rnd((o.seed||7)+a.size*31+a.color);
 const U={uT:{value:0},uG:{value:0},uSwim:{value:0},uTail:{value:.02},uFlap:{value:0},uBr:{value:0},uIn:{value:0},uH:{value:0},uNk:{value:new THREE.Vector3()},uPo:{value:new THREE.Vector4(0,0,0,0)},uPq:{value:new THREE.Vector2()}};if(o.inst)U.inst=o.inst;const mk=(ge,ma)=>{if(!o.inst)return new THREE.Mesh(ge,ma);if(!ge.attributes.aI)ge.setAttribute('aI',aI);const e=new THREE.InstancedMesh(ge,ma,o.inst);e.frustumCulled=false;e.instanceMatrix=aM;return e},aI=o.inst?new THREE.InstancedBufferAttribute(new Float32Array(o.inst*4),4):null,aM=o.inst?new THREE.InstancedBufferAttribute(new Float32Array(o.inst*16),16):null;
 const tint=v=>v==null?null:rgb(typeof v=='string'?v:COLORS[v]),hsl=(c,h,sa,l)=>{const k=new THREE.Color(c[0],c[1],c[2]).convertLinearToSRGB(),q={};k.getHSL(q);k.setHSL((q.h+h+1)%1,clamp(q.s*sa),clamp(q.l*l));k.convertSRGBToLinear();return[k.r,k.g,k.b]};
 const base=tint(a.pal?.main)||rgb(COLORS[a.color]||COLORS[0]),C={main:base,hair:tint(a.pal?.hair)||hsl(base,-.05,1.05,.48),neck:tint(a.pal?.neck)||hsl(base,.02,1.05,1.12),face:tint(a.pal?.face)||mx(hsl(base,.035,1,1.25),rgb('#fff0d2'),.25),belly:tint(a.pal?.belly)||mx(base,rgb('#fff3dc'),.68),legs:tint(a.pal?.legs)||hsl(base,-.03,1,.7)},patC=rgb(a.pc||'#2b1a1c');
 // coat pattern: 0 = plain colour, 1 = pattern colour
 const wob=(x,y)=>vf(x+9,y+9)-.5,pattern=(x,y,z,ny,f)=>{const leg=f.A[2]>.3;if(a.pat=='stripes'){const u=leg?y*30+wob(x*6,z*6)*2:x*25+wob(y*4,x*3)*5.5+(f.face>.5?y*18:0);return sst(.05,.42,Math.sin(u))*(f.hoofy?0:1)}
  if(a.pat=='bands')return !leg&&Math.abs(z)>.03?sst(.016,.004,Math.abs(y-(an.H-.06-.03*x))-.028):0;
  const s=a.pat=='spots'?8.5:a.pat=='patches'?4.6:0;if(!s||f.face>.6&&a.pat!='spots')return 0;const X=x*s,Y=(y+Math.abs(z)*.6)*s,Z=(z>0?1:-1)*7,i=Math.floor(X),j=Math.floor(Y);let d1=9,d2=9;for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++){const cx=i+p+vh(i+p+Z,j+q)*.8,cy=j+q+vh(j+q,i+p-Z)*.8,d=Math.hypot(cx-X,cy-Y);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
  if(a.pat=='patches')return leg&&y<an.H*.45?0:sst(.07,.16,d2-d1)*(bd.wither?(vh(i,j+Z)>.45?1:0):1);const ring=bd.nocamo&&!leg&&f.face<.4?sst(.1,.18,d1)*sst(.44,.36,d1):sst(.33,.24,d1);return ring};

 const light=C.belly,dark=mx(base,rgb('#3a2c2c'),.6),flesh=an.flesh,pos=flesh.filter(c=>!c.neg),neg=flesh.filter(c=>c.neg),swim=an.swim;
 const xs=an.spine.map(p=>p[0]),x0=Math.min(...xs,-1),tailW=x=>an.tailX-x<=0?0:Math.min(1.4,(an.tailX-x)/(an.tailX-x0+.01))**1.4*(swim?.16*Math.min(1,swim+.3):.1);
 const info=(x,y,z)=>{let best=9,bl=null,sw=0,ws=0,wing=0,ext=0,fz=0,muz=0,face=0,neck=0,hair=0,bel=0;for(const c of pos){const d=pd(c,x,y,z);if(d>.12&&d>best)continue;const w=Math.exp(-Math.max(d,-.02)*46);ws+=w;ext+=w*(c.ext||0);fz+=w*(c.fz??1);muz+=w*(c.muz||0);if(c.reg=='face')face+=w;else if(c.reg=='neck')neck+=w;else if(c.reg=='hair')hair+=w;else if(c.reg=='belly')bel+=w;if(c.limb){sw+=w*c.limb.sw;if(d<best||!bl)bl=c.limb}if(c.wing)wing+=w;best=Math.min(best,d)}
  ws=ws||1;return{A:[bl?bl.ph:0,bl?bl.py:0,sw/ws,(1-Math.min(1,sw/ws*2))*tailW(x)],B:[wing/ws>.4?Math.max(0,Math.abs(z)-.12):0,0],ext:ext/ws,fz:fz/ws,muz:muz/ws,face:face/ws,neck:neck/ws,hair:hair/ws,bel:bel/ws}};
 const anAt=p=>info(...p);
 // skin
 const m=meshOf(flesh,q?.0165:a.pat!='plain'?.026:.032),b=new Buf();b.P=m.P;b.N=m.N;b.I=m.I;const cnt=m.P.length/3,ex=[];
 for(let i=0;i<cnt;i++){const x=m.P[i*3],y=m.P[i*3+1],z=m.P[i*3+2],ny=m.N[i*3+1],f=info(x,y,z);let c=mx(C.main,C.neck,f.neck);const wat=['fish','whale'].includes(an.plan),bl=wat?sst(.05,-.35,ny):sst(-.15,-.8,ny)*(1-f.A[2])*.95;c=mx(c,C.belly,Math.max(bl*(1-f.hair),f.bel));c=mx(c,C.legs,clamp(f.A[2]*1.5-.45)*(1-f.hair));
  if(a.pat!='plain'&&f.hair<.5)c=mx(c,patC,pattern(x,y,z,ny,f)*(1-bl*.85));c=mx(c,C.face,sst(.35,.8,f.face)*(1-(a.pat=='stripes'?.35:0))*(wat?.6:1));if(a.pat=='stripes'&&f.face>.5&&a.skin=='fur')c=mx(c,patC,pattern(x,y,z,ny,f)*.8*clamp(1-f.muz*1.4));if(f.muz>.6&&a.skin=='fur'&&!bd.skin)c=mx(c,mx(C.face,[1,.95,.86],.5),clamp((f.muz-.6)*2)*(ny<.3?.8:.2));
  c=mx(c,C.hair,sst(.25,.7,f.hair));c=c.map(v=>v*(.86+.2*clamp(ny*.5+.5)));if(an.plan=='whale'&&a.mouth=='filter'&&y<an.H-.06&&x>-.1)c=c.map(v=>v*(.72+.32*sst(-.3,.3,Math.sin(Math.atan2(z,an.H-y)*34))));if(an.plan=='whale'&&f.ext>.3)c=mx(c,C.legs,.7);
  for(const k of neg){const d=pd(k,x,y,z);if(d<.012&&k.dark)c=mx(c,k.gill?rgb('#7a3f3c'):rgb('#4a322c'),clamp(1.1-d/.011)*k.dark)}
  let fur=0;if(a.skin=='fur')fur=bd.skin?0:clamp(f.fz-f.ext*.8-f.muz*.35)*(1-.55*clamp(-ny))*(.72+.28*a.size/2);else if(a.skin=='feathers')fur=0;
  const e=an.eye.pos.reduce((d,p)=>Math.min(d,Math.hypot(x-p[0],y-p[1],z-p[2])),9);if(e<an.eye.r*2){c=mx(c,dark,.3*clamp(2-e/an.eye.r));fur*=clamp(e/an.eye.r-1.2)}
  b.C.push(...c);b.A.push(...f.A);b.B.push(f.B[0],fur);ex.push(f)}
 const skinG=b.geo(),skin=mk(skinG,mat('skin',a,U)),dm=depthMat(U),soft=new THREE.Group();skin.castShadow=skin.receiveShadow=true;skin.customDepthMaterial=dm;soft.add(skin);
 // feathers, fins, webs, membranes
 const card=new Buf(),hard=new Buf(),eye=new Buf(),hardQ=[];if(bd.ridge)for(let i=0;i<34;i++)for(const s of[-1,1]){const x=.55-i*.062,p=[x,0,s*.05*(x>-.6?1:.4)];let y=.02,g=0;const tl=an.tail;p[2]+=x<-1.25?.12*clamp((-1.25-x)/.45):0;y=an.H*.4;while(g++<40&&pos.some(c=>pd(c,p[0],y,p[2])<0))y+=.014;if(g<2)continue;p[1]=y-.015;hardQ.push([[p,vadd(p,[-.02,.03,0]),vadd(p,[-.05,.05,0])],[.024,.016,.001],C.legs,anAt(p)])}
 if(a.skin=='fur'&&!bd.skin){const mane=a.hair=='mane',shag=a.hair=='shaggy',N=q?(mane?3000:1900):(mane?900:480);for(let k=0;k<N;k++){const i=R()*cnt|0,f=ex[i],n=[m.N[i*3],m.N[i*3+1],m.N[i*3+2]],p=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]],H=f.hair>.45,e=an.eye.pos.reduce((d,z)=>Math.min(d,vlen(vsub(p,z))),9);if(!H&&(f.ext>.3||f.muz>.15||f.face>.75&&!shag||(mane&&k%3))||e<an.eye.r*2.6||f.B[0]>0)continue;const back=H?[-.75,-.75,0]:[-1,-.4,0],t=nrm(vsub(vadd(back,n,H?.45:0),n.map(x=>x*dot3(back,n)*.8))),l=(H?.2:shag?.19:.075*(bd.fur||1))*(.75+R()*.5),c=[0,1,2].map(j=>b.C[i*3+j]);card.feather(vadd(p,n,H?-.02:-.016),t,n,l,l*(H?.26:.36),H?c.map(v=>v*(.8+R()*.5)):c,{A:f.A,B:[0,0]},H?mx(c,C.main,.35*R()):mx(c,[1,.95,.85],.08))}}
 if(a.hair=='crest'){const sp=an.spine,L=[];for(let i=0;i<sp.length-1;i++)for(let j=0;j<9;j++)L.push(mixp(sp[i],sp[i+1],j/9));const from=an.plan=='quad'?L.findIndex(p=>p[0]>.38):an.plan=='stand'?L.length-8:0;for(let i=from;i<L.length;i++){let y=L[i][1]+.05,g=0;while(g++<30&&pos.some(c=>pd(c,L[i][0]-.02,y,0)<0))y+=.015;const p=[L[i][0]-.02,y-.03,0],A=anAt(p),t=nrm([-.55,1,0]);if(a.skin=='scales'||a.skin=='moist')hardQ.push([[p,vadd(p,[-.03,.07,0]),vadd(p,[-.075,.12*(.7+.5*Math.sin(i*.4)**2),0])],[.022,.015,.001],C.hair,A]);else for(const z of[-.02,0,.02])card.feather(vadd(p,[0,0,z]),t,[.8,.4,z*8],.15,.03,C.hair,A,mx(C.hair,C.main,.15))}}
 if(a.skin=='feathers'){const N=q?1100:380;for(let k=0;k<N;k++){const i=R()*cnt|0,f=ex[i],p=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]],n=[m.N[i*3],m.N[i*3+1],m.N[i*3+2]],e=an.eye.pos.reduce((d,z)=>Math.min(d,vlen(vsub(p,z))),9);if(f.ext>.4&&f.B[0]==0||f.A[2]>.55||e<an.eye.r*2.3||f.muz>.45)continue;const dn=clamp((p[0]-an.head[0]+.35)/.3),w0=f.B[0]>0,back=[-1,-.35-.3*n[1],0],t=nrm(vsub(back,n.map(x=>x*dot3(back,n)))),l=(w0?.13:lerp(.24,.09,dn))*(.8+R()*.4)*(q?1:1.4);card.feather(p,t,n,l,l*.3,[0,1,2].map(j=>b.C[i*3+j]*(.95+k%5*.02)),{A:f.A,B:[f.B[0],0]},[0,1,2].map(j=>b.C[i*3+j]*.86))}}
 if(an.wings)for(const{W,s,sp}of an.wings){
  if(sp&&a.skin!='feathers'){const G=[],n=18,edge=t=>{const k=t*3,i=Math.min(2,k|0);return mixp(W[i],W[i+1],k-i)};for(let r=0;r<=6;r++)G.push(Array.from({length:n+1},(_,j)=>{const t=j/n,p=edge(t),drop=(.62-.2*t)*(1-.28*Math.abs(Math.sin(t*Math.PI*3.0)))*Math.min(1,(1-t)*4+.05);return[p[0]-drop*r/6,p[1]-.05*r/6*Math.sin(t*3),p[2]]}));card.sheet(G,(u,v)=>mx(dark,rgb('#5a2a22'),.25+.3*(1-u)),p=>({A:[0,0,0,0],B:[Math.max(0,Math.abs(p[2])-.12),0]}));
   for(const e of[.34,.52,.7,.86])card.tube([edge(e),vadd(edge(e),[-.5+.2*e,-.03,0])],[.012,.004],dark,p=>({A:[0,0,0,0],B:[Math.max(0,Math.abs(p[2])-.12),0]}),5);continue}
  const N=sp?22:9;for(const[lay,ll]of(sp?[[0,1],[1,.55],[2,.32]]:[[0,.7],[1,.45]]))for(let i=0;i<N;i++){const t=(i+.5)/N,k=t*3,j=Math.min(2,k|0),p=vadd(mixp(W[j],W[j+1],k-j),[0,.012*lay,0]),out=sp?clamp((t-.45)*1.7):0,dirv=nrm([-1,-.08,out*1.25*s]),l=(sp?lerp(.42,.74,clamp(t*1.3)):.4)*ll;card.feather(p,dirv,nrm([0,1,-.25*s]),l,.05*(sp?1.05:1),bd.macaw?(lay==0?rgb('#1f6bff'):lay==1?rgb('#ffd21f'):base):lay==0?C.hair:mx(C.main,C.hair,.3),{A:[0,0,0,0],B:[sp?Math.max(0,Math.abs(p[2])-.12)+out*.1:0,0]},bd.macaw?(lay==0?rgb('#123fae'):lay==1?rgb('#2fb45a'):base):mx(lay==0?C.hair:C.main,lay?light:dark,lay?.3:.6))}}
 if(bd.quill&&an.plan){const N=q?620:170;for(let k=0,t=0;k<N&&t<N*9;t++){const i=R()*cnt|0,f=ex[i],n=[m.N[i*3],m.N[i*3+1],m.N[i*3+2]],p=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]];if(n[1]<-.05||f.face>.55||f.A[2]>.35||f.ext>.4||f.B[0]>0)continue;k++;const d=nrm(vadd(vadd(n,[-.75,.1,0]),[R()-.5,R()-.5,R()-.5],.35)),l=(.13+R()*.09)*bd.quill*(q?1:1.25),A={A:f.A,B:[0,0]},w=q?.0075:.012;hard.tube([vadd(p,n,-.01),vadd(p,d,l*.6),vadd(p,d,l)],[w,w*.9,.0008],[C.hair,mx(C.hair,[1,.93,.8],.75),mx(C.hair,[0,0,0],.4)],A,q?5:3)}}
 if(bd.plate){const N=q?1500:420;for(let k=0,t=0;k<N&&t<N*8;t++){const i=R()*cnt|0,f=ex[i],n=[m.N[i*3],m.N[i*3+1],m.N[i*3+2]],p=[m.P[i*3],m.P[i*3+1],m.P[i*3+2]];if(n[1]<-.3||f.muz>.25||f.A[2]>.8||f.ext>.4||f.B[0]>0)continue;k++;const bk=[-1,-.25,0],d=nrm(vsub(bk,n.map(x=>x*dot3(bk,n)))),l=(.17-.08*f.face-.07*f.A[2])*bd.plate*(q?1:1.3),cc=C.hair.map((v,j)=>lerp(v,C.main[j],.25+.35*R()));card.feather(vadd(p,n,.004),d,n,l,l*.44,cc,{A:f.A,B:[0,0]},mx(cc,[1,.9,.7],.14))}}
 if(an.suck)for(const[p,r]of an.suck){const A=anAt(p);card.tube([vadd(p,[0,.01,0]),p,vadd(p,[0,-.006,0])],[r,r*1.1,r*.3],mx(C.belly,[1,1,1],.3),A,q?8:4)}
 if(an.plan=='biped'&&a.skin=='feathers'&&bd.tk!='none'){const TL=bd.tk=='balance'?1.75:bd.tk=='bushy'?1.25:1;const p=[-.6,an.H+.05,0];for(let i=0;i<11;i++){const t=(i-5)/5;card.feather(vadd(p,[0,-Math.abs(t)*.015,t*.04]),nrm([-1,-.12,t*.5]),[0,1,0],(.46-.05*Math.abs(t))*TL,.045*(bd.tk=='bushy'?1.5:1),C.hair,{A:[0,0,0,.01],B:[0,0]},dark)}}
 for(const f of an.fins){const G=[],r=f.web?3:7;for(let i=0;i<=r;i++){const row=[];for(let j=0;j<f.ribs.length;j++){row.push(mixp(f.ribs[j][0],f.ribs[j][1],i/r*(f.web?.8:1)));if(j<f.ribs.length-1){const A=mixp(f.ribs[j][0],f.ribs[j][1],i/r*(f.web?.8:1)),B=mixp(f.ribs[j+1][0],f.ribs[j+1][1],i/r*(f.web?.8:1));row.push(vadd(mixp(A,B,.5),mixp(A,f.ribs[j][0],.5).map((x,k)=>(f.ribs[j][0][k]-A[k])),f.mem?0:f.web?.12*i/r:.05*i/r))}}G.push(row)}
  card.sheet(G,f.mem?(u=>mx(C.main,C.belly,.3+.3*u)):(u,v)=>mx(mx(C.main,C.legs,.45+.55*u),light,Math.round(v*(G[0].length-1))%2?.16:0),f.web?anAt(f.ribs[0][0]):p=>{const t=info(...p);return{A:[0,0,0,tailW(p[0])],B:[0,0]}})}
 // keratin and teeth
 const ivory=rgb('#d9cfb4'),horn=rgb('#3a3027'),bone=rgb('#b6a27c');
 for(const[P,Q,c,A]of hardQ)hard.tube(P,Q,c,A,6);
 for(const[e,d,l]of an.claws){const n=nrm(d),A=anAt(e);hard.tube([vadd(e,n,-.015),vadd(e,[n[0]*.6,.012,n[2]*.6],l),vadd(vadd(e,n,l*1.25),[0,-.012-l*.1,0])],[.017,.011,.001],horn,A,6)}
 for(const h of an.hard){const A=h.a?anAt(h.a):h.pts?anAt(h.pts[0]):h.up?anAt(h.up[0]):null;
  if(h.t=='tooth')hard.tube([h.a,mixp(h.a,h.b,.6),h.b],[h.r,h.r*.7,.001],ivory,A,6);
  if(h.t=='line')hard.tube(h.pts,h.r,rgb(h.c),A,q?7:4);
  if(h.t=='frill'){const G=[],hx=an.head,n=36,f=h.f;for(let i=0;i<=6;i++){const u=i/6,row=[];for(let j=0;j<=n;j++){const th=j/n*6.2832,r=(.1+.36*f*u*(1+.05*Math.cos(th*9)*u))*an.hs;row.push([hx[0]+(-.13-.12*u+.03*Math.cos(th*9)*u)*an.hs,hx[1]+Math.sin(th)*r,hx[2]+Math.cos(th)*r])}G.push(row)}card.sheet(G,(u,v)=>mx(C.hair,Math.round(v*n)%4<2?C.main:C.belly,u*.75),anAt(an.at(-.05,.0)))}
  if(h.t=='baleen')hard.tube([h.a,h.b],[h.r,h.r*.6],rgb('#6b6048'),A,4);
  if(h.t=='hoof')hard.tube([vadd(h.at,[-.01,.045,0]),h.at,vadd(h.at,[.014,-.03,0])],[h.r*.85,h.r*1.05,h.r*1.2],rgb('#211b16'),{A:[h.limb.ph,h.limb.py,1,0],B:[0,0]},9);
  if(h.t=='horn'){const P=[],Q=[];for(let i=0;i<=26;i++){const k=i/26*(h.pts.length-1),j=Math.min(h.pts.length-2,k|0),t=k-j,c=(x,y,z,w)=>.5*((2*y)+(-x+z)*t+(2*x-5*y+4*z-w)*t*t+(-x+3*y-3*z+w)*t*t*t),g=n=>h.pts[clamp(n,0,h.pts.length-1)];P.push([0,1,2].map(n=>c(g(j-1)[n],g(j)[n],g(j+1)[n],g(j+2)[n])));Q.push(lerp(h.r[j],h.r[j+1],t)*(1+(h.tusk||h.ossi?0:(i%2)*.12*(i<20))))}hard.tube(P,Q,P.map((_,i)=>h.tusk?rgb('#fff6df'):h.ossi?C.hair:mx(rgb('#5a4330'),rgb('#d9bf92'),i/26)),A,10)}
  if(h.t=='beak'){const w=.115*an.hs,k=rgb(bd.beakc||'#ffab2e'),tip=rgb('#2a211a');hard.tube(h.up,[w*.95,w*.72,w*.4,.003],[k,k,mx(k,tip,.5),tip],A,14,.86);hard.tube(h.lo,[w*.6,w*.42,.004],[k,k,tip],A,12,1.05)}
  if(h.t=='lure'){card.tube(h.pts,[.014,.009,.006,.005],dark,A,6);an.lure=h.pts[3]}
  if(h.t=='fan'){const G=[],s=h.s;for(let i=0;i<=9;i++){const u=i/9,row=[];for(let j=0;j<=14;j++){const th=-1.95+j/14*2.1,rr=u*(.5+.09*Math.cos(th*2.2));row.push([an.head[0]+(-.06-.72*rr*Math.cos(th))*an.hs,an.head[1]+(.2+.95*rr*Math.sin(th))*an.hs,(.15+.3*u-.03*u*u*Math.abs(Math.sin(j*.9)))*an.hs*s])}G.push(row)}const A0=anAt(an.at(-.05,.05,.1*s));card.sheet(G,(u,v)=>mx(C.main,C.legs,.15+.35*u),A0)}
  if(h.t=='ear'){const ax=vsub(h.b,h.a),n=9,G=[];for(let i=0;i<=n;i++){const t=i/n,w=h.w*Math.sin(Math.min(1,.28+t*.86)*Math.PI)**.8*(t>.98?.1:1)*(1-.25*t),row=[];for(let j=0;j<=6;j++){const v=(j/6-.5)*2;row.push(vadd(vadd(h.a,ax,t),[v*w*.75-.0,-0.02*Math.abs(v),h.s*(v*w*.5-(v*v)*w*.55)]))}G.push(row)}card.sheet(G,(u,v)=>mx(mx(C.neck,rgb('#f3a79c'),.6*(1-Math.abs(v-.5)*2)),C.hair,u>.7?.7:0),A)}}
 // carapace
 let scute=null;
 if(an.shell){const s=new Buf(),{c,r}=an.shell,G=[];for(let i=0;i<=22;i++)G.push(Array.from({length:41},(_,j)=>{const t=i/22*1.72,p=j/40*Math.PI*2,rim=t>1.45?1+.06*(t-1.45)/.27:1;return[c[0]+r[0]*Math.sin(t)*Math.cos(p)*rim,c[1]+r[1]*Math.cos(t),c[2]+r[2]*Math.sin(t)*Math.sin(p)*rim]}));s.sheet(G,()=>a.pal?.hair!=null?C.hair:mx(base,rgb('#6b4a20'),.5),{A:[0,0,0,0],B:[0,0]});const e=mk(s.geo(),mat('scute',a,U,{side:THREE.DoubleSide}));e.castShadow=e.receiveShadow=true;e.customDepthMaterial=dm;soft.add(e);scute=e}
 // eyes: iris and pupil painted by angle from the viewing axis
 const iris=rgb(has('night')?'#d9a441':a.blood=='cold'?'#b98a3a':'#6b4326'),glint=[];
 an.eye.pos.forEach((p,i)=>{const s=i?-1:1,ax=nrm([an.eye.front?1.5:.38,.08,s]),A=anAt(p),sd=nrm(crs([0,1,0],ax)),uu=crs(ax,sd),n=q?26:12;glint.push(vadd(p,nrm(vadd(ax,[.22,.42,0])),an.eye.r*.93));let pr=null;for(let r=0;r<=n;r++){const t=r/n*Math.PI,row=[];for(let j=0;j<=n;j++){const f=j/n*Math.PI*2,d=vadd(ax.map(x=>x*Math.cos(t)),vadd(sd.map(x=>x*Math.cos(f)),uu.map(x=>x*Math.sin(f)),1),Math.sin(t)),hx=Math.sin(t)*Math.cos(f),hy=Math.sin(t)*Math.sin(f),pu=t<.62,c=pu?[.006,.005,.006]:t<1.12?iris:rgb('#2e211c');row.push(eye.v(vadd(p,d,an.eye.r),d,c,A))}if(pr)for(let j=0;j<n;j++)eye.I.push(pr[j],row[j],pr[j+1],pr[j+1],row[j],row[j+1]);pr=row}});
 if(an.nose)eye.tube([vadd(an.nose,[-.03,0,0]),an.nose,vadd(an.nose,[.022,-.004,0]),vadd(an.nose,[.034,-.008,0])],[.028,.036,.026,.002].map(x=>x*an.hs),rgb('#3a2a28'),anAt(an.nose),12);
 const parts={skin:[],hard:[],eye:[],inv:[]};let into='skin';const add=(bf,mm,sh=1)=>{if(!bf.I.length)return;const e=mk(bf.geo(),mm);e.castShadow=!!sh;e.receiveShadow=true;e.customDepthMaterial=dm;soft.add(e);parts[into].push(e);return e};
 add(card,mat('card',a,U,{side:THREE.DoubleSide}));into='hard';add(hard,mat('hard',a,U,{rough:.38,side:THREE.DoubleSide}));into='eye';add(eye,mat('hard',a,U,{side:THREE.DoubleSide}),0);if(glint.length){const gb=new Buf();for(const p of glint)gb.tube([vadd(p,[0,-an.eye.r*.24,0]),p,vadd(p,[0,an.eye.r*.24,0])],[.001,an.eye.r*.24,.001],[1,1,1],anAt(p),8);const e=mk(gb.geo(),mat('hard',a,U,{side:THREE.DoubleSide,m:{emissive:0xffffff}}));soft.add(e);parts.eye.push(e)}into='inv';
 if(an.lure&&!o.inst){const l=new THREE.Mesh(new THREE.SphereGeometry(.05,16,12),new THREE.MeshBasicMaterial({color:0xc8fff0}));l.position.set(...an.lure);const p=new THREE.PointLight(0x9fffe6,q?1.6:0,5,2);l.add(p);soft.add(l)}
 // invented part grows out of the back
 for(const[vi,V0]of(a.invs||[]).entries()){const t=[.55,.32,.72,.44,.2,.85][vi%6]*(an.spine.length-1),j0=Math.min(an.spine.length-2,Math.floor(t)),y=mixp(an.spine[j0],an.spine[j0+1],t-j0),gs=1+.18*(V0.lv||0),P=[y[0]-.05,y[1]+.02,y[2]],ib=new Buf(),A={A:[0,0,0,0],B:[0,0]},c1=rgb(['#c2452a','#7a3fb8','#1f9a8a','#d08a1f','#c23a7a','#3a6fd0'][vi%6]),k=V0.look;
  if(k=='tentacles')for(let i=0;i<7;i++){const f=i/7*6.28,T=[];for(let j=0;j<=12;j++)T.push(vadd(P,[Math.cos(f)*(.05+.03*j)+.04*Math.sin(j*.8+i),j*.05-.0025*j*j,Math.sin(f)*(.03+.028*j)]));ib.tube(T,T.map((_,j)=>.034*(1-j/12.5)),T.map((_,j)=>mx(c1,base,j/12)),A,8)}
  else if(k=='eye'){ib.tube([P,vadd(P,[.02,.2,0]),vadd(P,[.08,.34,0])],[.05,.032,.04],base,A,10);const e=new THREE.Mesh(new THREE.SphereGeometry(.1,24,18),new THREE.MeshStandardMaterial({color:0xd8cfc0,roughness:.06}));e.position.set(P[0]+.1,P[1]+.42,P[2]);const p=new THREE.Mesh(new THREE.SphereGeometry(.055,18,12),new THREE.MeshStandardMaterial({color:0x140c08,roughness:.05}));p.position.set(.06,.01,0);e.add(p);if(!o.inst)soft.add(e)}
  else if(k=='wheel'){const T=[];for(let i=0;i<=30;i++)T.push(vadd(P,[Math.cos(i/30*6.283)*.24,.24+Math.sin(i/30*6.283)*.24,0]));ib.tube(T,T.map(()=>.035),horn,A,8);for(let i=0;i<6;i++)ib.tube([vadd(P,[0,.24,0]),T[i*5]],[.02,.014],bone,A,6)}
  else for(let i=0;i<(k=='spikes'?16:7);i++){const f=R()*6.28,l=k=='spikes'?.16+R()*.2:.18+R()*.28,q0=vadd(P,[(i/(k=='spikes'?15:6)-.5)*.7,-.03,(R()-.5)*.1]);ib.tube([q0,vadd(q0,[-.2*l,l*.6,Math.cos(f)*.25*l]),vadd(q0,[-.45*l,l,Math.cos(f)*.45*l])],k=='crystal'?[.05,.055,.002]:[.03,.018,.001],mx(c1,[1,1,1],k=='crystal'?.35:.08),A,k=='crystal'?5:7)}
  if(gs>1)for(let i=0;i<ib.P.length;i++)ib.P[i]=P[i%3]+(ib.P[i]-P[i%3])*gs;
  add(ib,mat('hard',a,U,{rough:k=='crystal'?.08:.5,side:THREE.DoubleSide,m:k=='flame'?{emissive:0xb53a08}:{}}))}
 g.add(soft);if(!o.inst)g.scale.setScalar(sc);{const nx=an.plan=='quad'?.42:an.plan=='biped'?.18:an.plan=='stand'?-.05:an.plan=='arms'?.0:.35;U.uNk.value.set(nx,Math.max(nx+.12,an.head[0]-.05),an.H)}
 const c={g,U,an,a:A0,soft,scale:sc,aI,aM,phase:R()*9,top:0};skinG.computeBoundingBox();c.box=skinG.boundingBox;

 if(scute)parts.skin.push(scute);parts.skin.push(skin);
 const meshFrom=(mm,col,mt)=>{const z=new Buf();z.P=mm.P;z.N=mm.N;z.I=mm.I;for(let i=0;i<mm.P.length/3;i++){const p=[mm.P[i*3],mm.P[i*3+1],mm.P[i*3+2]],f=info(...p);z.C.push(...col(p,mm.N[i*3+1],f));z.A.push(...f.A);z.B.push(...f.B)}const e=new THREE.Mesh(z.geo(),mt);e.castShadow=e.receiveShadow=true;e.customDepthMaterial=dm;g.add(e);return e};
 const ivoryB=rgb('#f1e6cc'),shadeB=rgb('#c9b48e');let bones=null,organs=null,muscle=null,view='skin';
 const mkBones=()=>bones=bones||meshFrom(meshOf(an.bones.map(z=>({...z,r1:z.r1*(z.neg?1:1.22),r2:z.r2*(z.neg?1:1.22)})),q?.0125:.022),(p,ny)=>mx(ivoryB,shadeB,clamp(.35-ny*.6)),mat('hard',a,U,{plain:1}));
 const mkOrgans=()=>{if(organs)return organs;organs=new THREE.Group();const OC={heart:'#d9665a',lung:'#e9a7a0',sac:'#a9c6cf',gill:'#d07a6c',gut:'#d8b27c',brain:'#e6b9ab',volt:'#ffd23a',ink:'#3a3560',valve:'#7fc4e8'};for(const t in OC){const ps=an.organs.filter(z=>z.t==t);if(!ps.length)continue;const cc=rgb(OC[t]),e=meshFrom(meshOf(ps,.016),()=>cc,mat('hard',a,U,{plain:1}));e.name=t;g.remove(e);organs.add(e)}g.add(organs);return organs};
  const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 // Muscles: every soft-tissue capsule becomes a bundle of spindles, pale at the tendon ends, like an anatomy model.
 const mkMuscle=()=>{if(muscle)return muscle;const S=[];for(const z of pos){if(z.muz&&a.mouth!='filter')continue;const ax=vsub(z.q,z.p),L=vlen(ax),rm=(z.r1+z.r2)/2;if(rm<.03&&L<.2){S.push({...z,r1:z.r1*.82,r2:z.r2*.82,tone:.5,bi:S.length});continue}const T=L>1e-3?nrm(ax):[1,0,0],s1=nrm(crs(T,Math.abs(T[1])>.9?[1,0,0]:[0,1,0])),u1=crs(s1,T),n=rm>.16?9:rm>.075?6:4,ro=.6,rb=rm>.16?.43:.52;
   if(rm>.1)S.push({...z,r1:z.r1*.72,r2:z.r2*.72,k:.02,tone:.3,bi:S.length});
   for(let i=0;i<n;i++){const bi=S.length,f=(i+.5)/n*6.2832,o=k=>{const w=lerp(z.r1,z.r2,k)*ro;const d=vadd(s1.map(x=>x*Math.cos(f)*w),u1.map(x=>x*Math.sin(f)*w));return[d[0],d[1]*(z.ys||1),d[2]*(z.zs||1)]},P=k=>vadd(mixp(z.p,z.q,k),o(k)),A=P(-.04),M=P(.45),B2=P(1.04),r=k=>lerp(z.r1,z.r2,k)*rb*Math.min(1,Math.max(.55,(z.zs||1)*(z.ys||1)+.1)),tone=(i*7%5)/5;S.push({p:A,q:M,r1:r(0)*.42,r2:r(.45),k:.012,zs:1,limb:z.limb,wing:z.wing,tone,bi,big:rm>.1,te:0},{p:M,q:B2,r1:r(.45),r2:r(1)*.38,k:.012,zs:1,limb:z.limb,wing:z.wing,tone,bi,big:rm>.1,te:1})}}
  const c1=rgb('#b9756a'),c2=rgb('#cb9284'),ten=rgb('#ecdcc6');const cell=q?.0165:.03;
  muscle=meshFrom(meshOf(S,cell),(p,ny)=>{let d1=9,d2=9,h=null;for(const z of S){const bx=Math.max(z.r1,z.r2)+.05;if(p[0]<Math.min(z.p[0],z.q[0])-bx||p[0]>Math.max(z.p[0],z.q[0])+bx||p[1]<Math.min(z.p[1],z.q[1])-bx||p[1]>Math.max(z.p[1],z.q[1])+bx)continue;const d=pd(z,...p);if(d<d1){if(h&&z.bi!==h.bi)d2=d1;d1=d;h=z}else if(d<d2&&z.bi!==h.bi)d2=d}if(!h)return c1;let c=mx(c1,c2,h.tone??.5);if(h.te!=null){const v=vsub(h.q,h.p),t=clamp(dot3(vsub(p,h.p),v)/(dot3(v,v)||1)),e=h.te?t:1-t;c=mx(c,ten,sstep(.62,1,e)*(h.big?.35:.8))}c=mx(c,rgb('#80504a'),(1-sstep(0,.022,d2-d1))*.45);return mx(c,rgb('#945a52'),clamp(-ny*.25+.02))},mat('muscle',a,U,{plain:1}));return muscle};
  c.setView=v=>{view=v;const X=v=='xray',B=v=='bones',M=v=='muscles';if(v!='skin')mkBones();if(X)mkOrgans();if(M)mkMuscle();if(bones)bones.visible=v!='skin';if(organs)organs.visible=X;if(muscle)muscle.visible=M;
  for(const e of parts.skin){e.visible=v=='skin'||X;const t=e.material;if(t.transparent!=X){t.transparent=X;t.depthWrite=!X;t.needsUpdate=true}t.opacity=X?(e==skin?.24:.1):1}
  for(const e of parts.eye)e.visible=!B;for(const e of parts.hard)e.visible=true;skin.castShadow=v=='skin'||X};c.meshes=()=>soft.children;
 // new tissue swells into place
 c.grow=()=>{c.gt=0};c.gt=1;
 c.tick=(dt,speed=0,dir=1)=>{c.phase+=dt*(1.2+speed*3.2/Math.sqrt(sc))*dir;const u=U;u.uT.value=c.phase*(an.float?1.5:1.9);u.uBr.value=(u.uBr.value+dt*(a.blood=='warm'?2.6/sc:1.2))%6.2832;u.uG.value+=((an.float?0:Math.min(1,speed*1.3))-u.uG.value)*Math.min(1,dt*5);u.uSwim.value=swim*(speed>0||an.float?1:.25);u.uFlap.value+=((speed>0&&an.plan=='biped'&&a.limbs=='wings'?.35:.045)-u.uFlap.value)*Math.min(1,dt*3);u.uH.value+=((c.headTo||0)-u.uH.value)*Math.min(1,dt*2.5);u.uTail.value=.12+speed*.2;if(c.gt<1){c.gt=Math.min(1,c.gt+dt*1.1);const e=1-(1-c.gt)**3;U.uIn.value=(1-e)*.07}};
 c.dispose=()=>g.traverse(e=>{e.geometry?.dispose();e.material?.dispose?.()});
 return c}
