// The tunnel through the planet, and the Flipside, where it comes out.
// The hole is on the planet (TUNNEL). The shaft and the Flipside are one scene of their own, like Starstruck: main.js asks this file about the ground
// while you are there, and draws this scene. The shaft runs straight up through it: the planet's end is at the bottom (y = -H), the core at 0 and
// the Flipside on top (y = H). So the first half of a fall goes upwards here, with the camera and your body turned round, and you don't notice.
const TUNNEL=(()=>{const L=LABS.find(l=>l.dig);if(!L)return null;const[x,z]=L.at,Y=.8,IN=5,TOP=Y+1,tn=Math.atan2(-x,-z),s=Math.sin(tn),c=Math.cos(tn);
 return{L,x,z,Y,IN,TOP,tn,
  // the ground under the rim goes down steeply, so that nothing covers the hole
  dig(a,b,h){const q=Math.hypot(a-x,b-z);return q<8.4?lerp(-34,h,sst(6.8,8.4,q)):h},
  // the rim, the diving board and the hole itself. null further out. The camera asks with y = -99 and never goes down the hole
  ground(a,y,b){a-=x;b-=z;const q=Math.hypot(a,b);if(q>10.6)return null;const X=a*c-b*s,Z=a*s+b*c;if(Math.abs(X)<.8&&Z>1.6&&Z<8.4&&(y>TOP-.3||y==-99))return TOP+.35;return rim(q,y,TOP,Y+.3)}}})();
const rim=(q,y,top,low)=>q<5?y<=-90?top:-1e3:q<9.2?top:lerp(top,low,(q-9.2)/1.4);

// Scaffolding, stripes and other things both ends are built with. Each returns painted pieces to be merged
const digKit=(T,paint,tubeG)=>{const Y='#f2dc55',D='#35102b',bar=(a,b,r,c,n=6)=>{const e=new T.CylinderGeometry(r,r,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n),A=new T.Vector3(...a),B=new T.Vector3(...b);e.applyMatrix4(new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()),new T.Vector3(1,1,1)));return paint(e,c)};
 const box=(w,h,d,c,x,y,z,ry=0)=>{const e=new T.BoxGeometry(w,h,d);if(ry)e.rotateY(ry);e.translate(x,y,z);return paint(e,c)};
 const striped=(a,b,r,n,c1=Y,c2=D)=>Array.from({length:n},(_,i)=>{const p=k=>a.map((v,j)=>v+(b[j]-v)*k);return bar(p(i/n),p((i+1)/n),r,i%2?c2:c1)});
 // a ring of low barriers. gaps: directions that stay open, in radians, 0 is +z
 const fence=(R,n,y,gaps=[],w=.42)=>{const L=[];for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;if(gaps.some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<w))continue;const x=Math.sin(a)*R,z=Math.cos(a)*R,l=2*R*Math.tan(Math.PI/n);L.push(box(l*1.02,.36,.14,i%2?D:Y,x,y+.85,z,a),box(.13,1,.13,D,x,y+.45,z,a))}return L};
 const cone=(x,z,y)=>{const a=new T.ConeGeometry(.26,.8,12),b=new T.CylinderGeometry(.13,.18,.2,12);a.translate(x,y+.4,z);b.translate(x,y+.42,z);return[paint(a,'#ff6a3a'),paint(b,'#fff4e4')]};
 const crate=(s,x,y,z,ry,c='#c98455')=>[box(s,s,s,c,x,y+s/2,z,ry),box(s*1.04,s*.13,s*1.04,'#8a5236',x,y+s*.1,z,ry),box(s*1.04,s*.13,s*1.04,'#8a5236',x,y+s*.9,z,ry)];
 return{Y,D,bar,box,striped,fence,cone,crate}};

// ---- the hole on the planet, with the rig that dug it
function buildTunnel(K){const{T,g,C,add,std,lit,glow,lathe,tubeG,vc,merge,paint,anim,solids,doors,x,z,U,NOISE}=K,k=digKit(T,paint,tubeG),G=[],PI=Math.PI,I=TUNNEL.IN,W=(a,b)=>{const s=Math.sin(TUNNEL.tn),c=Math.cos(TUNNEL.tn);return[x+a*c+b*s,z-a*s+b*c]};
 G.push(paint(lathe([[13.8,-2],[13.5,.1],[13,.3],[10,.3]],60),'#7a3a58'),paint(lathe([[10.6,.28],[9.2,1],[5.3,1],[5,.8],[5,-3]],60),'#c98f86'));
 // stripes around the edge, so you see it in time
 for(let i=0;i<40;i++)if(i%2){const e=new T.RingGeometry(5.15,5.95,3,1,i/40*TAU,TAU/40);e.rotateX(-PI/2);e.translate(0,1.02,0);G.push(paint(e,k.Y))}
 G.push(...k.fence(9.6,32,.75,[0,PI/2,PI,-PI/2],.36));
 // the tower over the hole. Its four legs stand on the corners, so all four ways in stay free
 const foot=8.3,crown=2.1,H=17;for(const a of[-1,1])for(const b of[-1,1]){const p=u=>[a*lerp(foot*.92,crown,u),lerp(.3,H,u),b*lerp(foot*.92,crown,u)];G.push(...k.striped(p(0),p(1),.24,16));for(let i=0;i<5;i++){const u=i/5,v=(i+1)/5,q=p(u),r=p(v);if(i){G.push(k.bar(q,[-q[0],q[1],q[2]],.1,k.Y),k.bar(q,[q[0],q[1],-q[2]],.1,k.Y))}if(i>1)G.push(k.bar(q,[-r[0],r[1],r[2]],.07,k.Y),k.bar(q,[r[0],r[1],-r[2]],.07,k.Y))}G.push(k.box(1.7,.6,1.7,k.D,a*foot*.92,.5,b*foot*.92));solids.push([...W(a*foot*.92,b*foot*.92),1])}
 G.push(k.box(5.2,.5,5.2,k.D,0,H+.1,0),k.box(3.2,1.8,2.6,'#e4553a',0,H+1.2,0),k.box(1.6,.8,1.2,'#ffeadb',0,H+2.4,0));
 // the diving board, spoil heaps, crates and cones
 G.push(k.box(1.5,.14,6.8,'#fff4e4',0,1.28,5),k.box(1.52,.16,.7,'#e4553a',0,1.28,1.95),k.box(1.2,.5,.3,k.D,0,.95,7.6));
 for(const[a,b,r,c]of[[-11.4,-4.6,1.5,'#a2435a'],[-10.6,-6.7,1,'#8a4a6c'],[11.6,4.4,1.2,'#a2435a']]){const e=new T.ConeGeometry(r,r*1.1,9);e.translate(a,.3+r*.5,b);G.push(paint(e,c));solids.push([...W(a,b),r*.7])}
 G.push(...k.crate(1.3,11.4,.3,-4.2,.3),...k.crate(1,11.1,1.6,-4.3,.8),...k.crate(1.1,11.9,.3,-5.9,.1,'#b0563f'));solids.push([...W(11.5,-4.8),1.4]);for(const[a,b]of[[2.6,11.6],[-2.6,11.6],[11.8,2.4],[-11.8,2.4]])G.push(...k.cone(a,b,.3));
 add(merge(G),vc(.55,{side:T.DoubleSide}),g);
 // the drill, still turning
 const bit=new T.Group;bit.position.y=12.4;g.add(bit);{const L=[k.bar([0,0,0],[0,4.6,0],.28,'#7a4bd0',10)],e=new T.ConeGeometry(1.35,3.4,20);e.rotateX(PI);e.translate(0,-1.6,0);L.push(paint(e,'#b9a8d8'));for(let j=0;j<2;j++)L.push(paint(tubeG(Array.from({length:22},(_,i)=>{const u=i/21,a=u*9+j*PI,r=1.5*(1-u)+.06;return[Math.cos(a)*r,-u*3.35+.1,Math.sin(a)*r]}),.13,70,6),'#ff8f6b'));add(merge(L),vc(.3,{metalness:.35}),bit)}
 const red=glow('#ff5a3a',3,g,0,H+3.2,0,.8);anim.push(t=>{bit.rotation.y=t*1.1;bit.position.y=12.4+Math.sin(t*.7)*.5;red.material.opacity=.3+.6*Math.max(0,Math.sin(t*2.4))});
 // bulbs on the legs, and the light that comes up from the core
 const bulbs=[];for(const a of[-1,1])for(const b of[-1,1])for(const u of[.2,.5,.8]){const e=new T.SphereGeometry(.2,10,8);e.translate(a*lerp(foot*.92,crown,u),lerp(.3,H,u)-.4,b*lerp(foot*.92,crown,u));bulbs.push(e)}add(merge(bulbs),lit('#fff0c0',1.7),g,0,0,0,0);
 glow('#ff9a4a',13,g,0,-1.5,0,.34);const l=new T.PointLight(C('#ff8a3a'),1.6,20,1.5);l.position.y=2;g.add(l);
 // looking down: layers of rock, rings of lamps, and something bright at the bottom
 const wall=new T.CylinderGeometry(I,I,34,56,1,true);wall.translate(0,-16.2,0);add(wall,new T.ShaderMaterial({side:T.BackSide,uniforms:{t:U.t},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec3 p;uniform float t;void main(){float a=abs(atan(p.z,p.x)),d=-p.y;vec2 q=vec2(a*4.,d*.9);float n=fb(q+vec2(0.,fb(q*.5)*2.)),s=.5+.5*sin(d*1.5+n*5.);vec3 c=mix(vec3(.23,.07,.16),vec3(.52,.18,.20),s)*(.35+.9*n);c=mix(c,vec3(.62,.36,.22),smoothstep(.72,.8,ns(q*2.+9.))*.5);
  float r=fract(d/5.6-.35);c+=vec3(1.,.82,.45)*(smoothstep(.05,.0,abs(r-.5))*1.6+smoothstep(.34,.0,abs(r-.5))*.16);c=mix(c*exp(-max(d,0.)*.035),vec3(1.,.42,.12)*(1.1+.2*sin(t*1.7+a*2.)),smoothstep(12.,34.,d));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  }`}),g,0,0,0,0);
 const end=new T.CircleGeometry(I,40);end.rotateX(-PI/2);add(end,new T.ShaderMaterial({uniforms:{t:U.t},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec2 v;uniform float t;void main(){float r=length(v)/5.;float s=fb(vec2(atan(v.y,v.x)*1.5+t*.3,r*3.-t*.8));gl_FragColor=vec4(mix(vec3(2.2,1.7,.9),vec3(1.2,.42,.1),r)*(.75+.6*s),1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  }`}),g,0,-32.5,0,0);
 const w=W(0,12);doors.push({L:K.L,x:w[0],z:w[1],y:TUNNEL.Y+.3,fx:Math.sin(TUNNEL.tn),fz:Math.cos(TUNNEL.tn)})}

// launch pads, like the ones on the planet. [x, z], measured from the middle
const FLIPADS=[[-21,27],[70,6]];
// ---- how high the land on the Flipside is, measured from its middle
const flipR=s=>s.r||11,FLAND=(()=>{const N=(x,z)=>fb(x*.03+40,z*.03+7);return(x,z)=>{const r=Math.hypot(x,z);let h=N(x,z)*8-3+fb(x*.09+3,z*.09)*1.4;
  /* soft steps, like a beach after the tide */{const q=h/1.5,i=Math.floor(q);h=lerp(h,(i+sst(.25,.75,q-i))*1.5,.6)}
  h+=sst(90,122,r)*(10+fb(x*.04+2,z*.04)*30);h=CAVERN.land(x,z,lerp(0,h,sst(15,30,r)));for(const s of FLIPSIDE)h=lerp(.2,h,sst(flipR(s)+1.5,flipR(s)+(s.r?8:10),Math.hypot(x-s.at[0],z-s.at[1])));return ICE.land(x,z,h)}})();

/* H: {P, at, keys, joy, touch, calm, Net, others, tone, noise, toast, speak(o,text,s), place(el,...), tag(class), body(), yaw(), pitch(), dist(), playing(), stop(), swap(on), drop(vx,vy,vz), leap(vx,vy,vz), away(), arrive(x,y,z,yaw), turn(face, yaw)} */
function makeFlipside(H){const{P,at,keys,joy,Net,tone,noise,toast}=H,T=THREE,C=P.C,V=(...a)=>new T.Vector3(...a),L=TUNNEL?.L,F=FLIP,B=F.y-F.H/* the height of the core */,U={value:0},fogU={c:{value:new T.Color},d:{value:.012},y:{value:0}};
 let dark=0,sc=null,on=false,ride=null,t=0,steps=null,todo=null,land=null,shaft=null,sun=null,sky=null,lamp=null,hemi=null,orb=null,caves=null,rink=null,pit=null,roomNow='',seen={},npc=null,flipT=0,hint=0;
 const solids=[],seats=[],tops=[],inner=[],doors=[],signs=[],anim=[],squashed=[],glows=[];
 const S=FLIPSIDE.map(s=>[F.x+s.at[0],F.z+s.at[1],flipR(s)+.2]),RIM=F.y+1;
 // under: you are in the caves, or down in one of the open ramps. y = -99 asks for the ground you stand on
 let under=false;const ground=(x,y,z)=>{const a=x-F.x,b=z-F.z,q=Math.hypot(a,b);if(q<10.6)return rim(q,y,RIM,F.y+.3);let h=F.y+FLAND(a,b);const c=CAVERN.at(a,b);if(c.d>0&&(c.open||(y==-99?under:y<(F.y+c.top+h)/2)))return F.y+c.y;if(c.d<=0&&under&&y==-99)return-1e3;{const i=ICE.ground(a,b);if(i!=null)return F.y+i}if(q<15)h=Math.max(h,F.y+.3);for(const s of S)if(Math.hypot(x-s[0],z-s[1])<s[2])h=Math.max(h,F.y+.5);return h};
 const NOISE='float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.29+ns(p*4.3+3.)*.16;}\n',END='\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}';
 // how wide the shaft is at a height: narrow in the rock, a hall of crystals, and the cave around the core
 const CAVE=44,wide=y=>{const a=Math.abs(y);if(a<CAVE)return Math.max(7,Math.sqrt(CAVE*CAVE-a*a));return lerp(5.2,7,sst(F.H,F.H-9,a))+7*sst(66,76,a)*sst(100,92,a)};

 // ---- building it, in small steps so the game keeps running
 const R=seeded(5151),std=(c,r=.7,o={})=>new T.MeshStandardMaterial({color:C(c),roughness:r,envMapIntensity:.3,...o}),lit=(c,k=1.5)=>new T.MeshBasicMaterial({color:C(c).multiplyScalar(k)}),vc=(r=.7,o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,envMapIntensity:.3,...o});
 const add=(g,m,p,x=0,y=0,z=0,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=!!sh;p.add(o);return o},tubeG=(p,r,n=12,s=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V(...q))),n,r,s);
 let gt=null;const glow=(c,s,p,x=0,y=0,z=0,a=.8)=>{if(!gt){const e=document.createElement('canvas');e.width=e.height=64;const q=e.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff80');g.addColorStop(1,'#fff0');q.fillStyle=g;q.fillRect(0,0,64,64);gt=new T.CanvasTexture(e)}const o=new T.Sprite(new T.SpriteMaterial({map:gt,color:C(c),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:a}));o.scale.setScalar(s);o.position.set(x,y,z);p.add(o);return o};
 const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,many=(geo,mat,n,f,p,cols,sh=0)=>{if(sh)SEE.through(mat);const o=new T.InstancedMesh(geo,mat,n);let k=0;for(let i=0;i<n*12&&k<n;i++){const q=f(k);if(!q)continue;const[x,y,z,s,rx=0,ry=0,rz=0,sy=s]=q;o.setMatrixAt(k,M.compose(V(x,y,z),q.q||Q.setFromEuler(E.set(rx,ry,rz)),V(s,sy,s)));if(cols)o.setColorAt(k,C(cols[k%cols.length]).multiplyScalar(cols.k||1));k++}o.count=k;o.frustumCulled=false;o.castShadow=!!sh;o.receiveShadow=!!sh;p.add(o);return o};
 const free=(x,z,g=1)=>{const r=Math.hypot(x,z),q=CAVERN.ramp(x,z);return r>17+g&&!(q&&q.s<q.m.len+1.6+g&&Math.abs(q.u)<CAVERN.W+.6+g)&&ICE.d(x,z)<-3-g&&FLIPADS.every(p=>Math.hypot(x-p[0],z-p[1])>3.4+g)&&FLIPSIDE.every(s=>{const[a,b]=s.at,l=a*a+b*b,k=clamp((x*a+z*b)/l);/* off the sites and the paths */return Math.hypot(x-a,z-b)>flipR(s)+1+g&&Math.hypot(x-a*k,z-b*k)>.9+g})},spot=(r0,r1,g)=>{const a=R()*TAU,r=Math.sqrt(lerp(r0*r0,r1*r1,R())),x=Math.cos(a)*r,z=Math.sin(a)*r;return free(x,z,g)?[x,z]:null};
 /* Trees and crystals stand together in a few groves, and the ground between them stays open. [x, z, how wide] */
 const GROVES=[[0,-76,17],[-78,14,14],[-14,58,15],[74,58,13],[86,-2,9],[-66,68,13]],grove=g=>{const q=GROVES[R()*GROVES.length|0],a=R()*TAU,r=Math.sqrt(R())*q[2],x=q[0]+Math.cos(a)*r,z=q[1]+Math.sin(a)*r;return free(x,z,g)?[x,z]:null};
 const kit=crystalKit(T,P,R),clumps=[7,5,8].map(kit.cluster),gem=kit.mat({vertexColors:true}),mouthGem=kit.mat({color:C('#2f8bff')}),beam=kit.mat({vertexColors:true,transparent:true,opacity:.9},.05);
 const caveSteps=[()=>{caves=buildCaves({T,C,P,U,R:seeded(808),V,group:pit,F,vc,std,lit,add,many,glow,tubeG,anim,solids:inner,gem,clumps,NOISE,END,at,one:kit.one,beam,sing:()=>kit.mat()});caves.steps.forEach((q,i)=>steps.splice(i,0,q))}];
 const BUILD=[()=>{
  sc=new T.Scene;sc.environment=P.sc.environment;sc.fog=new T.FogExp2(C('#5a88dc'),.0037);
  sc.add(hemi=new T.HemisphereLight(C('#a8c8ff'),C('#3b4a9a'),.75));sun=new T.DirectionalLight(C('#cfe0ff'),1.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:220});sun.shadow.bias=-.0005;sun.shadow.normalBias=.06;sc.add(sun,sun.target);const back=new T.DirectionalLight(C('#6a8cff'),.5);back.position.set(-3,3,-5);sc.add(back);lamp=new T.PointLight(C('#ffffff'),0,26,1.4);sc.add(lamp);
  land=new T.Group;land.position.set(F.x,F.y,F.z);sc.add(land);shaft=new T.Group;shaft.position.set(F.x,B,F.z);sc.add(shaft);
  pit=new T.Group;pit.position.copy(land.position);sc.add(pit);/* the caves */
  // night without darkness: a big moon, curtains of light, and stars
  sky=add(new T.SphereGeometry(600,40,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:U,sd:{value:SUN}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec3 d;uniform float t;uniform vec3 sd;
   float moon(vec3 n,vec3 c,float r){float k=dot(n,c);if(k<.3)return 0.;vec3 q=n/k-c;float l=length(q)/r;vec3 u=normalize(cross(vec3(0.,1.,0.),c)),v=cross(c,u);float s=length(vec2(dot(q,u),dot(q,v))/r-vec2(.42,.22));return smoothstep(1.,.97,l)*(.25+.75*smoothstep(.8,1.05,s));}
   void main(){vec3 n=normalize(d);float h=n.y,s=max(dot(n,sd),0.);vec3 c=mix(vec3(.16,.34,.78),vec3(.055,.10,.40),smoothstep(-.02,.34,h));c=mix(c,vec3(.018,.028,.16),smoothstep(.25,.95,h));c=mix(c,vec3(.10,.20,.52),smoothstep(.02,-.12,h));
   vec2 g=floor(n.xz/(abs(h)+.4)*90.);vec2 sp=fract(n.xz/(abs(h)+.4)*90.)-.5;float st=step(.986,hs(g+3.))*smoothstep(.34,.1,length(sp));c+=vec3(.8,.9,1.)*st*smoothstep(.08,.4,h)*(.35+.45*sin(t*1.4+hs(g)*40.));
   if(h>.02){float a=n.x*1.4+n.z*.9,w=fb(vec2(a*1.6+t*.03,3.)),y0=.16+.26*w,k=smoothstep(y0-.03,y0+.03,h)*smoothstep(y0+.42,y0+.02,h),ray=.45+.55*ns(vec2(a*26.+fb(vec2(a*4.,t*.1))*6.,t*.25));c+=mix(vec3(.05,.95,.85),vec3(.45,.25,1.),smoothstep(0.,.3,h-y0))*k*ray*.42;}
   c+=vec3(.35,.55,1.)*pow(s,6.)*.30+vec3(.6,.8,1.)*pow(s,90.)*.5;{float q=smoothstep(.9925,.9935,s);c=mix(c,vec3(.80,.92,1.25)*(.75+.35*fb(n.xy*26.)),q);}
   c=mix(c,vec3(.45,.60,1.),moon(n,normalize(vec3(-.5,.42,-.7)),.13)*.6);c=mix(c,vec3(.62,.50,1.),moon(n,normalize(vec3(-.82,.6,-.25)),.05)*.7);
   gl_FragColor=vec4(c*.92,1.);${END}`}),sc,0,0,0,0);sky.frustumCulled=false;sky.renderOrder=-1;
  // the land: rings around the hole, so the hole is a clean circle
  {const n=180,m=[];for(let r=9;r<190;r*=1.0+(r<20?.045:.028))m.push(r);const p=[],k=[],ix=[],a=C('#5a6fa6'),b=C('#3c5590'),c=C('#24386f'),d=C('#5a4f9c'),e=C('#1f2b58'),q=new T.Color;m.forEach((r,i)=>{for(let j=0;j<=n;j++){const g=j/n*TAU,x=Math.cos(g)*r,z=Math.sin(g)*r,h=r<11?.1:FLAND(x,z),sl=Math.hypot(FLAND(x+1,z)-FLAND(x-1,z),FLAND(x,z+1)-FLAND(x,z-1))/2;p.push(x,h,z);const w=fb(x*.045+3,z*.045);q.copy(a).lerp(b,clamp(w*2.3-.72)).lerp(c,clamp(fb(x*.07+31,z*.07)*2.6-1.45)).lerp(d,clamp(fb(x*.06+77,z*.06+5)*3-1.95)*.8).lerp(e,clamp(sl*1.5-.45));k.push(q.r,q.g,q.b);if(i&&j){const u=i*(n+1)+j;ix.push(u,u-1,u-n-2,u,u-n-2,u-n-1)}}});const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setIndex(ix);g.computeVertexNormals();
   const mt=vc(.95);mt.onBeforeCompile=s=>{s.uniforms.t=U;s.uniforms.rA={value:CAVERN.mouths.map(m=>new T.Vector4(m.x,m.z,m.dx,m.dz))};s.uniforms.rL={value:CAVERN.mouths.map(m=>m.len)};s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;');s.fragmentShader='varying vec3 wP;\nuniform float t;uniform vec4 rA[3];uniform float rL[3];\n'+NOISE+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n/* veins of crystal in the stone */{float v=abs(fb(wP.xz*.32+3.)-.5);totalEmissiveRadiance+=vec3(.05,.32,.95)*smoothstep(.010,.0,v)*smoothstep(.45,.62,ns(wP.xz*.13+8.))*(.42+.16*sin(t*.9+wP.x*.4));}').replace('#include <color_fragment>','/* the open ramps into the caves */for(int i=0;i<3;i++){vec2 q=wP.xz-rA[i].xy;float a=dot(q,rA[i].zw);if(a>0.&&a<rL[i]&&abs(q.x*rA[i].w-q.y*rA[i].z)<'+CAVERN.W.toFixed(2)+')discard;}\n#include <color_fragment>\nfloat q=fb(wP.xz*1.1),q2=fb(wP.xz*.2+4.);diffuseColor.rgb*=(.74+.42*q)*(.82+.36*q2);/* ripples, as in wet sand */diffuseColor.rgb*=.94+.1*smoothstep(.2,.8,.5+.5*sin(wP.x*2.1+wP.z*.9+fb(wP.xz*.3)*11.));')};add(g,mt,land).castShadow=false}
 },()=>{
  // the mouth of the tunnel, and what came out of it
  const k=digKit(T,P.paint,tubeG),G=[P.paint(P.lathe([[16.4,-1.2],[16,.12],[15.4,.3],[10,.3]],64),'#5b6cc0'),P.paint(P.lathe([[10.6,.28],[9.2,1],[5.3,1],[5,.8],[5,-3]],60),'#a9b8f0')];
  for(let i=0;i<40;i++)if(i%2){const e=new T.RingGeometry(5.15,5.95,3,1,i/40*TAU,TAU/40);e.rotateX(-Math.PI/2);e.translate(0,1.02,0);G.push(P.paint(e,k.Y))}
  // paths of flat stones to the places, and lamps on poles between them
  for(const s of FLIPSIDE){const[a,b]=s.at,d=Math.hypot(a,b);for(let r=17.6;r<d-flipR(s)-.5;r+=1.9){const w=Math.sin(r*2.3)*.45,x=a/d*r-b/d*w,z=b/d*r+a/d*w,e=new T.CylinderGeometry(.78+.16*Math.sin(r*5),.8,.24,9);e.translate(x,FLAND(x,z)+.03,z);G.push(P.paint(e,'#b9c8ff'))}}
  const bulbs=[];const ways=FLIPSIDE.map(s=>s.at).sort((p,q)=>Math.atan2(...p)-Math.atan2(...q));for(let i=0;i<ways.length;i++){const s=ways[i],q=ways[(i+1)%ways.length];let a=Math.atan2(s[0],s[1]),b=Math.atan2(q[0],q[1]);b=a+Math.atan2(Math.sin(b-a),Math.cos(b-a));a=(a+b)/2;const x=Math.sin(a)*14.6,z=Math.cos(a)*14.6;G.push(...k.striped([x,.2,z],[x,4.4,z],.11,8,'#e8eeff','#e8eeff'));const e=new T.SphereGeometry(.36,14,10);e.translate(x,4.7,z);bulbs.push(e);solids.push([x+F.x,z+F.z,.25]);glow('#ffe6b0',4,land,x,4.7,z,.4)}
  add(P.merge(G),vc(.7,{side:T.DoubleSide}),land);add(P.merge(bulbs),lit('#fff3cf',1.5),land,0,0,0,0);
  // a light from below
  glow('#5cb4ff',12,land,0,-1.4,0,.34)
 },()=>{
  // trees that grow with their roots in the air. Their heads lie on the ground, and you can bounce on them
  const cols=['#4a8cff','#8a6cff','#39c4e8'],bark='#2a3168';
  cols.forEach((c,j)=>{const G=[];for(const[x,y,z,r]of[[0,.5,0,1.35],[1.05,.25,.4,.85],[-.8,.2,.75,.9],[-.35,.15,-1,.95],[.7,.15,-.8,.7]]){const e=new T.SphereGeometry(r,12,8),p=e.attributes.position;for(let i=0;i<p.count;i++){const w=.9+.2*fb(Math.abs(p.getX(i))*2+9+j,p.getZ(i)*2+p.getY(i)*2);p.setXYZ(i,p.getX(i)*w,p.getY(i)*w*.85,p.getZ(i)*w)}e.computeVertexNormals();e.translate(x,y,z);G.push(P.paint(e,c))}
   G.push(P.paint(tubeG([[0,1.2,0],[.12,2.8,.05],[-.05,4.4,0],[.05,5.6,.05]],.21,6,6),bark));for(let i=0;i<9;i++){const a=i/9*TAU+j,l=1.2+.9*((i*5)%4)/4,cx=Math.cos(a),cz=Math.sin(a);G.push(P.paint(tubeG([[0,5.3,0],[cx*.55*l,5.95,cz*.55*l],[cx*1.15*l,6.1+.5*l,cz*1.15*l],[cx*1.5*l,6.3+1.1*l,cz*1.5*l+.2]],.1,5,4),bark));const e=new T.SphereGeometry(.09,6,5);e.translate(cx*1.5*l,6.3+1.1*l,cz*1.5*l+.2);G.push(P.paint(e,'#fff3cf'))}
   many(P.merge(G),vc(.8),5,()=>{const p=grove(2.5);if(!p||nearTrack(...p,3))return;const s=.75+R()**1.6*1.5,y=FLAND(...p)-.1,r=R()*TAU;tops.push({x:p[0]+F.x,z:p[1]+F.z,y:F.y+y+.5*s,h:1.15*s,r:1.5*s});return[p[0],y,p[1],s,0,r,0]},land,null,1)});
  // needles of crystal instead of grass, and small lights between them
  {const G=[];for(let i=0;i<5;i++){const a=i/5*TAU,e=new T.ConeGeometry(.035,.34+.22*((i*3)%5)/5,4,1,true);e.translate(0,.2,0);e.rotateZ(.35);e.rotateY(a);G.push(P.paint(e,i%2?'#4f8cff':'#7fc4ff'))}many(P.merge(G),vc(.35),650,()=>{const p=spot(17,84,.4);if(!p||fb(p[0]*.05+12,p[1]*.05)<.55)return;return[p[0],FLAND(...p)-.02,p[1],.7+R()*1.2,0,R()*TAU,0]},land)
   const f=new T.SphereGeometry(.12,8,6);f.scale(1,.6,1);many(f,new T.MeshBasicMaterial(),80,()=>{const p=grove(.4);return p&&[p[0],FLAND(...p)+.12,p[1],.6+R()*.8]},land,Object.assign(['#7fd4ff','#dfeaff','#8f7bff','#46e0ff'],{k:1.15}))}
 },()=>{
  // stones: some lie about, some have come loose and hang in the air
  const e=new T.IcosahedronGeometry(1,2),p=e.attributes.position;for(let i=0;i<p.count;i++){const k=.74+.46*fb(p.getX(i)*1.7+5+p.getY(i),p.getZ(i)*1.7+3);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.8,p.getZ(i)*k)}e.computeVertexNormals();
  many(e,std('#46548f',.85),26,()=>{const q=spot(40,110,2);if(!q)return;const s=.3+R()**3*2.6;if(s>1)solids.push([q[0]+F.x,q[1]+F.z,.8*s]);return[q[0],FLAND(...q)-.1*s,q[1],s,0,R()*TAU,0]},land,null,1);
  const fly=[],o=many(P.merge([P.paint(kit.one(.42,1.7),'#ffffff')]),gem,10,i=>{const q=spot(62,92,0);if(!q||nearTrack(...q,7))return;fly.push({x:q[0],y:Math.max(0,FLAND(...q))+5+R()*17,z:q[1],s:.35+R()**2*2.2,a:R()*9});return[q[0],0,q[1],1]},land,BLUES,1);o.instanceMatrix.setUsage(T.DynamicDrawUsage);anim.push(s=>{fly.forEach((b,i)=>o.setMatrixAt(i,M.compose(D.set(b.x,b.y+Math.sin(s*.35+b.a)*1.1,b.z),Q.setFromEuler(E.set(s*.06+b.a,s*.09,b.a)),A.setScalar(b.s))));o.instanceMatrix.needsUpdate=true});
  // the big blue crystals: a few giants, many in between, and small ones everywhere
  {const big=[];const put=(n,r0,r1,s0,s1,gap,solid)=>{for(let j=0;j<3;j++){many(clumps[j],gem,n,()=>{const p=r0>90?spot(r0,r1,gap):grove(gap);if(!p)return;const s=lerp(s0,s1,R()**1.7),d=Math.hypot(...p);if(solid&&(nearTrack(...p,2.5+s*.42)||big.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<(q[2]+s)*.3+2)||d<45&&s>7))return;if(solid){big.push([...p,s]);if(d<F.R)solids.push([p[0]+F.x,p[1]+F.z,s*.23])}/* deep enough for the lowest side of a slope */return[p[0],Math.min(FLAND(...p),...[0,1,2,3,4,5].map(i=>FLAND(p[0]+Math.sin(i)*s*.3,p[1]+Math.cos(i)*s*.3)))-.07*s,p[1],s,0,R()*TAU,0]},land,BLUES,solid)}};
   put(6,104,140,24,46,12,0);put(6,26,92,7,17,3.4,1);put(9,20,92,2,5,1.6,1);put(26,17,92,.4,1.5,.3,0);
   // and the ones that show where the caves begin
   for(const m of CAVERN.mouths)for(const[a,u,s]of[[m.len+1.4,-3.6,8.5],[m.len+1.8,3.4,7],[m.len+3.2,.4,3.4]]){const x=m.x+m.dx*a+m.dz*u,z=m.z+m.dz*a-m.dx*u,o=add(clumps[Math.abs(Math.round(a*3+u*5))%3],mouthGem,land,x,FLAND(x,z)-.05*s,z);o.scale.setScalar(s);o.rotation.y=a+u;solids.push([x+F.x,z+F.z,s*.2])}}
  // drops and seeds that rise from the ground
  {const n=130,a=[];for(let i=0;i<n;i++)a.push((R()-.5)*110,R()*26,(R()-.5)*110);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(a,3));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U,o:{value:V(0,0,0)},px:{value:700}},vertexShader:'uniform float t,px;uniform vec3 o;varying float a;void main(){vec3 p=position;p.y=mod(p.y+t*(.5+fract(p.x)*.9),26.);p.x+=sin(t*.5+p.z)*.7;p.xz=mod(p.xz-o.xz+55.,110.)-55.+o.xz;a=smoothstep(0.,2.,p.y)*smoothstep(26.,18.,p.y);p.y+=o.y-3.;vec4 v=viewMatrix*vec4(p,1.);gl_PointSize=px*(.09+.09*fract(position.z))/max(1.,-v.z);gl_Position=projectionMatrix*v;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.55,.82,1.,a*.75*smoothstep(1.,.55,d));}'}),q=new T.Points(g,m);q.frustumCulled=false;land.add(q);anim.push(()=>{m.uniforms.o.value.copy(at);m.uniforms.px.value=innerHeight*P.ren.getPixelRatio()})}
 },...FLIPSIDE.map((s,i)=>()=>site(s,i)),()=>track(),()=>launch(),()=>{rink=makeRink({T,sc,C,P,U,V,F,B:land,add,std,lit,vc,tubeG,solids,doors,NOISE,noise,toast,touch:H.touch,at,tag:H.tag,place:H.place,speak:H.speak,down:H.down,float:H.float})},...caveSteps,()=>shaftParts(),()=>{
  // somebody who works here
  npc=makeForeman()}];
 const SUN=V(.62,.17,.77).normalize(),D=V(0,0,0),A=V(0,0,0),UP=V(0,1,0);

 // ---- where you walk into a game that stands here. It is known before the place is built
 const front=L=>{const[x,z]=L.at,tn=Math.atan2(-x,-z),fx=Math.sin(tn),fz=Math.cos(tn),q=L.door||flipR(L)-5;return{L,x:F.x+x+fx*q,y:F.y+.5,z:F.z+z+fz*q,fx,fz}};
 // ---- the building sites. Nobody knows yet what they will be
 function site(L,i){const[x,z]=L.at,g=new T.Group,tn=Math.atan2(-x,-z),y=.2,k=digKit(T,P.paint,tubeG),G=[],PI=Math.PI,s=Math.sin(tn),c=Math.cos(tn),solid=(a,b,r)=>solids.push([F.x+x+a*c+b*s,F.z+z-a*s+b*c,r]);g.position.set(x,y,z);g.rotation.y=tn;land.add(g);
  {const q=flipR(L);add(P.lathe([[q+.4,-2.4],[q,.1],[q-.6,.3],[0,.3]],L.r?90:56),std(L.shape=='plain'?'#4a62ac':['#4a5fae','#6a5cb8','#3f78b8','#5a4fa8','#4a6cc0'][i],.9),g).castShadow=false}
  const sg={L,x:F.x+x,z:F.z+z,h:L.h||{site:11,tower:19,wheel:21,dome:12,rails:9}[L.shape]};doors.push(L.page?{...front(L),h:L.h||12}:sg);
  if(L.shape=='plain')return;/* a calm, flat place, kept free for the next game */
  if(L.shape=='ages'){buildAges({T,g,C,P,V,R:seeded(1492),U,NOISE,add,std,lit,glow,vc,many,tubeG,k,anim,solid,L});return}
  if(L.shape=='root'){buildRoot({T,g,C,P,V,R:seeded(47),U,NOISE,add,std,lit,glow,k,anim,solid,L,eye:at});return}
  if(L.shape=='site'){buildSite({T,g,C,add,std,lit,glow,lathe:P.lathe,tubeG,vc,merge:P.merge,paint:P.paint,anim,solids,doors:[],x:F.x+x,z:F.z+z,L});return}
  G.push(...k.fence(10,30,.3,[0],.34),...k.cone(2.4,9.8,.3),...k.cone(-2.4,9.8,.3),...k.crate(1.2,-7,.3,5.4,.4),...k.crate(.9,-6.9,1.5,5.4,.9,'#b0563f'),...k.crate(1,-7.9,.3,3.9,.1));solid(-7.3,4.9,1.3);
  if(L.shape=='tower')tower(g,k,G,solid);
  if(L.shape=='wheel'){// a big wheel with pieces missing
   for(const e of[-1.5,1.5])for(const a of[-1,1])G.push(...k.striped([a*4.6,.3,e*1.7],[0,11,e],.2,9));G.push(k.bar([0,11,-1.9],[0,11,1.9],.34,k.D,12));solid(4.6,0,2);solid(-4.6,0,2);add(P.merge(G),vc(.6,{side:T.DoubleSide}),g);G.length=0;
   const w=new T.Group;w.position.y=11;g.add(w);const W=[];for(let j=0;j<12;j++){const a=j/12*TAU,b=(j+1)/12*TAU,p=(r,q,e)=>[Math.cos(q)*r,Math.sin(q)*r,e];if(j==9||j==10)continue;for(const e of[-1.1,1.1]){W.push(P.paint(tubeG([p(8.4,a,e),p(8.55,(a+b)/2,e),p(8.4,b,e)],.13,6,6),j%2?'#ff8f7a':'#fff4e4'),k.bar(p(.4,a,e),p(8.4,a,e),.07,'#fff4e4'))}W.push(k.bar(p(8.4,a,-1.1),p(8.4,a,1.1),.09,k.Y))}add(P.merge(W),vc(.5),w);
   const cab=P.merge([P.paint(P.lathe([[0,-1.7],[.7,-1.6],[.85,-1],[.8,-.9]],14),'#ffffff'),P.paint(new T.ConeGeometry(.95,.5,14),'#ffffff'),k.bar([.7,-1,0],[.6,-.1,0],.04,'#fff4e4'),k.bar([-.7,-1,0],[-.6,-.1,0],.04,'#fff4e4')]),cabs=[0,1,3,4,6,8].map((j,n)=>{const m=vc(.45,{side:T.DoubleSide});m.color=C(['#7cc4ff','#ffd55a','#7fe3a0','#ff8fc8','#b48cf0','#ff8a45'][n]);return{a:j/12*TAU,o:add(cab,m,w)}});anim.push(t=>{const r=Math.sin(t*.13)*1.3;w.rotation.z=r;for(const q of cabs){q.o.position.set(Math.cos(q.a)*8.4,Math.sin(q.a)*8.4,0);q.o.rotation.z=-r+Math.sin(t*1.3+q.a)*.07}})}
  if(L.shape=='dome'){// ribs, with panes on one side only
   const r=7.2,p=(a,b)=>[Math.sin(a)*Math.cos(b)*r,.3+Math.sin(b)*r*1.1,Math.cos(a)*Math.cos(b)*r];for(let j=0;j<12;j++){const a=(j+.5)/12*TAU;G.push(P.paint(tubeG(Array.from({length:7},(_,q)=>p(a,q/6*1.5)),.15,16,6),'#fff4e4'))}for(const b of[.02,.42,.8,1.15])G.push(P.paint(tubeG(Array.from({length:25},(_,q)=>p(q/24*TAU,b)),.1,48,5),'#fff4e4'));
   const N=[],n=['#5fd0c0','#ffd98a','#ff9f8a','#b48cf0'];for(let j=0;j<12;j++)for(let q=0;q<3;q++){if(j<4&&!(j==3&&!q)||(j*5+q*3)%11==0)continue;const a=(j+.5)/12*TAU,b=(j+1.5)/12*TAU,u=[.02,.42,.8,1.15][q],v=[.02,.42,.8,1.15][q+1],m=[p(a,u),p(b,u),p(b,v),p(a,v)],e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute(m.flat(),3));e.setIndex([0,1,2,0,2,3]);e.computeVertexNormals();N.push(P.paint(e,n[(j+q*2)%4]))}add(P.merge(N),new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.62,roughness:.1,envMapIntensity:1,side:T.DoubleSide,depthWrite:false}),g,0,0,0,0);
   G.push(...k.striped([2.3,.3,7.4],[1.2,8.6,2.6],.08,12),...k.striped([3.1,.3,7.2],[2,8.6,2.4],.08,12));for(let j=1;j<10;j++){const u=j/10;G.push(k.bar([2.3-1.1*u,.3+8.3*u,7.4-4.8*u],[3.1-1.1*u,.3+8.3*u,7.2-4.8*u],.05,k.Y))}solid(0,0,7.1)}
  if(L.shape=='rails')station(g,k,G,solid);
  if(G.length)add(P.merge(G),vc(.6,{side:T.DoubleSide}),g)}

 // ---- the rollercoaster. Its track is not finished: it ends in the air behind the loop, and pieces are missing. Its supports have the colour of the rock, so that they don't fill the view
 const LOOP={x:82.5,y:14,z:4,r:9},RAIL=[[[-58,1.9,32],[-46,1.9,43],[-33,2.6,55],[-10,9,64],[14,20,66],[38,29,60],[58,27,48],[74,12,32],[80,5,18],...Array.from({length:9},(_,i)=>{const a=i/8*Math.PI*2;return[LOOP.x-2.5+5*i/8,LOOP.y-LOOP.r*Math.cos(a),LOOP.z-LOOP.r*Math.sin(a)]}),[86,6,-9],[85.5,11,-15]]].map(p=>new T.CatmullRomCurve3(p.map(q=>V(...q)),false,'centripetal'));
 const spots=RAIL.flatMap(c=>c.getSpacedPoints(90)),nearTrack=(x,z,d)=>spots.some(p=>Math.abs(p.x-x)<d&&Math.hypot(p.x-x,p.z-z)<d);
 // up for the rider: to the sky, and to the middle of the loop inside it
 const upAt=(p,d,o)=>{const q=Math.hypot(p.y-LOOP.y,p.z-LOOP.z),k=Math.abs(p.x-LOOP.x)<4?sst(12.5,10,q):0;o.set(0,1,0).multiplyScalar(1-k);if(k)o.add(D.set(0,(LOOP.y-p.y)/q*k,(LOOP.z-p.z)/q*k));return o.addScaledVector(d,-o.dot(d)).normalize()};
 const POST='#4a5aa4';function track(){const k=digKit(T,P.paint,tubeG),G=[],up=V(0,1,0),sd=V(0,0,0),d=V(0,0,0),p=V(0,0,0),X=(a,b)=>[p.x+sd.x*a+up.x*b,p.y+sd.y*a+up.y*b,p.z+sd.z*a+up.z*b];
  RAIL.forEach((cu,c)=>{const len=cu.getLength(),n=Math.round(len/1.35),A=[[],[],[]],gap=u=>u>.52&&u<.565,runs=[[],[],[]],flush=()=>{for(const[j,r]of[[0,.13],[1,.13],[2,.24]]){if(A[j].length>2)G.push(P.paint(tubeG(A[j],r,A[j].length*2,5),j==2?'#5a3fc0':'#ff8f7a'));A[j]=[]}};let last=-9;
   for(let i=0;i<=n;i++){const u=i/n;cu.getPointAt(u,p);cu.getTangentAt(u,d);upAt(p,d,up);sd.crossVectors(d,up).normalize();const no=gap(u);if(no)flush();else{A[0].push(X(.75,.3));A[1].push(X(-.75,.3));A[2].push(X(0,-.35));const lost=gap(u+2/n)||gap(u-2/n);G.push(k.bar(X(.95,.18),X(-.95,.18),.09,lost?'#ff5a3a':'#8f9cff',5));if(i%2)G.push(k.bar(X(0,-.35),X(.7,.18),.05,'#8f9cff',4),k.bar(X(0,-.35),X(-.7,.18),.05,'#8f9cff',4))}
    // supports, where they stand in nobody's way. In the gaps they are already there
    const h=FLAND(p.x,p.z);if(i-last>11&&p.y-h>1.6&&up.y>.75&&free(p.x,p.z,.4)&&Math.hypot(p.x,p.z)<97){last=i;const t=p.y-.5,w=Math.min(2.6,.5+(t-h)*.07);if(t-h<7)G.push(k.bar([p.x,h-.4,p.z],[p.x,t,p.z],.2,POST));else{for(const e of[-1,1])G.push(k.bar([p.x+sd.x*w*e*1.3,h-.5,p.z+sd.z*w*e*1.3],[p.x+sd.x*.3*e,t,p.z+sd.z*.3*e],.19,POST));for(let q=1;q*8<t-h-2;q++){const m=y=>w*1.3-(w*1.3-.3)*y/(t-h),a=q*8;G.push(k.bar([p.x+sd.x*m(a),h+a,p.z+sd.z*m(a)],[p.x-sd.x*m(a),h+a,p.z-sd.z*m(a)],.08,POST,4))}}for(const e of t-h<7?[0]:[-1,1])solids.push([F.x+p.x+sd.x*w*e*1.3,F.z+p.z+sd.z*w*e*1.3,.35])}}
   flush()});
  add(P.merge(G),vc(.5,{side:T.DoubleSide}),land);
  // three cars that try the first hill, and roll back every time
  const cu=RAIL[0],cars=[0,1,2].map(i=>{const m=new T.Group;land.add(m);add(P.merge([k.box(1.5,.5,2,['#46b4ff','#2f6cff','#7a5cff'][i],0,.75,0),k.box(1.55,.12,2.05,'#fff4e4',0,1.03,0),k.box(1.3,.75,.18,['#46b4ff','#2f6cff','#7a5cff'][i],0,1.35,-.85),...[-1,1].flatMap(e=>[-1,1].map(f=>k.bar([e*.62,.45,f*.6],[e*.88,.45,f*.6],.2,k.D,10)))]),vc(.45),m);return m}),len=cu.getLength(),W=V(0,0,0),O=V(0,0,0);
  anim.push(t=>{const s=18+62*Math.pow(.5-.5*Math.cos(t*.22),1.5);cars.forEach((m,i)=>{const u=(s-i*2.5)/len;cu.getPointAt(u,m.position);cu.getTangentAt(u,W);upAt(m.position,W,O);m.up.copy(O);m.lookAt(A.copy(m.position).add(W).add(land.position))})})}
 function station(g,k,G,solid){/* a roof and a platform beside the track, still without steps */for(const x of[-5.4,5.4])for(const z of[1.9,4.6])G.push(...k.striped([x,.3,z],[x,5.4,z],.13,7));G.push(k.box(12,.2,3.4,'#c98455',0,1.7,3.2),k.box(12.8,.22,.4,k.Y,0,5.4,1.9),k.box(12.8,.22,.4,k.Y,0,5.4,4.6));for(let i=0;i<9;i++)if(i!=3&&i<7)G.push(k.box(1.3,.12,3.9,i%2?'#46b4ff':'#e8f0ff',-5.6+i*1.4,5.6,3.2));for(const x of[-5.4,-2,2,5.4])G.push(k.box(.3,1.6,.3,'#8a5236',x,.9,3.2));solid(-4.2,3.2,1.7);solid(0,3.2,1.7);solid(4.2,3.2,1.7)}

 // ---- the tallest building ever: twisted, blue glass at the bottom, bare steel further up, and two cranes at work on the top
 function tower(g,k,G,solid){const N=8,FL=4,up=54,clad=30,rad=h=>7.6*(1-.42*Math.pow(h/(up*FL),1.25)),twist=h=>h*.011,pt=(j,h,r=rad(h))=>{const a=(j+.5)/N*TAU+twist(h);return[Math.sin(a)*r,h,Math.cos(a)*r]},glass=[],col=[];
  const pane=(q,c)=>{const e=new T.BufferGeometry;e.setAttribute('position',new T.Float32BufferAttribute(q.flat(),3));e.setIndex([0,1,2,0,2,3]);e.computeVertexNormals();return P.paint(e,c)};solid(0,0,8.2);
  for(let f=0;f<up;f++){const h=.4+f*FL,done=f<clad,bare=f>44;
   if(!(bare&&f%2)){const e=new T.CylinderGeometry(rad(h)*1.03,rad(h)*1.03,.3,N);e.rotateY(twist(h)+Math.PI/N*0);e.translate(0,h,0);if(!bare||f%4==0)G.push(P.paint(e,done?'#dfe8ff':'#c98f86'))}
   for(let j=0;j<N;j++){const a=pt(j,h),b=pt(j+1,h),c=pt(j+1,h+FL),d=pt(j,h+FL);const off=(j*7+f*5)%23;
    if(f<48||j%2)G.push(k.bar(a,d,done?.13:.17,done?'#b9c8ff':j%2?k.Y:'#e4553a',4));if(!done&&f<48)G.push(k.bar(d,c,.12,'#e4553a',4));if(!done&&f<46&&(j+f)%2)G.push(k.bar(a,c,.07,k.Y,4));
    if(f<clad-6?off!=0:f<clad+3&&(off%3==0||f<clad-2&&off%3==1))glass.push(pane([a,b,c,d],['#2f7bff','#1f5de0','#46a4ff','#2a6cf0'][(j+f*3)%4]))}}
  // the core with the lift shaft goes up first
  for(let f=0;f<14;f++){const h=.4+f*17;G.push(k.box(4.2-f*.12,17,4.2-f*.12,f%2?'#8a94c8':'#7a84b8',0,h+8.5,0,f*.05))}
  add(P.merge(glass),new T.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.35,envMapIntensity:1.7,emissive:C('#1a4fd0'),emissiveIntensity:.35,side:T.DoubleSide,flatShading:true}),g);
  // lamps in some of the windows, on every floor that people work on
  {const e=[];for(let f=1;f<up-2;f++)for(let j=0;j<N;j++)if((j*5+f*11)%7==0){const p=pt(j+.5,.4+f*FL+3.2,rad(f*FL)*.86),b=new T.SphereGeometry(.26,6,5);b.translate(...p);e.push(b)}add(P.merge(e),lit('#ffe0a0',1.7),g,0,0,0,0)}
  // scaffolding round the foot, and a hoist that goes all the way
  for(let f=0;f<5;f++)for(let j=0;j<12;j++){const a=j/12*TAU,b=(j+1)/12*TAU,h=.3+f*3.2,p=[Math.sin(a)*9,h,Math.cos(a)*9],q=[Math.sin(b)*9,h,Math.cos(b)*9];if(j==0&&f<2||j==11&&f<2)continue;G.push(k.bar(p,[p[0],h+3.2,p[2]],.08,k.Y,5));if(f)G.push(k.bar(p,q,.06,k.Y,4),k.box(4.3,.1,1,j%2?'#c98455':'#d9986a',(p[0]+q[0])/2*.96,h,(p[2]+q[2])/2*.96,(a+b)/2))}
  for(const x of[-.7,.7])G.push(k.bar([x,.3,9.6],[x*.8,176,7.4],.09,k.Y,4));for(let i=0;i<44;i++){const h=2+i*4;G.push(k.bar([-.7,h,9.6-h*.0125],[.7,h+(i%2?4:0),9.6-(h+4)*.0125],.05,k.Y,4))}
  const lift=add(P.merge([k.box(1.7,2.2,1.5,'#ff8f7a',0,1.1,0),k.box(1.75,.8,1.55,'#fff4e4',0,1.5,0)]),vc(.5),g);anim.push(t=>{const h=4+164*(.5-.5*Math.cos(t*.045));lift.position.set(0,h,10.6-h*.0125)});
  // cranes
  const crane=(y,x,l,sp)=>{const q=new T.Group;q.position.set(x,y,0);g.add(q);const L=[];for(const a of[-.8,.8])for(const b of[-.8,.8])L.push(k.bar([a,-22,b],[a,0,b],.13,k.Y,4));for(let i=0;i<9;i++)L.push(k.bar([-.8,-22+i*2.4,.8],[.8,-19.6+i*2.4,.8],.07,k.Y,4),k.bar([.8,-22+i*2.4,-.8],[-.8,-19.6+i*2.4,-.8],.07,k.Y,4));add(P.merge(L),vc(.5),q);
   const j=new T.Group;q.add(j);const B=[k.box(2.4,2.2,2.4,'#e4553a',0,.8,0),k.box(3.2,2.4,2.2,k.D,-l*.32,1.4,0),k.bar([0,1.8,0],[0,6.5,0],.16,k.Y,4),k.bar([0,6.5,0],[l*.8,2.6,0],.05,'#fff4e4',4),k.bar([0,6.5,0],[-l*.32,2.4,0],.05,'#fff4e4',4)];for(const z of[-.6,.6])B.push(k.bar([-l*.36,1.6,z],[l,1.6,z],.12,k.Y,4));B.push(k.bar([0,2.8,0],[l,2.4,0],.1,k.Y,4));for(let i=0;i<l/2;i++)B.push(k.bar([i*2,1.6,i%2?.6:-.6],[i*2+2,1.6,i%2?-.6:.6],.06,k.Y,4),k.bar([i*2,1.6,.6],[i*2+1,2.7,0],.05,k.Y,4),k.bar([i*2+1,2.7,0],[i*2+2,1.6,-.6],.05,k.Y,4));B.push(k.bar([l*.82,1.6,0],[l*.82,-9,0],.05,'#fff4e4',4),k.box(3,1,1.2,'#46b4ff',l*.82,-9.6,0));add(P.merge(B),vc(.5),j);const r=glow('#ff5a3a',9,j,0,7.4,0,.9);r.material.fog=false;anim.push(t=>{j.rotation.y=t*sp+y;r.material.opacity=.25+.7*Math.max(0,Math.sin(t*2.2+y))})};
  crane(236,2.4,26,.07);crane(214,-3.4,18,-.1);
  // small clouds that it goes through
  {const e=new T.SphereGeometry(1,14,10),L=[];const o=new T.InstancedMesh(e,new T.MeshStandardMaterial({color:C('#c8d8ff'),transparent:true,opacity:.6,roughness:1,emissive:C('#4a6cd0'),emissiveIntensity:.4,depthWrite:false}),34);o.frustumCulled=false;for(let i=0;i<34;i++){const c=i%6,a=c/6*TAU+R()*.5;L.push({a,r:15+c*2.2+R()*4,y:[118,132,96,150,124,108][c]+R()*3,s:2.4+R()*3.6})}g.add(o);anim.push(t=>{L.forEach((b,i)=>o.setMatrixAt(i,M.compose(D.set(Math.cos(b.a+t*.012)*b.r,b.y,Math.sin(b.a+t*.012)*b.r),Q.identity(),A.set(b.s*1.7,b.s*.62,b.s*1.2))));o.instanceMatrix.needsUpdate=true})}}

 // ---- the shaft: rock, crystals, lava, and the core in the middle
 function shaftParts(){const n=72,rows=[],p=[],ix=[];for(let y=-F.H-10;y<=F.H;y+=y<-F.H?10:1.6)rows.push(Math.min(y,F.H));if(rows[rows.length-1]<F.H)rows.push(F.H);rows.forEach((y,i)=>{for(let j=0;j<=n;j++){const a=j%n/n*TAU,c=Math.cos(a),s=Math.sin(a),e=sst(F.H,F.H-6,Math.abs(y)),r=wide(y)*(1+e*.34*(fb(c*2.2+9,s*2.2+y*.13+(y>0?50:0))-.32));p.push(c*r,y,s*r);if(i&&j){const u=i*(n+1)+j;ix.push(u,u-1,u-n-2,u,u-n-2,u-n-1)}}});const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  const FOG='float fg=1.-exp(-pow(length(cameraPosition-w)*fd,1.4));c=mix(c,fc,fg);';
  add(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:U,fc:fogU.c,fd:fogU.d,H:{value:F.H},b:{value:B}},vertexShader:'varying vec3 p,w,n;void main(){p=position;n=normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:NOISE+`varying vec3 p,w,n;uniform float t,fd,H;uniform vec3 fc;
   vec2 cell(vec2 q){vec2 i=floor(q),f=fract(q);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(hs(i+g),hs(i+g+17.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
   void main(){float y=abs(p.y),an=atan(p.z,p.x),far=step(0.,p.y);vec2 q=vec2(abs(an)*3.5,p.y*.5);float k=fb(q*1.3),l=.45+.55*abs(normalize(n).y*.6+.4*k)+.25*k;
    float s=.5+.5*sin(p.y*.55+fb(q*.6)*7.);vec3 soil=mix(mix(vec3(.20,.06,.15),vec3(.56,.20,.20),s),mix(vec3(.07,.12,.34),vec3(.26,.36,.72),s),far)*(.4+k)*l*1.3;soil=mix(soil,mix(vec3(.75,.45,.28),vec3(.35,.75,1.),far),smoothstep(.74,.8,ns(q*2.3+4.))*.6);
    vec2 v=cell(q*vec2(1.,1.)*.8);vec3 gem=mix(vec3(.10,.05,.30),vec3(.16,.30,.55),k)*(.5+v.x)+mix(vec3(.5,.35,1.),vec3(.3,.95,1.),ns(q*.4+t*.1))*(smoothstep(.12,.0,v.y)*.9+pow(max(0.,1.-v.x*1.4),3.)*.35);
    vec2 u=cell(q*.55+vec2(0.,fb(q*.4+t*.05)));float cr=smoothstep(.22,.0,u.y);vec3 lava=vec3(.10,.025,.03)*(.5+k)+vec3(1.9,.42,.05)*cr*(.75+.35*sin(t*1.3+u.x*9.))+vec3(1.2,.2,.03)*pow(1.-min(1.,u.y),6.)*.5;
    float e=(k-.45)*9.;vec3 c=mix(gem,soil,smoothstep(96.,104.,y+e));c=mix(lava,c,smoothstep(62.,70.,y+e));float hot=smoothstep(62.,20.,y);c+=vec3(1.1,.34,.06)*hot*.35*(.4+k);
    c=mix(c,mix(vec3(1.5,.62,.34),vec3(.42,.72,1.35),far),smoothstep(H-9.,H+2.,y)*.85);${FOG}gl_FragColor=vec4(c,1.);${END}`}),shaft,0,0,0,0);
  // the core
  orb=add(new T.SphereGeometry(17,64,44),new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:U},vertexShader:'varying vec3 p,v,n;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',fragmentShader:NOISE+`varying vec3 p,v,n;uniform float t;float f3(vec3 q){return (fb(q.xy)+fb(q.yz+3.)+fb(q.zx+7.))/3.;}void main(){vec3 q=p*.16;float a=f3(q+vec3(t*.12,-t*.09,t*.07)),b=f3(q*2.2+a*2.4-t*.16);float s=smoothstep(.3,.62,b);vec3 c=mix(vec3(.62,.07,.01),vec3(1.35,.46,.06),s);c=mix(c,vec3(1.9,1.35,.6),smoothstep(.54,.74,b));float f=1.-abs(dot(normalize(v),normalize(n)));c+=vec3(1.1,.4,.1)*pow(f,3.);gl_FragColor=vec4(c,1.);${END}`}),shaft,0,0,0,0);
  const halo=glow('#ff9a3a',84,shaft,0,0,0,.5);halo.material.fog=false;anim.push(s=>{halo.scale.setScalar(84+Math.sin(s*2.1)*4);orb.rotation.y=s*.05});
  // drops of lava that circle the core
  {const o=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),lit('#ff8a2a',1.7),44),L=[];o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let i=0;i<44;i++)L.push({a:R()*TAU,r:22+R()*15,y:(R()-.5)*34,s:.25+R()**2*1.5,w:.14+R()*.3});shaft.add(o);anim.push(s=>{L.forEach((b,i)=>{const a=b.a+s*b.w,q=1+.16*Math.sin(s*3+i);o.setMatrixAt(i,M.compose(D.set(Math.cos(a)*b.r,b.y+Math.sin(s*.7+i)*2,Math.sin(a)*b.r),Q.identity(),A.set(b.s*q,b.s/q,b.s*q)))});o.instanceMatrix.needsUpdate=true})}
  const wall=(y,d=.2)=>{const a=R()*TAU,r=wide(y)-d;return[Math.cos(a)*r,y,Math.sin(a)*r,a]},inward=(a,tilt=0)=>new T.Quaternion().setFromUnitVectors(V(0,1,0),V(-Math.cos(a),tilt,-Math.sin(a)).normalize());
  // crystals that point inwards
  {const e=new T.CylinderGeometry(0,.34,2.6,6,1);e.translate(0,1.1,0);many(e,new T.MeshStandardMaterial({roughness:.12,emissive:C('#5a5cff'),emissiveIntensity:.5,flatShading:true,envMapIntensity:1.3}),170,i=>{const y=(i%2?1:-1)*(70+R()*28),[a,b,c,d]=wall(y,-.4),s=.7+R()**2*2.1;return Object.assign([a,b,c,s],{q:inward(d,(R()-.5)*1.3)})},shaft,['#7dd8ff','#a08cff','#ff9ae0','#8dffd8'])}
  // old shells and bones in the rock
  {const G=[P.paint(tubeG(Array.from({length:30},(_,i)=>{const a=i*.42,r=.12*Math.exp(i*.082);return[Math.cos(a)*r,0,Math.sin(a)*r]}),.2,60,7),'#ffeadb')];many(P.merge(G),vc(.6),16,i=>{const y=(i%2?1:-1)*(104+R()*28),[a,b,c,d]=wall(y,.35);return Object.assign([a,b,c,.6+R()*.8],{q:inward(d)})},shaft)
   const b=P.merge([P.paint(tubeG([[-1,0,0],[0,.12,0],[1,0,0]],.13,8,7),'#ffeadb'),...[-1,1].flatMap(s=>[-1,1].map(f=>{const e=new T.SphereGeometry(.22,9,7);e.translate(s*1.08,0,f*.16);return P.paint(e,'#ffeadb')}))]);many(b,vc(.6),26,i=>{const y=(i%2?1:-1)*(103+R()*30),[a,q,c]=wall(y,.3);return[a,q,c,.5+R()*.8,R()*TAU,R()*TAU,R()*TAU]},shaft)}
  // rings of lamps that the diggers left behind, and dust that shows how fast you fall
  {const ys=[];for(let y=50;y<F.H-6;y+=10)ys.push(y,-y);const e=new T.TorusGeometry(1,.022,8,56);e.rotateX(Math.PI/2);for(const[s,cl]of[[-1,'#ffcf7a'],[1,'#d8fff0']])many(e,lit(cl,1.7),ys.length/2,i=>{const y=ys.filter(q=>q*s>0)[i];return y==null?null:[0,y,0,(Math.abs(y)>66&&Math.abs(y)<100?wide(y)*.82:6.1),0,0,0]},shaft);const d=new T.OctahedronGeometry(.045,0);d.scale(1,7,1);many(d,new T.MeshBasicMaterial({transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}),520,()=>{const y=(R()*2-1)*(F.H-3),a=R()*TAU,r=1.2+R()*5;return[Math.cos(a)*r,y,Math.sin(a)*r,.6+R()]},shaft,['#ffe0b0','#ffffff','#bff4ff'])}
  // the evening sky at the planet's end
  const cap=new T.CircleGeometry(12,40);cap.rotateX(-Math.PI/2);add(cap,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;void main(){vec3 c=mix(vec3(1.7,.62,.34),vec3(.55,.12,.36),smoothstep(-5.,5.,v.y));gl_FragColor=vec4(c,1.);${END}`}),shaft,0,-F.H-10,0,0)}

 // ---- launch pads
 const pads=FLIPADS.map(([x,z])=>({x:F.x+x,z:F.z+z,y:F.y+FLAND(x,z)}));
 function launch(){const G=[],L=[];for(const p of pads){const y=p.y-F.y,e=P.lathe([[1.9,-.6],[1.9,.16],[1.55,.28],[1.4,.2],[0,.16]],36),r=new T.TorusGeometry(1.1,.06,8,40);e.translate(p.x-F.x,y,p.z-F.z);G.push(P.paint(e,'#e4553a'));r.rotateX(Math.PI/2);r.translate(p.x-F.x,y+.28,p.z-F.z);L.push(r);
   const b=add(new T.CylinderGeometry(1.15,1.3,5,30,1,true),beamMat,land,p.x-F.x,y+2.5,p.z-F.z,0);b.renderOrder=2}add(P.merge(G),vc(.4),land);add(P.merge(L),lit('#e6f564',1.7),land,0,0,0,0)}
 const beamMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:U},vertexShader:'varying vec2 v;varying float f;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-q.xyz)));gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec2 v;varying float f;uniform float t;void main(){float s=.5+.5*sin(v.y*30.-t*7.);gl_FragColor=vec4(vec3(.85,1.,.35),(1.-v.y)*(1.-v.y)*(.10+.16*s)*f*f);}'});

 // ---- somebody who works here
 const SAY=['You came through the middle? Most people leave their stomach there.','This is the Flipside. Everything here grows out of the rock, very slowly.','There are three ways down into the caves. They all meet.','Some crystals sing when you walk past. I do not know who taught them.','The pool froze over last night. Go on, it holds.','We are building the tallest building ever. We lost count of the floors.','The rollercoaster is nearly ready. We only miss some of the rails.','Jump back in the hole when you want to go home.'];
 function makeForeman(){const a=makeAlien({skin:2,coat:3,eyes:2,hat:2,top:2,trim:7}),o={a,x:F.x+9.8,z:F.z+9.8,i:0,next:0,bub:null,until:0,n:'Topsy',el:H.tag('tag'),hold:0,hx:F.x+9.8};a.g.position.set(o.x,ground(o.x,F.y+3,o.z),o.z);o.el.innerHTML='Topsy <i>(lives here)</i>';sc.add(a.g);return o}
 function foreman(dt){const o=npc,g=o.a.g,d=Math.hypot(at.x-o.x,at.z-o.z),show=on&&!ride&&!under,down=on&&H.down(o,dt);g.position.y=ground(g.position.x,F.y+3,g.position.z)+(down?0:H.float(o,t,dt));if(!down&&d>12&&(g.position.x!=o.x||g.position.z!=o.z)){/* back to the usual place after a fall */g.position.x=o.x;g.position.z=o.z}if(show&&!down&&d<5.5){const q=Math.atan2(at.x-o.x,at.z-o.z)-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,dt*6);if(t>o.next){H.speak(o,SAY[o.i++%SAY.length],5.5);o.next=t+7.5;if(o.i==1)o.a.play('wave',2.2)}}o.a.tick(dt,0);H.place(o.el,g.position.x,g.position.y+o.a.height+.12,g.position.z,0,show?26:0);if(o.bub)show&&o.until>t?H.place(o.bub,g.position.x,g.position.y+o.a.height+.2,g.position.z,20,26):(o.bub.hidden=true)}

 // ---- in the caves. hold keeps you off the walls, eye keeps the camera inside, below says where you are
 const hold=(x,z,y)=>{if(!on||ride)return[x,z];const a=x-F.x,b=z-F.z,c=CAVERN.at(a,b);if(c.d>.75||c.d<-4||y>F.y+FLAND(a,b)-1.1||!c.open&&c.d>0&&y>F.y+c.top+1)return[x,z];const q=CAVERN.inside(a,b,.75);return[F.x+q[0],F.z+q[1]]};
 const eye=(x,y,z)=>{if(!on||ride)return null;if(!under){/* not inside a big crystal */let k=1;for(const o of solids){if(o[2]<.9||o[2]>3.9)continue;const m=Math.min(o[2]*1.9+.4,Math.hypot(at.x-o[0],at.z-o[1])-.1);for(let i=2;i<=10;i++)if(Math.hypot(lerp(at.x,x,i/10)-o[0],lerp(at.z,z,i/10)-o[1])<m){k=Math.min(k,(i-1)/10);break}}return k<1?[lerp(at.x,x,k),lerp(at.y+1.6,y,k),lerp(at.z,z,k)]:null}
  const ok=(X,Y,Z)=>{const a=X-F.x,b=Z-F.z,l=Y-F.y,c=CAVERN.at(a,b);return c.d>.35&&l>c.y+.35&&(c.open||l<c.top-.35)||l>FLAND(a,b)+.4},X=at.x,Y=at.y+1.45,Z=at.z;let k=0;for(let i=1;i<=16;i++){const u=i/16;if(!ok(lerp(X,x,u),lerp(Y,y,u),lerp(Z,z,u)))break;k=u}k=Math.max(.1,k);return[lerp(X,x,k),lerp(Y,y,k),lerp(Z,z,k)]};
 let drip=2;const below=dt=>{const a=at.x-F.x,b=at.z-F.z,c=on&&!ride?CAVERN.at(a,b):null;under=!!c&&c.d>-.6&&at.y<F.y+FLAND(a,b)-1.2;if(!under||!caves)return;
  const r=c.open?null:CAVES.rooms.find(q=>Math.hypot(a-q.at[0],b-q.at[1])<q.r-1.5);if((r?.id||'')!=roomNow){roomNow=r?.id||'';if(r&&!seen[r.id]){seen[r.id]=1;toast(r.name,'',2600);[196,294,392].forEach((f,i)=>tone(f,1.8,.05,'sine',i*.16))}}
  // drops of water, and the crystals that sing
  if((drip-=dt)<0){drip=1.6+Math.random()*4;const f=900+Math.random()*900;tone(f,.09,.03,'sine');tone(f,.09,.012,'sine',.22)}
  for(const s of caves.singers){const d=Math.hypot(a-s.x,b-s.z)<1.9;if(d&&!s.was){tone(s.f,2.2,.09,'sine');tone(s.f*2,1.6,.035,'sine',.02);tone(s.f*3.01,1,.012,'sine',.02);s.k=1}s.was=d;s.k*=Math.exp(-dt*1.6);s.o.material.emissive.setRGB(.15*s.k,.7*s.k,1.1*s.k)}};

 // ---- getting it ready: first the pieces, then the pictures for the graphics chip. It starts when you come near the hole, a little in every frame
 const veil=document.createElement('div');veil.id='dawn';document.body.append(veil);const flash=c=>{veil.style.background=c;veil.classList.remove('on','wait');void veil.offsetWidth;veil.classList.add('on')};
 const learn=ms=>{if(todo&&!todo.length)return true;if(!steps)steps=[...BUILD];if(steps.length){const end=performance.now()+ms;do steps.shift()();while(steps.length&&performance.now()<end);return false}
  if(!todo){sc.updateMatrixWorld();const S=new Set;todo=[];sc.traverse(o=>{if(o.material&&!S.has(o.material)){S.add(o.material);todo.push(o)}})}
  const G=P.ren,was=G.debug.checkShaderErrors,end=performance.now()+ms;G.debug.checkShaderErrors=false;while(todo.length&&performance.now()<end){const o=todo.pop();if(!G.properties.get(o.material).currentProgram)G.compile({__proto__:sc,traverse(f){f(o)}},P.cam)}G.debug.checkShaderErrors=was;return!todo.length};

 // ---- falling. You swing like a pendulum: the core pulls you in, you are fastest in the middle, and you just make it out at the other end
 const LAST=13,OMEGA=Math.PI/LAST,depth=document.createElement('div');depth.id='depth';depth.className='hud';depth.hidden=true;depth.setAttribute('role','status');document.body.append(depth);
 function fall(dir,vy=0){H.stop();if(!on){on=true;H.swap(true);Net.set({w:L.id})}ride={dir,y:-dir*(F.H-3),v0:Math.max(9,Math.min(16,Math.abs(vy))),ox:clamp(at.x-(dir>0?TUNNEL.x:F.x),-3.5,3.5),oz:clamp(at.z-(dir>0?TUNNEL.z:F.z),-3.5,3.5),vx:0,vz:0,wind:0,ring:0,mid:false,fast:1,hop:null,k:0};at.set(F.x+ride.ox,B+ride.y,F.z+ride.oz);document.body.classList.add('fall');depth.hidden=false;tone(220,1.6,.09,'sine');tone(110,2,.09,'triangle',.1);if(hint++<2)toast(dir>0?'Down the tunnel':'Back through the planet',H.touch?'Steer with the stick. Hold Jump to fall faster':'Steer with W A S D. Hold Shift to fall faster',3000)}
 // the last bit: over the edge and onto the rim
 function pop(){const r=ride,home=r.dir<0,X=home?TUNNEL.x:F.x,Z=home?TUNNEL.z:F.z,top=home?TUNNEL.TOP:RIM,a=home?TUNNEL.tn+.45:Math.atan2(npc?.x-F.x||1,npc?.z-F.z||1)-.32;if(home){on=false;H.swap(false);Net.set({w:''})}depth.hidden=true;document.body.classList.remove('fall');r.hop={X:X+r.ox*.6,Z:Z+r.oz*.6,x:X+Math.sin(a)*7.3,z:Z+Math.cos(a)*7.3,top,a,t:0};flash(home?'#ff9a6a':'#bfe0ff');at.set(r.hop.X,top-2.4,r.hop.Z);H.turn(a,a+Math.PI);[392,523,659,784].forEach((f,i)=>tone(f*(home?.75:1),.9,.08,'sine',i*.09));noise(.9,.16,1400);if(!home)toast(flipT++?'The Flipside':'Welcome to the Flipside',flipT>1?'':'You fell right through the planet',3600);else toast('Back on top','',2200)}
 function step(dt){if(!ride)return false;const r=ride,b=H.body();
  if(r.hop){const h=r.hop,u=Math.min(1,(h.t+=dt)/1.25);at.x=lerp(h.X,h.x,u);at.z=lerp(h.Z,h.z,u);at.y=h.top-2.4*(1-u)+4*5.4*u*(1-u);b.pose('float');b.g.position.copy(at);b.g.rotation.set(0,h.a,0);b.tick(dt,0,true);if(u>=1){ride=null;H.drop(Math.sin(h.a)*2,-3,Math.cos(h.a)*2)}return true}
  if(!learn(12)){veil.style.background='#0b1236';veil.classList.add('wait');return true}if(veil.classList.contains('wait'))flash('#1c0718');
  const fast=keys.shift||keys[' ']?1.75:1;r.fast+=(fast-r.fast)*Math.min(1,dt*3);const v=Math.sqrt(r.v0*r.v0+OMEGA*OMEGA*Math.max(0,F.H*F.H-r.y*r.y))*r.fast,y0=r.y;r.y+=r.dir*v*dt;r.v=v;
  // steering, as you see it on the screen
  let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy[1],q=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy[0];const[ux,uz]=upOf(),rx=uz*r.dir,rz=-ux*r.dir;/* right = direction x up */r.vx+=((ux*f+rx*q)*6-r.vx)*Math.min(1,dt*3);r.vz+=((uz*f+rz*q)*6-r.vz)*Math.min(1,dt*3);r.ox+=r.vx*dt;r.oz+=r.vz*dt;const l=Math.hypot(r.ox,r.oz);if(l>4){r.ox*=4/l;r.oz*=4/l}
  at.set(F.x+r.ox,B+r.y,F.z+r.oz);b.pose('float');pose(b.g,at.x,at.y,at.z,Math.atan2(ux,uz));b.tick(dt,0,true);
  // sounds: wind, a tick at every ring, and the core
  if((r.wind-=dt)<=0){r.wind=.26;noise(.5,.03+v*.0028,300+v*34)}const g=Math.floor(r.y/10);if(g!=r.ring){r.ring=g;if(Math.abs(r.y)>48)tone(330+Math.abs(v)*16,.12,.035,'triangle');else tone(70+Math.random()*12,.9,.12,'sawtooth')}
  if(!r.mid&&r.y*r.dir>0){r.mid=true;toast('The core','Halfway. Here you weigh nothing at all',2400);[262,330,392,523].forEach((f,i)=>tone(f,1.4,.09,'sine',i*.07))}
  const km=Math.round(Math.abs(r.y)/F.H*300)*10,m=km<60?'The core':km.toLocaleString('en')+' km to '+(r.y*r.dir<0?'the core':r.dir>0?'the other side':'the top');const m2=r.y*r.dir<0||km<60?m:Math.max(0,3000-km).toLocaleString('en')+' km to '+(r.dir>0?'the other side':'the top');if(depth.textContent!=m2)depth.textContent=m2;
  if(r.y*r.dir>=F.H-3)pop();return true}
 // which way is up on the screen while you fall: dragging turns the view
 const upOf=()=>{const a=H.yaw();return[-Math.sin(a),-Math.cos(a)]};
 // everybody's feet point to the core. They turn over in the middle
 const turned=y=>Math.PI*(1-sst(-13,13,y-B));
 function pose(g,x,y,z,r){const a=turned(y);g.rotation.set(a,r,0);g.position.set(x-Math.sin(a)*Math.sin(r)*.8,y+.8-Math.cos(a)*.8,z-Math.sin(a)*Math.cos(r)*.8)}
 function view(dt,look){const r=ride,cam=P.cam;if(!r||r.hop){if(cam.up.y!=1)cam.up.set(0,1,0);return false}const[ux,uz]=upOf(),d=clamp(H.dist()*.72,3.2,8),tip=Math.tan(clamp((H.pitch()-.17)*.5,-.6,.6)),bob=H.calm?0:Math.min(1,(r.v||0)/32)*.05,s=t*31;
  cam.up.set(ux,0,uz);cam.position.set(F.x+r.ox*.82+ux*1.15+Math.sin(s)*bob,at.y-r.dir*d,F.z+r.oz*.82+uz*1.15+Math.cos(s*1.3)*bob);look.set(F.x+r.ox*.6-ux*20*tip,at.y+r.dir*20,F.z+r.oz*.6-uz*20*tip);cam.lookAt(look);cam.fov+=((H.calm?62:58+(r.v||0)*.62)-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();return true}

 function enter(quiet){if(on||!L)return;on=true;H.stop();H.swap(true);Net.set({w:L.id});if(!quiet)H.arrive(F.x+7,RIM,F.z+4,0)}
 function leave(quiet){depth.hidden=true;document.body.classList.remove('fall');ride=null;if(!on)return;on=false;H.swap(false);Net.set({w:''});if(!quiet)H.arrive(TUNNEL.x+Math.sin(TUNNEL.tn)*7.3,TUNNEL.TOP,TUNNEL.z+Math.cos(TUNNEL.tn)*7.3,TUNNEL.tn+Math.PI)}
 // is this point inside rock or ground? For snowballs, and to find where you point
 const solid=(x,y,z)=>{const a=x-F.x,b=z-F.z,h=ground(x,F.y+90,z);if(y>=h)return false;if(Math.hypot(a,b)<5)return false;const c=CAVERN.at(a,b);return!(c.d>0&&y>F.y+c.y&&(c.open||y<F.y+c.top))};
 // is somebody down in the caves?
 const deep=(x,y,z)=>{const a=x-F.x,b=z-F.z;return y<F.y+FLAND(a,b)-1.2&&CAVERN.at(a,b).d>-.6};
 // the places on the map: where you stand when you go there, and which way you look
 const stand=id=>{const out=(x,z,X,Z)=>{/* not inside a crystal or a lamp */for(let i=0;i<4;i++)for(const s of solids){const a=F.x+x-s[0],b=F.z+z-s[1],d=Math.hypot(a,b)||.01,m=s[2]+.6;if(d<m){x+=a/d*(m-d);z+=b/d*(m-d)}}under=false;return{x:F.x+x,y:ground(F.x+x,F.y+40,F.z+z)+.1,z:F.z+z,yaw:Math.atan2(x-X,z-Z)}},l=FLIPSIDE.find(q=>q.id==id),r=CAVES.rooms.find(q=>q.id==id);
  if(l){const d=Math.hypot(...l.at),k=(d-(l.r||11)-3)/d;return out(l.at[0]*k,l.at[1]*k,...l.at)}
  if(r){const p=CAVES.paths.flatMap(q=>[q[0],q[q.length-1]]).sort((a,b)=>Math.hypot(a[0]-r.at[0],a[2]-r.at[1])-Math.hypot(b[0]-r.at[0],b[2]-r.at[1]))[0],a=p[0]-r.at[0],b=p[2]-r.at[1],d=Math.hypot(a,b)||1,k=Math.max(d,r.r-3)/d,[x,z]=CAVERN.inside(r.at[0]+a*k,r.at[1]+b*k,1.4);under=true;return{x:F.x+x,y:F.y+CAVERN.at(x,z).y+.1,z:F.z+z,yaw:Math.atan2(a,b)}}
  if(id=='rink'){const d=Math.hypot(...RINK.at),k=(d-RINK.r-3)/d;return out(RINK.at[0]*k,RINK.at[1]*k,...RINK.at)}
  const m=/^mouth\d$/.test(id)&&CAVERN.mouths[id[5]];if(m)return out(m.x-m.dx*2.5,m.z-m.dz*2.5,m.x+m.dx*9,m.z+m.dz*9);
  under=false;return{x:F.x+7.4,y:RIM+.1,z:F.z+4,yaw:Math.atan2(7.4,4)}};
 const jump=(X,Z)=>({text:'Jump into the tunnel',go(){const a=Math.atan2(X-at.x,Z-at.z),d=Math.hypot(X-at.x,Z-at.z);const v=Math.min(25,d*3.1);H.leap(Math.sin(a)*v,7.5,Math.cos(a)*v)}});
 return{enter,leave,front,ground,get solids(){return under?inner:solids},seats,get under(){return under},get caves(){return caves},get rink(){return rink},skate:(...q)=>on&&!ride&&rink?rink.skate(...q):null,stance:(...q)=>on&&!ride&&rink?rink.stance(...q):false,falling:o=>o.y<F.y-3&&Math.hypot(o.x-F.x,o.z-F.z)<5.3,solid,deep,spot:stand,/* no longer falling through the tunnel */calm(){depth.hidden=true;document.body.classList.remove('fall');ride=null},warm:ms=>learn(ms),rail:()=>RAIL.map(c=>c.getSpacedPoints(60).map(p=>[p.x,p.z])),folk:()=>on&&npc?[npc,...(rink&&!under?rink.folk:[])]:[],/* the roof over your head, in the caves */roof(x,z){if(!on||ride||!under)return null;const c=CAVERN.at(x-F.x,z-F.z);return c.d>0&&!c.open?F.y+c.top:null},hold,eye,tops,pads,doors,step,view,pose,get L(){return L},get on(){return on},get riding(){return!!ride},get ride(){return ride},get sc(){return sc||P.sc},get ready(){return!!todo&&!todo.length},get foreman(){return npc},water:(x,z)=>on&&CAVERN.water(x-F.x,z-F.z)?F.y+CAVERN.level:null,squash(){},
  // the friend is here and may be falling: then stand at the edge
  beside(o){if(this.falling(o))return[F.x+7,RIM,F.z+4];if(o.y>F.y-3)return null;/* in the caves: a step to the side, not into the rock */const[x,z]=CAVERN.inside(o.x-F.x+1.2,o.z-F.z+.6,.9);under=true;return[F.x+x,o.y+.3,F.z+z]},
  near(){if(!L||ride)return null;if(on)return Math.hypot(at.x-F.x,at.z-F.z)<9.6&&at.y>RIM-1?jump(F.x,F.z):null;return Math.hypot(at.x-TUNNEL.x,at.z-TUNNEL.z)<9.6&&at.y>TUNNEL.TOP-1&&at.y<TUNNEL.TOP+6?jump(TUNNEL.x,TUNNEL.z):null},
  tick(now,dt,vy){t=now;if(!L)return;if(!ride){
    if(on){const d=Math.hypot(at.x-F.x,at.z-F.z);if(d>F.R+60||at.y<F.y-200||at.y>F.y+200){leave(1);return}/* somebody was sent to a place on the planet */if(d<5.2&&at.y<RIM-3)fall(-1,vy);else if(d>F.R&&!under){at.x=F.x+(at.x-F.x)*F.R/d;at.z=F.z+(at.z-F.z)*F.R/d}}
    else{const d=Math.hypot(at.x-TUNNEL.x,at.z-TUNNEL.z);if(d<5.2&&at.y<TUNNEL.TOP-3&&at.y>-60&&!H.away())fall(1,vy);else if(d<44)learn(5)}}
   below(dt);if(npc)foreman(dt);if(rink)rink.tick(t,dt,on&&!ride&&!under);if(doors.length&&!signs.length)for(const d of doors){const e=H.tag('sign'),b=document.createElement('b'),s=document.createElement('span');b.textContent=d.L.name;e.append(b,s);signs.push({d,e,s})}
   for(const s of signs){const d=Math.hypot(at.x-s.d.x,at.z-s.d.z),m=d<16?s.d.L.line:Math.round(d)+' m';H.place(s.e,s.d.L.page?F.x+s.d.L.at[0]:s.d.x,F.y+s.d.h,s.d.L.page?F.z+s.d.L.at[1]:s.d.z,0,on&&!ride&&!under?90:0);if(s.s.textContent!=m)s.s.textContent=m}},
  render(s,dt){P.puffTick(dt,sc||P.sc);if(!learn(12)){if(!ride){veil.style.background='#0b1236';veil.classList.add('wait')}return}if(!ride&&veil.classList.contains('wait'))flash('#1c0718');
   const me=H.body().g;if(me.parent!==sc)sc.add(me);U.value=s;const cam=P.cam,y=cam.position.y-B,falling=ride&&!ride.hop,deep=y<F.H-6;for(const f of anim)f(s);sky.position.copy(cam.position);{const c=!falling&&under?sst(-3,-12,at.y-F.y):0;dark+=(c-dark)*Math.min(1,dt*3.5)}land.visible=falling?!deep||y>40:!(under&&at.y<F.y-13.4&&cam.position.y<F.y-9);pit.visible=!falling&&(under||CAVERN.mouths.some(m=>Math.hypot(cam.position.x-F.x-m.x,cam.position.z-F.z-m.z)<75));for(const o of pit.children)if(o.material!==caves.rock)o.visible=under||Math.hypot(at.x-F.x,at.z-F.z)>0&&CAVERN.mouths.some(m=>Math.hypot(at.x-F.x-m.x-m.dx*m.len,at.z-F.z-m.z-m.dz*m.len)<24);sc.fog.color.copy(C('#5a88dc')).lerp(C('#0a2350'),dark);sc.fog.density=lerp(.0037,.017,dark);shaft.visible=falling||Math.hypot(cam.position.x-F.x,cam.position.z-F.z)<30;sky.visible=falling?!deep||y>0:land.visible||cam.position.y>F.y-14;
   // the air has the colour of the layer you are in
   const h=1-sst(18,74,Math.abs(y));fogU.c.value.copy(C(y<0?'#3a1030':'#1c3f8c')).lerp(C('#ff6a1e'),h*.8).lerp(C('#8fbcff'),sst(F.H-45,F.H,y)*.7);fogU.d.value=lerp(.0125,.009,h);
   lamp.position.copy(at);lamp.position.y+=ride?-ride.dir*2.5:3;lamp.color.copy(C('#ffd9b0')).lerp(C('#ff7a2a'),h);if(!falling)lamp.color.copy(C('#9fc4ff'));lamp.intensity=falling?1.5+h*2:1.5*dark;sun.intensity=falling&&deep?.35:lerp(1.9,.03,dark);hemi.intensity=lerp(.75,.62,dark);
   {const k=84/2048*4;A.set(Math.round(at.x/k)*k,at.y,Math.round(at.z/k)*k);sun.target.position.copy(A);sun.position.copy(A).addScaledVector(D.set(SUN.x,.62,SUN.z).normalize(),110)}
   P.ren.shadowMap.needsUpdate=dark<.9;P.ren.render(sc,cam)}}}
