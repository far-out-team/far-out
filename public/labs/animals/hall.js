// The museum you walk through: a long hall, a gallery for each habitat with real animals in it, and the places to build, explore and battle.
// Axes: you come in at z = 6 and walk towards -z. Galleries open to the left and right of the hall.
const MUSEUM=[// habitat, side, middle of the gallery, and the animals: [name, spot]. Spot 0 is the big one at the back.
 ['savanna',-1,-16,['African elephant','Giraffe','Plains zebra']],['rainforest',1,-16,['Jaguar','Scarlet macaw','Poison dart frog']],
 ['desert',-1,-38,['Dromedary camel','Desert cobra','Red kangaroo']],['arctic',1,-38,['Polar bear','Walrus','Atlantic puffin']],
 ['wetland',-1,-60,['Hippopotamus','Flamingo','Crocodile']],['city',1,-60,['Street cow','Raccoon','Brown bat']],
 ['ocean',-1,-82,['Great white shark','Octopus','Sea turtle']],['deep',1,-82,['Sperm whale','Anglerfish','Lanternfish']]];
function makeHall(W,H){
 const APZ=-97,T=THREE,PI=Math.PI,TAU=PI*2,ren=W.ren,G=W.gfx,sc=new T.Scene,cam=new T.PerspectiveCamera(52,1,.08,260),C=h=>new T.Color(h).convertSRGBToLinear(),U={t:{value:0}},anim=[],spots=[],solids=[],V=(x,y,z)=>new T.Vector3(x,y,z);
 const HW=12,BW=8.5,BC=18.5,GLOW={savanna:'#ffc15a',rainforest:'#7df07a',desert:'#ff9d5c',arctic:'#bfeaff',wetland:'#c4ec6a',city:'#ff9fd0',ocean:'#4fd0ff',deep:'#8a8cff'};
 sc.background=C('#2a0d2c');sc.fog=new T.FogExp2(C('#5a2348'),.0085);sc.environment=W.sc.environment;
 sc.add(new T.HemisphereLight(C('#ffe0d8'),C('#6a3450'),.74));const sun=new T.DirectionalLight(C('#ffe2b8'),2.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:70});sc.add(sun,sun.target);
 const lamps=[0,1].map(()=>{const l=new T.PointLight(0xffffff,1.5,19,1.3);sc.add(l);return l});
 // Light on everything that never moves is worked out once, here, and kept in its colours.
 const SKYL=C('#ffe0d8'),GRDL=C('#6a3450'),SUNL=C('#ffe2b8'),SD=V(5,36,9).normalize(),LAMP=MUSEUM.map(([id,s,cz])=>({p:[s*14.6,6.8,cz],c:C(GLOW[id]).lerp(new T.Color(1,1,1),.4),s,cz})),out=[0,0,0];
 const light=(x,y,z,nx,ny,nz,sunny)=>{const h=ny*.5+.5,ao=.7+.3*Math.min(1,y/1.6);for(let k=0;k<3;k++){const q=k?k==1?'g':'b':'r';out[k]=(SKYL[q]*h+GRDL[q]*(1-h))*.74*ao}const inG=Math.abs(x)>12.3&&z>APZ,sn=Math.max(0,nx*SD.x+ny*SD.y+nz*SD.z)*(inG?0:sunny);out[0]+=SUNL.r*sn;out[1]+=SUNL.g*sn;out[2]+=SUNL.b*sn;for(const l of LAMP){if(Math.abs(z-l.cz)>(inG?9:19)||inG&&Math.sign(x)!=l.s)continue;const a=l.p[0]-x,b=l.p[1]-y,c=l.p[2]-z,d=Math.hypot(a,b,c)||1,w=Math.max(0,(a*nx+b*ny+c*nz)/d*.85+.15)*1.7*Math.max(0,1-d/19)**1.3;out[0]+=l.c.r*w;out[1]+=l.c.g*w;out[2]+=l.c.b*w}return out};
 const bake=(g,sunny=.4,flip=1)=>{const p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array;for(let i=0;i<p.length;i+=3){const L=light(p[i],p[i+1],p[i+2],n[i]*flip,n[i+1]*flip,n[i+2]*flip,sunny);c[i]*=L[0];c[i+1]*=L[1];c[i+2]*=L[2]}return g},flat=(o={})=>new T.MeshBasicMaterial({vertexColors:true,...o});
 // ---- small modelling kit: everything still is merged into a few meshes
 const paint=(g,h)=>{const c=C(h);g.col=[c.r,c.g,c.b];return g},put=(g,x,y,z)=>{g.translate(x,y,z);return g},box=(w,h,d,x,y,z,c)=>paint(put(new T.BoxGeometry(w,h,d,Math.min(14,Math.ceil(w/1.8)),Math.min(8,Math.ceil(h/1.8)),Math.min(60,Math.ceil(d/1.8))),x,y,z),c),tube=(p,r,c,n=16,s=8)=>paint(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V(...q))),n,r,s),c),lathe=(p,c,n=40)=>paint(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n),c);
 const merge=L=>{let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),I=new Uint32Array(m);let o=0,q=0;for(const g of L){const k=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);for(let i=0;i<k;i++)K.set(g.col,(o+i)*3);for(let i=0;i<g.index.count;i++)I[q+i]=g.index.array[i]+o;o+=k;q+=g.index.count;g.dispose()}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setIndex(new T.BufferAttribute(I,1));return g};
 const std=(r=.6,o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,envMapIntensity:.6,...o}),lit=k=>new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(k,k,k)}),mesh=(g,m,sh=1,p=sc)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;p.add(o);return o};
 const STONE='#d9a898',WALL='#5a2647',DARK='#35102b',BONE='#ffeadb',BRASS='#e0a070',CORAL='#e4553a',S=[],B=[],L1=[],M=[];// S stone, B bone and brass, L1 lights, M vault
 // ---- walls, vault and ribs
 const rows=[-16,-38,-60,-82],gaps=[[14,-7.5],[-24.5,-29.5],[-46.5,-51.5],[-68.5,-73.5],[-90.5,-97]];
 for(const s of[-1,1]){for(const[a,b]of gaps){S.push(box(1.6,10.4,a-b,s*(HW+.8),5.2,(a+b)/2,WALL));S.push(box(1.9,1.1,a-b+.2,s*(HW+.75),.55,(a+b)/2,DARK));B.push(box(.3,.16,a-b+.24,s*(HW-.24),1.15,(a+b)/2,BRASS))}
  S.push(box(1.6,2.2,111,s*(HW+.8),9.5,-41.5,WALL));B.push(box(1.1,.4,111,s*(HW+.1),10.6,-41.5,BRASS));
  const v=new T.CylinderGeometry(12.6,12.6,111,24,40,true,s>0?PI/2:PI+.3,PI/2-.3);v.rotateX(PI/2);v.scale(1,.78,1);M.push(paint(put(v,0,10.4,-41.5),'#6b2a4e'));
  for(const z of rows)for(const e of[-1,1]){S.push(box(15.6,9.4,.8,s*(HW+7.8),4.7,z+e*(BW+.4),WALL));L1.push(paint(put(new T.CylinderGeometry(.07,.07,8.2,8),s*(HW-.06),4.3,z+e*(BW-.1)),GLOW[MUSEUM.find(q=>q[1]==s&&q[2]==z)[0]]))}}
 for(let i=0;i<=20;i++){const z=12-i*5.5,P=[];for(let j=0;j<=16;j++){const a=j/16*PI;P.push([Math.cos(a)*12.2,10.5+Math.sin(a)*9.4,z])}B.push(tube(P,.3,BONE,36,8));const k=new T.SphereGeometry(.7,12,8);k.scale(1,.7,1);B.push(paint(put(k,0,19.8,z),BONE));for(const s of[-1,1]){const c=new T.SphereGeometry(.5,12,8);B.push(paint(put(c,s*12,10.6,z),BONE))}}
 S.push(box(27,20,1,0,10,14.5,WALL));// the front wall, with the way out
 B.push(box(7,.5,.6,0,6.6,13.8,BRASS),box(.5,6.6,.6,-3.3,3.3,13.8,BRASS),box(.5,6.6,.6,3.3,3.3,13.8,BRASS));L1.push(paint(put(new T.PlaneGeometry(6,6.2).rotateY(PI),0,3.2,13.7),'#ff9a6a'));
 {const w=new T.CylinderGeometry(HW+.4,HW+.4,11,48,1,true,PI/2,PI);S.push(paint(put(w,0,5.5,APZ),WALL));const d=new T.SphereGeometry(12.4,40,16,0,PI,0,PI/2);d.scale(1,.76,-1);M.push(paint(put(d,0,10.5,APZ),'#6b2a4e'));for(let i=1;i<6;i++){const a=i/6*PI,P=[];for(let j=0;j<=10;j++){const b=j/10*PI/2;P.push([Math.cos(a)*Math.cos(b)*12.1,10.5+Math.sin(b)*9.2,APZ-Math.sin(a)*Math.cos(b)*12.1])}P.unshift([Math.cos(a)*12,0,APZ-Math.sin(a)*12]);B.push(tube(P,.28,BONE,24,8))}}
 // ---- floor: dark polished stone with brass set into it
 {const m=new T.MeshBasicMaterial({color:C('#30162f')});Object.assign(U,{tS:{value:null},sM:{value:new T.Matrix4},sOn:{value:0},gl:{value:MUSEUM.map(q=>C(GLOW[q[0]]))}});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,tS:U.tS,sM:U.sM,sOn:U.sOn,gl:U.gl});s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;');s.fragmentShader='varying vec3 wP;uniform float uT,sOn;uniform sampler2D tS;uniform mat4 sM;uniform vec3 gl[8];float bz;\n#include <packing>\n'+GLSL_NOISE+'float ln(float x,float w){float f=fwidth(x)+1e-4;return smoothstep(w+f,w-f,abs(x));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=wP.xz;vec2 q=vec2(p.x+p.y,p.x-p.y)*.36;vec2 c=floor(q),e=abs(fract(q)-.5);float ck=mod(c.x+c.y,2.);diffuseColor.rgb*=mix(.62,1.02,ck)*(.82+.4*fbm(vec3(p*.9,1.)));diffuseColor.rgb*=1.-.55*smoothstep(.47,.49,max(e.x,e.y));
   bz=max(ln(abs(p.x)-9.6,.07),ln(abs(p.x)-10.1,.03));for(int i=0;i<4;i++){float z=i==0?-6.:-38.+22.*float(1-i);if(i==1)z=-38.;if(i==2)z=-60.;if(i==3)z=-82.;float r=length(p-vec2(0.,z)),R=i==0?4.:5.4;if(r<R)diffuseColor.rgb*=.75;bz=max(bz,max(ln(r-R,.08),ln(r-R+.5,.03)));}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.42,.2),bz);
   float sh=1.;if(sOn>.5){vec4 q4=sM*vec4(wP,1.);if(q4.x>0.&&q4.x<1.&&q4.y>0.&&q4.y<1.){float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;for(int i=0;i<6;i++){float a=n+float(i)*2.4,r=sqrt((float(i)+.5)/6.)*.0028;o+=step(q4.z-.0012,unpackRGBAToDepth(texture2D(tS,q4.xy+vec2(cos(a),sin(a))*r)));}sh=o/6.;}}
   vec3 li=vec3(.74,.61,.57)*.9+vec3(1.,.76,.48)*1.9*sh*smoothstep(13.,10.,abs(wP.x));for(int i=0;i<4;i++){float w=exp(-pow((wP.z+16.+22.*float(i))/7.5,2.))*1.5;li+=(gl[i*2]*smoothstep(2.,-12.,wP.x)+gl[i*2+1]*smoothstep(-2.,12.,wP.x))*w;}
   vec3 vw=normalize(cameraPosition-wP);diffuseColor.rgb*=li;diffuseColor.rgb+=(vec3(.34,.17,.2)+.25*gl[0]*0.)*pow(1.-clamp(vw.y,0.,1.),4.)*.55*mix(.6,1.,ck);`).replace('#include <aomap_fragment>',`#include <aomap_fragment>
   {float k=abs(abs(wP.x)-6.6);float z=wP.z-k*1.1;float a=smoothstep(.62,.5,k)*smoothstep(.3,.36,fract(z*.4))*smoothstep(.62,.56,fract(z*.4))*step(wP.z,2.)*step(-92.,wP.z);diffuseColor.rgb+=vec3(.85,1.,.3)*a*(.10+.75*pow(.5+.5*sin(wP.z*.5+uT*3.),6.));}`)};const g=new T.PlaneGeometry(64,136);g.rotateX(-PI/2);g.translate(0,0,-46);mesh(g,m,0)}
 const plants=[];
 // ---- a gallery for each habitat: painted land behind, ground and plants in front
 const KIND={savanna:0,rainforest:1,desert:2,arctic:3,wetland:4,city:5,ocean:6,deep:7},SKY={savanna:['#ffd27a','#f0793e','#b5512f','#7a3524','#43202a'],rainforest:['#d9f59a','#4fae6a','#3a8a4e','#1f5f43','#123a35'],desert:['#ffd9a0','#f58a4e','#e0793f','#b5532f','#7a3428'],arctic:['#f2fbff','#6fb8e8','#cfeaf8','#8cc4e6','#4c86b8'],wetland:['#f7f3b0','#7fb8a0','#8aa84a','#567a35','#2c4a30'],city:['#ffc7a8','#8a4f9a','#7a4a86','#4a2c62','#26163c'],ocean:['#8ff2f0','#1477b8','#1b86b8','#0f5a92','#0a3560'],deep:['#1c3a86','#070a2c','#0c1540','#0a0f30','#050720']},LAND={savanna:'#d9a24a',rainforest:'#4a8a3a',desert:'#f0a860',arctic:'#e8f6ff',wetland:'#7a9a48',city:'#8a7f92',ocean:'#d8cf9a',deep:'#2c3568'};
 for(const[id,s,cz]of MUSEUM){const g=new T.CylinderGeometry(BW-.02,BW-.02,9.2,64,1,true,s>0?0:PI,PI),K=SKY[id].map(C);const m=new T.ShaderMaterial({side:T.BackSide,uniforms:{t:U.t,a:{value:K[0]},b:{value:K[1]},c:{value:K[2]},d:{value:K[3]},e:{value:K[4]}},defines:{K:KIND[id]},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float t;uniform vec3 a,b,c,d,e;${GLSL_NOISE}
  float n1(float x){return ns(vec3(x,3.7,1.3));}float ed(float h,float y){return smoothstep(.004,-.004,y-h);}
  float land(float x,float i){float o=i*17.3;
  #if K==2
   float w=x*(3.+i*1.5)+o;return .05*abs(sin(w*2.2+sin(w)))+.05*n1(w*2.);
  #elif K==3
   float w=x*(5.+i*3.)+o;return .20*abs(fract(w)-.5)*(.5+n1(floor(w)*3.))+.04*n1(w*7.);
  #elif K==5
   float w=x*(9.+i*4.)+o;return .06+.26*pow(h1(vec3(floor(w),i,2.)),1.6)*(1.1-.25*i);
  #elif K==1
   float w=x*(8.+i*2.)+o;return .16+.10*sqrt(max(0.,1.-pow(2.*fract(w)-1.,2.)))*(.5+h1(vec3(floor(w),i,1.)))+.03*n1(w*6.);
  #elif K==6||K==7
   return .10*n1(x*(4.+i)+o)+.05*n1(x*15.+o);
  #else
   return .05*n1(x*(4.+i)+o)+.02*n1(x*13.+o);
  #endif
  }
  float tree(vec2 p,float i){float o=0.;
  #if K==0
   float w=p.x*(5.+i*2.)+i*3.1,f=fract(w)-.5,h=h1(vec3(floor(w),i,5.));if(h>.35){float H=.12+.10*h;o=max(step(abs(f),.02)*step(p.y,H),smoothstep(1.,.9,length(vec2(f/.34,(p.y-H)/.028))));o=max(o,smoothstep(1.,.9,length(vec2((f-.1)/.2,(p.y-H-.025)/.02))));}
  #elif K==4
   float w=p.x*(60.+i*25.),h=h1(vec3(floor(w),i,5.));o=step(abs(fract(w)-.5+.2*sin(p.y*9.+h*6.)),.16)*step(p.y,.05+.15*h);
  #elif K==2
   float w=p.x*(7.)+i*2.3,f=fract(w)-.5,h=h1(vec3(floor(w),i,8.));if(h>.6){o=step(abs(f),.035)*step(p.y,.13);o=max(o,step(abs(abs(f)-.13),.028)*step(.06,p.y)*step(p.y,.105));o=max(o,step(abs(f),.14)*step(abs(p.y-.065),.008));}
  #endif
   return o;}
  void main(){vec2 p=v;vec3 k=mix(a,b,smoothstep(.18,.95,p.y));vec2 q=vec2((p.x-.62)*2.9,p.y-.56);
  #if K<6
   float sd=length(q);k+=a*(smoothstep(.105,.098,sd)*.9+.25*exp(-sd*5.));float cl=fbm(vec3(p.x*7.+t*.01,p.y*13.,2.));k=mix(k,a*1.1,smoothstep(.52,.75,cl)*.5*smoothstep(.3,.5,p.y));
  #endif
  #if K==3
   k+=vec3(.1,.9,.6)*.35*exp(-abs(p.y-.72-.1*n1(p.x*5.+t*.1))*16.)*(.5+.5*n1(p.x*40.+t));
  #endif
  #if K==6
   k+=a*.55*pow(n1(p.x*14.+p.y*2.+t*.15),3.)*smoothstep(.1,1.,p.y)*1.6;
  #endif
   for(int i=0;i<3;i++){float f=float(i),bs=.27-.07*f,y=p.y-bs+.06;vec3 L=i==0?c:i==1?d:e;float h=land(p.x,f)+.06;
  #if K==0||K==2||K==4
    k=mix(k,L*.9,tree(vec2(p.x,y-h+.03),f));
  #endif
    float m=ed(h,y);
  #if K==5
    vec2 w=vec2(p.x*(9.+f*4.)+f*17.3,y);vec2 g2=fract(vec2(w.x*5.,w.y*42.));float on=step(.62,h1(vec3(floor(w.x*5.),floor(w.y*42.),f)));L+=vec3(1.,.72,.3)*on*step(.25,g2.x)*step(g2.x,.75)*step(.3,g2.y)*step(g2.y,.8)*.8*step(.07,y);
  #endif
    k=mix(k,L*(.85+.35*fbm(vec3(p.x*26.,p.y*18.,f))),m);k=mix(k,mix(a,b,.4),(2.-f)*.10*m);}
  #if K==7
   for(int i=0;i<3;i++){float f=float(i);vec2 w=vec2(p.x*(12.+f*7.)+sin(t*.2+f)*.3,p.y*(6.+f*3.)+t*.03*(f+1.));vec2 id=floor(w);float h=h1(vec3(id,f));if(h>.6){float r=length(fract(w)-.5);k+=mix(vec3(.2,.9,1.),vec3(1.,.4,.9),step(.8,h))*.05/(r*r*18.+.05)*smoothstep(.5,.2,r)*(.6+.4*sin(t*2.+h*40.));}}
  #endif
   gl_FragColor=vec4(k*.92,1.);}`});const o=new T.Mesh(g,m);o.position.set(s*BC,4.6,cz);sc.add(o);
  // ground, ceiling and a sill of light
  const fl=new T.CylinderGeometry(BW,BW,.16,48,1,false,s>0?0:PI,PI);S.push(paint(put(fl,s*BC,.06,cz),LAND[id]),box(BC-HW,.16,BW*2,s*(HW+BC)/2,.06,cz,LAND[id]),box(16,.5,BW*2,s*(HW+8),9.3,cz,DARK));L1.push(box(.14,.1,BW*2,s*(HW+.1),.14,cz,GLOW[id]));
  // plants and rocks round the edge
  const R=rnd(KIND[id]*97+5),P=[],Q=[];for(let i=0;i<26;i++){const a=(R()-.5)*PI*.96,r=BW-.7-R()*1.2,x=s*(BC+Math.cos(a)*r),z=cz+Math.sin(a)*r,k=.6+R()*.8;
   if(id=='savanna'||id=='wetland')for(let j=0;j<7;j++){const u=R()*TAU,h=(id=='wetland'?1.5:.8)*k;P.push(tube([[x,.1,z],[x+Math.cos(u)*.12,h*.6,z+Math.sin(u)*.12],[x+Math.cos(u)*.4,h,z+Math.sin(u)*.4]],.022,id=='wetland'?'#5f9a45':'#c9953c',5,4))}
   else if(id=='rainforest')for(let j=0;j<5;j++){const u=j/5*TAU+R(),l=new T.SphereGeometry(.5*k,10,6);l.scale(1,.08,.36);l.rotateZ(.7);l.translate(.42*k,.5*k,0);l.rotateY(u);P.push(paint(put(l,x,.1,z),['#3fae4a','#2f8f55','#7fd04a'][i%3]))}
   else if(id=='desert'){if(i%4==0){P.push(tube([[x,0,z],[x,1.7*k,z]],.17,'#4f9a55',4,9),tube([[x,.8*k,z],[x,.85*k,z+.42],[x,1.4*k,z+.45]],.1,'#4f9a55',8,8))}else{const l=new T.DodecahedronGeometry(.3*k);Q.push([l,x,z])}}
   else if(id=='arctic'){const l=new T.ConeGeometry(.3*k,1.7*k,5);l.rotateZ((R()-.5)*.6);P.push(paint(put(l,x,.7*k,z),i%2?'#d8f3ff':'#9fd8f8'))}
   else if(id=='city'){if(i%3==0){const h=1+R()*1.8;P.push(box(.7,h,.7,x,h/2,z,['#5a3a72','#7a4a86','#e07a6a'][i%3]));L1.push(box(.12,.2,.02,x,h*.7,z+.36,'#ffd27a'),box(.02,.2,.12,x-s*.36,h*.5,z,'#ffd27a'))}}
   else if(id=='ocean')for(let j=0;j<4;j++){const u=j/4*TAU+R();P.push(tube([[x,.1,z],[x+Math.cos(u)*.18,.45*k,z+Math.sin(u)*.18],[x+Math.cos(u)*.3,1*k,z+Math.sin(u)*.1]],.07*k,['#ff6f8f','#ffb04a','#b07af0'][i%3],7,7))}
   else if(i%2){P.push(tube([[x,.1,z],[x+.1,.7*k,z],[x-.05,1.4*k,z+.1]],.05,'#4a4f9a',7,6));const l=new T.SphereGeometry(.11,10,8);L1.push(paint(put(l,x-.05,1.45*k,z+.1),i%3?'#5ff0ff':'#ff8fe0'))}}
  for(const[l,x,z]of Q){const g=l.index?l:(()=>{const n=l.attributes.position.count,I=[];for(let i=0;i<n;i++)I.push(i);l.setIndex(I);return l})();P.push(paint(put(g,x,.15,z),'#c9763f'))}
  if(P.length)plants.push(...P)}mesh(bake(merge(plants),0),flat({side:T.DoubleSide}),0);
 // ---- name of each gallery over its opening
 const sign=(txt,w,h,col)=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024*h/w);const t=new T.CanvasTexture(cv);t.anisotropy=8;const draw=()=>{const c=cv.getContext('2d');c.fillStyle='#1c0718';c.fillRect(0,0,cv.width,cv.height);c.font=`700 ${cv.height*.66|0}px "Chakra Petch",Figtree,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(txt,512,cv.height*.54,980);t.needsUpdate=true};draw();document.fonts?.load('700 60px "Chakra Petch"').then(draw).catch(()=>{});t.encoding=T.sRGBEncoding;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));sc.add(o);return o};
 for(const[id,s,cz]of MUSEUM){const o=sign(BIOMES[id].name,9.2,1.35,GLOW[id]);o.position.set(s*(HW-.03),9.5,cz);o.rotation.y=-s*PI/2}
 // ---- stands
 let still=true;const stand=(x,z,r,h,c)=>{const g=put(lathe([[r*1.18,0],[r*1.18,.14],[r*1.04,.2],[r,h-.08],[r*1.05,h],[r*.7,h],[r*.45,h],[0,h]],'#6a3a58',36),x,0,z),p=g.attributes.position.array;const q=new T.TorusGeometry(r*1.08,.045,6,48);q.rotateX(PI/2);q.translate(x,.2,z);paint(q,c);solids.push([x,z,r*1.18]);void p;if(still){S.push(g);L1.push(q);return null}const G=new T.Group;sc.add(G);mesh(bake(merge([g])),flat(),0,G);mesh(merge([q]),lit(1.6),0,G);return G},paint2=(g,h)=>{const n=g.attributes.position.count,c=C(h),K=new Float32Array(n*3);for(let i=0;i<n;i++)K.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(K,3));return g};
 const showLen=l=>clamp(2.6*(l/2.6)**.45,1.35,5.2),queue=[],tags=$h('htags');
 function $h(i){return document.getElementById(i)}
 const tag=(name,sub)=>{const e=document.createElement('div');const b=document.createElement('b');b.textContent=name;e.append(b);if(sub){const s=document.createElement('span');s.textContent=sub;e.append(s)}e.style.display='none';tags.append(e);return e};
 // An animal on a stand. face is the way it looks, in turns round the vertical axis.
 function exhibit(c,x,z,h,face,o={}){const len=o.len||showLen(lengthOf(c)),r=Math.max(1.05,len*.4),sp={kind:'animal',c,x,z,r:r*1.18,h,len,face,star:o.star,group:o.group};if(!o.bare){sp.base=stand(x,z,r,h,o.glow||'#e6f564')}spots.push(sp);sp.tag=tag(c.name,o.sub);queue.push(sp);return sp}
 // ---- animals: a plain version first, then a fine one for whatever you stand near. Both are built by helpers in the background.
 const jobs=new Map,hands=[];let jid=0;const helper=()=>{const w=new Worker('maker.js');w.free=1;w.onmessage=({data:d})=>{w.free=1;const f=jobs.get(d.id);jobs.delete(d.id);if(d.bad)console.warn('No model:',d.bad);f?.(d.bad?null:d)};w.onerror=e=>{console.warn('Helper stopped',e.message);w.free=0;w.dead=1};hands.push(w)};helper();helper();
 const build=(sp,q)=>{const w=hands.find(w=>w.free);if(!w)return false;w.free=0;sp.wait=1;const id=++jid;jobs.set(id,d=>{sp.wait=0;if(!d||sp.gone){sp.tried=q;return}ready.push([sp,q,d])});w.postMessage({id,a:sp.c.a,o:{sea:BIOMES[sp.c.home].sea,seed:3,len:sp.len,q},view:sp.view&&sp.view!='skin'?sp.view:''});return true};
 const ready=[],shadeT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.6,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})(),shadeM=new T.MeshBasicMaterial({map:shadeT,transparent:true,depthWrite:false}),shadeG=new T.PlaneGeometry(1,1).rotateX(-PI/2),shade=(w,l)=>{const o=new T.Mesh(shadeG,shadeM);o.scale.set(l,1,w);o.renderOrder=1;return o};
 const place1=([sp,q,d])=>{if(sp.gone)return;const c=makeBody(d),old=sp.body;if(old){c.phase=old.phase;c.headTo=old.headTo;sc.remove(old.g);old.dispose()}sp.body=c;sp.q=q;sp.lift=c.an.float||c.an.swim>.4&&BIOMES[sp.c.home].sea?Math.max(.55,-c.min+.35):0;if(sp.up!=null)sp.lift=sp.up-(c.max+c.min)/2;c.g.position.set(sp.x,sp.h+sp.lift,sp.z);c.g.rotation.y=sp.face;c.tick(.3,0);sc.add(c.g);sp.top=sp.h+sp.lift+c.max;if(!sp.sh&&!sp.up){sp.sh=shade(sp.len*.5,sp.len*.95);sp.sh.position.set(sp.x,sp.h+.02,sp.z);sp.sh.rotation.y=sp.face;sc.add(sp.sh)}if(!old)c.grow()};
 const toss=s=>{s.gone=1;if(s.body){sc.remove(s.body.g);s.body.dispose()}if(s.sh)sc.remove(s.sh)};
 const star=exhibit(REAL.find(c=>c.name=='Lion'),0,-6,.75,-PI/2+.5,{len:3.4,star:1,sub:'Start here'});
 for(const[id,s,cz,A]of MUSEUM)A.forEach((n,i)=>{const c=REAL.find(q=>q.name==n);if(!c)return;const big=showLen(lengthOf(c))>3,x=s*(i?15.4:20.6),z=cz+(i?(i==1?5:-5):0);exhibit(c,x,z,big?.45:.95,(s<0?0:PI)+(i==1?.55:i==2?-.55:BIOMES[id].sea?1.05:.35),{glow:GLOW[id]})});
 // ---- a whale skeleton hanging over the hall
 const whale={kind:'',c:REAL.find(c=>c.name=='Blue whale'),x:0,z:-27,h:0,up:12.2,len:21,face:-PI/2,view:'bones'};queue.push(whale);for(const z of[-19,-35])for(const s of[-1,1]){const g=paint2(new T.CylinderGeometry(.025,.025,6,5),BRASS);const o=mesh(g,flat(),0);o.position.set(s*1.4,17.4,z)}
 // ---- build, explore, battle: along the middle of the hall
 const place=(id,z,name,sub,r=3)=>{const sp={kind:'place',id,name,sub,x:0,z,r:r*1.18,h:.45,top:5.6};sp.base=stand(0,z,r,.45,'#e6f564');sp.tag=tag(name,sub);spots.push(sp);return sp};
 const bench=place('build',-38,'Build your own','Start from a bare skeleton');{const g=new T.Group;g.position.set(0,.45,-38);sc.add(g);const L=[];for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,x=Math.cos(a)*2.6,z=Math.sin(a)*2.6;L.push(tube([[x,0,z],[x*1.05,2.6,z*1.05],[x*.55,4.6,z*.55],[0,5.1,0]],.12,BONE,20,8))}const t=new T.TorusGeometry(1.5,.12,10,40);t.rotateX(PI/2);L.push(paint(put(t,0,4.55,0),CORAL));for(const q of L)q.translate(0,.45,-38);B.push(...L);const h=new T.Mesh(new T.CylinderGeometry(1.4,2.1,4.4,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:U.t},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t;void main(){float l=.5+.5*sin(v.y*46.-t*3.);gl_FragColor=vec4(vec3(.55,1.,.6)*(.05+.10*l)*(1.-abs(v.y-.5)*1.2),1.);}'}));h.position.y=2.25;g.add(h)}
 let mine=null,mineKey='';const setMine=(a,home)=>{const k=JSON.stringify([a,home]);if(k==mineKey)return;mineKey=k;if(mine)toss(mine);mine={kind:'',c:{a,home},x:0,z:-38,h:.45,len:2.7,face:0,up:1.9,spin:.4,view:a.skin?'skin':'bones'};queue.unshift(mine)};
 place('globe',-60,'Explore the wild','Fly over Earth and land anywhere',2.4);{const g=new T.Group;g.position.set(0,2.75,-60);g.rotation.z=.4;sc.add(g);const t=new T.TextureLoader().load(EARTH_JPG);t.encoding=T.sRGBEncoding;const e=mesh(new T.SphereGeometry(1.75,48,32),new T.MeshStandardMaterial({map:t,roughness:.55,envMapIntensity:.6}),1,g);const r=mesh(paint2(new T.TorusGeometry(2.05,.07,10,70),BRASS),std(.3),1,g);void r;anim.push(k=>e.rotation.y=k*.22)}
 place('arena',-82,'Battle','Fight wild rivals or a friend',3.6);{const g=new T.Group;g.position.set(0,.45,-82);sc.add(g);const L=[],n=10;for(let i=0;i<n;i++){const a=i/n*TAU;L.push(paint(put(new T.CylinderGeometry(.1,.13,1.3,10),Math.cos(a)*3.4,.65,Math.sin(a)*3.4),BONE))}for(const y of[.6,1.1]){const t=new T.TorusGeometry(3.4,.05,8,60);t.rotateX(PI/2);L.push(paint(put(t,0,y,0),CORAL))}for(const q of L)q.translate(0,.45,-82);B.push(...L);for(const[n,s]of[['Spotted hyena',-1],['Arctic wolf',1]])queue.push({kind:'',c:REAL.find(c=>c.name==n),x:s*1.45,z:-82,h:.45,len:2.1,face:s<0?0:PI,fight:s})}
 mesh(bake(merge(S)),flat(),0);mesh(bake(merge(B),.7),flat());mesh(bake(merge(M),.1,-1),flat({side:T.DoubleSide}));mesh(merge(L1),lit(1.35),0);still=false;{const o=mesh(new T.BoxGeometry(18,.4,111).translate(21.4,9.6,-41.5),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));const p=o.clone();p.position.x=-42.8;sc.add(p)}// roofs that only cast shade
 // ---- the far end: animals people have made
 const yours=sign('Made by players',9,1.2,'#e6f564');yours.position.set(0,9.4,APZ-11.7);let shelf='';
 function made(list){const L=list.slice(0,7),k=L.map(c=>c.id+c.at).join();if(k==shelf&&spots.some(s=>s.group=='made'))return;shelf=k;for(const s of spots.filter(s=>s.group=='made')){toss(s);s.tag.remove();if(s.base){sc.remove(s.base);s.base.traverse(o=>o.geometry?.dispose())}spots.splice(spots.indexOf(s),1)}for(let i=solids.length-1;i>=0;i--)if(solids[i][3]=='made')solids.splice(i,1);
  const n=Math.max(1,L.length);for(let i=0;i<n;i++){const a=PI*(n==1?.5:.1+.8*i/(n-1)),x=Math.cos(a)*8.4,z=APZ-Math.sin(a)*8.4,c=L[i];let s;if(c)s=exhibit(c,x,z,.6,Math.atan2(-(APZ+4-z),-x)+.35,{glow:'#e6f564',sub:c.own?'Yours':'By '+H.maker(c),len:Math.min(2.6,showLen(lengthOf(c))),group:'made'});else{s={kind:'place',id:'build',name:'Your animal goes here',sub:'Nobody has made one yet',x,z,r:1.6,h:.6,top:2.4,group:'made',base:stand(x,z,1.3,.6,'#e6f564')};s.tag=tag(s.name,s.sub);spots.push(s)}solids[solids.length-1][3]='made'}}
 // ---- you, and friends from your room
 const me=makeAlien(H.look());sc.add(me.g);const at={x:0,z:6,a:PI,vx:0,vz:0};let path=null,near=null,first=true,turn=null,ly=2;const pals=new Map;
 const inside=(x,z,m=0)=>{const ax=Math.abs(x);if(z>13-m)return false;if(z<APZ)return Math.hypot(x,z-APZ)<HW-.7-m;if(ax<HW-.7-m)return true;for(const c of rows)if(Math.abs(z-c)<BW-.6-m)return ax<BC||Math.hypot(ax-BC,z-c)<BW-1.6-m;return false};
 const front=s=>{if(s.kind=='place'&&s.group!='made')return[s.r*.72*(at.x<0?-1:1),s.z+s.r+.6];if(s.group=='made'){const d=Math.hypot(s.x,s.z-APZ-2);return[s.x-s.x/d*(s.r+1.3),s.z-(s.z-APZ-2)/d*(s.r+1.3)]}if(s.star)return[0,s.z+s.r+1.7];const q=Math.sign(s.x);return[s.x-q*(s.r+1.4),s.z+(Math.abs(s.x)>18?0:0)]};
 // Walks there by the open lane beside the middle of the hall, so nothing is in the way.
 function goTo(s){const[x,z]=front(s),row=q=>rows.find(c=>Math.abs(q-c)<BW),P=[],lane=(x||at.x||1)<0?-6.4:6.4;if(Math.abs(at.x)>HW-1&&row(at.z)!=null)P.push([Math.sign(at.x)*8,row(at.z)]);if(Math.abs(z-at.z)>7)P.push([lane,P.length?P[0][1]:at.z],[lane,z+(z<at.z?3:-3)]);P.push([x,z]);path={P,s,t:0}}
 const ray=new T.Raycaster,sph=new T.Sphere,hit=V(0,0,0);
 function click(px,py){ray.setFromCamera({x:px/innerWidth*2-1,y:1-py/innerHeight*2},cam);let b=null,bd=99;for(const s of spots){sph.center.set(s.x,(s.top||s.h+1.6)*.55,s.z);sph.radius=Math.max(1.2,s.r*.95);const q=ray.ray.intersectSphere(sph,hit);if(q){const d=q.distanceTo(cam.position);if(d<bd){bd=d;b=s}}}if(b&&bd<70){goTo(b);return b}const o=ray.ray.origin,d=ray.ray.direction;if(d.y<-.02){const k=-o.y/d.y,x=o.x+d.x*k,z=o.z+d.z*k;if(k<40&&inside(x,z))path={P:[[x,z]],s:{x:2*x-at.x,z:2*z-at.z},t:0}}}
 const tv=V(0,0,0);let taken=[];const show=(e,x,y,z,max)=>{tv.set(x,y,z);const d=tv.distanceTo(cam.position);tv.project(cam);const px=(tv.x+1)/2*innerWidth,py=(1-tv.y)/2*innerHeight,on=tv.z<1&&d<max&&Math.abs(tv.x)<1.05&&Math.abs(tv.y)<1.02&&!taken.some(q=>Math.abs(q[0]-px)<150&&Math.abs(q[1]-py)<56);if(on)taken.push([px,py]);e.style.display=on?'':'none';if(on)e.style.transform=`translate(${((tv.x+1)/2*innerWidth).toFixed(1)}px,${((1-tv.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`};
 let sentH='';
 function friends(dt,on){const N=H.net();if(!N)return;const h=on?[+at.x.toFixed(2),+at.z.toFixed(2),+at.a.toFixed(2),+Math.hypot(at.vx,at.vz).toFixed(1)]:null,k=JSON.stringify(h);if(k!=sentH){sentH=k;N.set({h})}if(!on)return;
  for(const[id,p]of N.peers){if(p.w!='animals'||!p.h){drop(id);continue}let o=pals.get(id);const key=JSON.stringify(p.l);if(!o||o.key!=key){if(o)drop(id);o={a:makeAlien(p.l),key,x:p.h[0],z:p.h[1],r:p.h[2],tag:tag(p.n)};o.tag.className='pal';sc.add(o.a.g);pals.set(id,o)}const q=1-Math.exp(-dt*9);o.x+=(p.h[0]-o.x)*q;o.z+=(p.h[1]-o.z)*q;let d=p.h[2]-o.r;d=Math.atan2(Math.sin(d),Math.cos(d));o.r+=d*q;o.a.g.position.set(o.x,0,o.z);o.a.g.rotation.y=o.r;o.a.tick(dt,p.h[3]);show(o.tag,o.x,o.a.height+.12,o.z,40)}
  for(const id of[...pals.keys()])if(!N.peers.has(id))drop(id)}
 const drop=id=>{const o=pals.get(id);if(!o)return;sc.remove(o.a.g);o.a.dispose();o.tag.remove();pals.delete(id)};
 function frame(dt,t,view,keys,busy){U.t.value=t;for(const f of anim)f(t);
  // new animals appear one at a time, nearest first
  if(ready.length)place1(ready.shift());
  if(hands.some(w=>w.free)){const far=s=>s.star?-1:Math.hypot(s.x-at.x,s.z-at.z);if(queue.length){let b=0,bd=1e9;queue.forEach((s,i)=>{const d=far(s);if(d<bd){bd=d;b=i}});const s=queue.splice(b,1)[0];if(!s.gone)build(s,s.star||s.view=='bones'?1:0)}else{const s=spots.concat(mine||[]).filter(s=>s.body&&!s.wait&&s.q===0&&s.tried!=1&&Math.hypot(s.x-at.x,s.z-at.z)<11).sort((a,b)=>far(a)-far(b))[0];if(s)build(s,1);else{const o=spots.find(s=>s.q===1&&!s.star&&!s.wait&&Math.hypot(s.x-at.x,s.z-at.z)>34);if(o)build(o,0)}}}
  let f=busy?0:(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=busy?0:(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),tx=0,tz=0;const l=Math.hypot(f,r),sp=keys.shift?9.5:5.6;
  if(turn!=null){let y=turn-view.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));view.yaw+=y*Math.min(1,dt*3.2);if(Math.abs(y)<.02||l||busy)turn=null}if(l){path=null;const c=Math.cos(view.yaw),s=Math.sin(view.yaw);tx=(-s*f+c*r)/l*sp;tz=(-c*f-s*r)/l*sp}
  else if(path){const[x,z]=path.P[0],dx=x-at.x,dz=z-at.z,d=Math.hypot(dx,dz);path.t+=dt;if(d<(path.P.length>1?1:.3)||path.t>9){path.P.shift();path.t=0;if(!path.P.length){at.a=Math.atan2(path.s.x-at.x,path.s.z-at.z);turn=Math.atan2(at.x-path.s.x,at.z-path.s.z);path=null}}else{const v=Math.min(8.5,2+d*3);tx=dx/d*v;tz=dz/d*v}
   if(path){let y=Math.atan2(-dx,-dz)-view.yaw;y=Math.atan2(Math.sin(y),Math.cos(y));view.yaw+=y*Math.min(1,dt*1.8)}}
  const k=Math.min(1,dt*10);at.vx+=(tx-at.vx)*k;at.vz+=(tz-at.vz)*k;let nx=at.x+at.vx*dt,nz=at.z+at.vz*dt;for(const o of solids){const dx=nx-o[0],dz=nz-o[1],d=Math.hypot(dx,dz),m=o[2]+.42;if(d<m&&d>.001){nx=o[0]+dx/d*m;nz=o[1]+dz/d*m;if(path){nx+=-dz/d*dt*4;nz+=dx/d*dt*4}}}
  if(!inside(nx,at.z))nx=at.x;if(!inside(nx,nz))nz=at.z;at.x=nx;at.z=nz;const v=Math.hypot(at.vx,at.vz);if(v>.5){let d=Math.atan2(at.vx,at.vz)-at.a;d=Math.atan2(Math.sin(d),Math.cos(d));at.a+=d*Math.min(1,dt*10)}me.g.position.set(at.x,0,at.z);me.g.rotation.y=at.a;me.tick(dt,v);
  // what is close enough to use
  let b=null,bd=1e9;for(const s of spots){const d=Math.hypot(s.x-at.x,s.z-at.z)-s.r;if(d<2.7&&d<bd){bd=d;b=s}}if(b!=near){near=b;H.near(b)}
  // camera
  view.pitch=clamp(view.pitch,-.3,.9);const cy=Math.cos(view.pitch),sx=Math.sin(view.yaw)*cy,sz=Math.cos(view.yaw)*cy;let far=clamp(view.dist,3,11);while(far>1.6&&!inside(at.x+sx*far,at.z+sz*far,-.35))far-=.2;const q=first?1:1-Math.exp(-dt*11);first=false;const X=at.x+sx*far,Z=at.z+sz*far,Y=clamp(2+Math.sin(view.pitch)*far,.5,Math.abs(X)>HW-1?8.6:17);cam.position.x+=(X-cam.position.x)*q;cam.position.y+=(Y-cam.position.y)*q;cam.position.z+=(Z-cam.position.z)*q;ly+=((near?1.15:2)-ly)*Math.min(1,dt*4);cam.lookAt(at.x,ly,at.z);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?66:54;cam.updateProjectionMatrix();
  // light follows you; the four nearest galleries are lit
  sun.target.position.set(0,0,Math.round(at.z-5));sun.position.set(5,36,Math.round(at.z-5)+9);const rz=[...rows].sort((a,b)=>Math.abs(a-at.z+3)-Math.abs(b-at.z+3))[0];lamps.forEach((p,i)=>{const z=rz,s=i?1:-1,id=MUSEUM.find(m=>m[1]==s&&m[2]==z)[0];p.position.set(s*14.6,6.8,z);p.color.copy(C(GLOW[id])).lerp(new T.Color(1,1,1),.55)});
  for(const s of[...spots,whale,mine,...arena]){if(!s?.body)continue;const d=Math.hypot(s.x-at.x,s.z-at.z),c=s.body;c.g.visible=s.group=='made'||s.up||Math.abs(s.x)<2?d<75:Math.abs(s.z-at.z)<34;if(s.sh)s.sh.visible=c.g.visible;c.cast(Math.abs(s.x)<9&&d<15);if(d>32)continue;if(s.spin)c.g.rotation.y=t*s.spin;if(s.lift)c.g.position.y=s.h+s.lift+Math.sin(t*1.1+s.x)*.08;let look=0;if(s.kind=='animal'&&d<7){look=.12;if(s.gave!==1){s.gave=1;c.grow()}}else if(d>12)s.gave=0;if(s.fight){c.g.position.x=s.x-s.fight*Math.max(0,Math.sin(t*1.3+(s.fight>0?PI:0)))**8*.7}c.headTo=look;c.tick(dt,s.lift?.25:s.fight?.3:0)}
  sun.shadow.radius=W.FX.soft?70*.085/42:0;G.vol=.42;G.volK=.012;G.volFar=60;G.ao=.55;G.ca=0;G.fogD=sc.fog.density;G.sunC.copy(sun.color).multiplyScalar(.9);friends(dt,true);U.sOn.value=sun.shadow.map&&W.FX.soft!==-1?1:0;U.tS.value=sun.shadow.map?.texture||null;U.sM.value.copy(sun.shadow.matrix);G.render(sc,cam,sun,t);
  taken=[];for(const s of[...spots].sort((a,b)=>Math.hypot(a.x-at.x,a.z-at.z)-Math.hypot(b.x-at.x,b.z-at.z)))show(s.tag,s.x,(s.top||s.h+1.8)+.35,s.z,s.kind=='place'&&s.group!='made'?70:s.star?40:19)}
 const arena=queue.filter(s=>s.fight);
 // Every kind of skin is prepared behind the loading screen, so nothing stops when an animal first appears.
 const warm=()=>{const seen=new Set,L=[],g=new T.BufferGeometry,z=k=>new T.BufferAttribute(new Float32Array(3*k),k);g.setAttribute('position',z(3));g.setAttribute('normal',z(3));g.setAttribute('color',z(3));g.setAttribute('aA',z(4));g.setAttribute('aB',z(2));g.setIndex([0,1,2]);const D={side:T.DoubleSide};for(const c of[...REAL.map(c=>c.a),...['scales','moist','blubber','fur','feathers','shell','spines','plates'].map(k=>({...blank(),skin:k}))]){const a=bodyOf(c),U={};for(const[k,o]of[['skin',{}],['scute',D],['card',D],['hard',{rough:.4,side:T.DoubleSide}],['hard',{plain:1}],['hard',{side:T.DoubleSide,m:{emissive:0xffffff}}]]){const m=mat(k,a,{uNk:{value:V(0,1,0)}},o),id=m.customProgramCacheKey()+(o.side||'')+(o.plain||'');if(seen.has(id)){m.dispose();continue}seen.add(id);const e=new T.Mesh(g,m);e.frustumCulled=false;e.castShadow=e.receiveShadow=true;e.customDepthMaterial=depthMat({uNk:{value:V(0,1,0)}});e.position.set(0,1,0);sc.add(e);L.push(e)}}frame(.016,0,{yaw:0,pitch:.1,dist:6},{},true);for(const e of L)sc.remove(e);warmed.push(...L);first=true};const warmed=[];
 return{warm,frame,click,goTo,made,setMine,spots,star,at,cam,queue,get near(){return near},leave(){friends(0,false);path=null;near=null;for(const e of tags.children)e.style.display='none'},enter(){first=true;near=null},place:id=>spots.find(s=>s.id==id),busy:()=>!!path}}
