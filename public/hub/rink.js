// The ice on the Flipside: a frozen pool you can skate on. Where it is and how wide is in RINK (labs/labs.js).
// ICE answers questions about its shape, measured from the middle of the Flipside. makeRink builds it and does the skating: how you glide, spin, and leave marks.
const ICE=(()=>{const[X,Z]=RINK.at,wide=a=>RINK.r*(1+.05*Math.sin(a*3+1)+.035*Math.sin(a*5)),Y=.14;
 // d: metres to the edge, below 0 is off the ice
 const d=(x,z)=>wide(Math.atan2(z-Z,x-X))-Math.hypot(x-X,z-Z);
 return{X,Z,Y,wide,d,
  land:(x,z,h)=>lerp(0,h,sst(RINK.r+2.6,RINK.r+10,Math.hypot(x-X,z-Z))),
  // the ice, and the low bank of snow around it. null further out
  ground(x,z){const e=d(x,z);return e>0?Y:e>-1.9?Y+.34*Math.sin(clamp(-e/1.9)*Math.PI):null}}})();

/* K: {T, sc, C, P, U, V, F, B (group on the land), add, std, lit, vc, tubeG, solids, doors, NOISE, noise, toast, touch, at, tag, place, speak, down(o,dt): knocked out by a snowball, float(o,t,dt): how high without gravity} */
function makeRink(K){const{T,C,P,U,V,F,B,add,std,lit,vc,tubeG,solids,doors,NOISE,noise,toast,at}=K,{X,Z,Y}=ICE,D=V(0,0,0),A=V(0,0,0),Q=new T.Quaternion,E=new T.Euler,M=new T.Matrix4,edge=(a,k=0)=>[X+Math.cos(a)*(ICE.wide(a)+k),Z+Math.sin(a)*(ICE.wide(a)+k)];
 // ---- the ice: smooth, with cracks deep inside, and the northern lights in it
 {const n=96,p=[X,Y,Z],ix=[];for(let i=0;i<=n;i++){const[x,z]=edge(i/n*TAU,.25);p.push(x,Y,z);if(i)ix.push(0,i+1,i)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=std('#5fb4f0',.2,{metalness:.12,envMapIntensity:.9});m.onBeforeCompile=s=>{s.uniforms.t=U;s.uniforms.mid={value:new T.Vector3(X,RINK.r,Z)};s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;');s.fragmentShader='varying vec3 wP;uniform float t;uniform vec3 mid;\n'+NOISE+`vec2 cel(vec2 q){vec2 i=floor(q),f=fract(q);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(hs(i+g),hs(i+g+17.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 eV=normalize(cameraPosition-vec3(${F.x.toFixed(1)},${F.y.toFixed(1)},${F.z.toFixed(1)})-wP);vec2 q=wP.xz-mid.xz;float r=length(q)/mid.y;/* two layers of cracks: the lower one moves with the eye */vec2 par=eV.xz/max(.25,eV.y);
   vec2 a1=cel(q*.24+fb(q*.5)*.5),a2=cel(q*.4+par*-.22+5.);float k1=smoothstep(.035,.0,a1.y),k2=smoothstep(.07,.0,a2.y),fr=fb(q*.7+2.);diffuseColor.rgb=mix(vec3(.05,.22,.52),vec3(.16,.46,.78),fr)*(.75+.35*r);diffuseColor.rgb+=vec3(.30,.55,.75)*k1*.55+vec3(.10,.35,.65)*k2*.4+vec3(.55,.72,.85)*smoothstep(.86,1.02,r)*.7;`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float f=pow(1.-max(0.,eV.y),3.);float w=fb(vec2(q.x*.16+eV.x*2.+t*.05,q.y*.05+3.));totalEmissiveRadiance+=mix(vec3(.02,.45,.42),vec3(.22,.12,.55),w)*smoothstep(.35,.7,w)*(.10+.7*f)+vec3(.01,.06,.16);`)};const o=add(g,m,B);o.castShadow=false}
 // ---- the bank of snow, and a chain of lamps on poles of ice
 {const n=96,k=8,p=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const a=i/n*TAU,u=j/k,[x,z]=edge(a,-.12+u*2.3),b=.8+.45*fb(Math.cos(a)*7+9,Math.sin(a)*7+u*2);p.push(x,Y-.05+(.38*Math.sin(Math.min(1,u*1.05)*Math.PI))*b-(u>.95?.3:0),z);if(i&&j){const v=i*(k+1)+j;ix.push(v,v-k-2,v-1,v,v-k-1,v-k-2)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();add(g,std('#dcebff',.85,{side:T.DoubleSide}),B);
  const G=[],L=[],N=10,top=i=>{const[x,z]=edge(i/N*TAU+.2,1.2);return[x,3.7,z]};for(let i=0;i<N;i++){const a=top(i),b=top((i+1)%N);G.push(P.paint(tubeG([[a[0],0,a[2]],[a[0],3.8,a[2]]],.09,2,6),i%2?'#ff8f7a':'#f4f8ff'));solids.push([a[0]+F.x,a[2]+F.z,.15]);const at=u=>[lerp(a[0],b[0],u),3.7-1.1*4*u*(1-u)*.8,lerp(a[2],b[2],u)];G.push(P.paint(tubeG([0,.25,.5,.75,1].map(at),.018,10,3),'#35102b'));for(let j=1;j<7;j++){const e=new T.SphereGeometry(.11,8,6),q=at(j/7);e.translate(q[0],q[1]-.12,q[2]);e.tint=(i*6+j)%3;L.push(e)}}
  add(P.merge(G),vc(.6),B);[['#ffd98a',1.6],['#8fe8ff',1.5],['#ff9fd0',1.4]].forEach(([c,k],j)=>add(P.merge(L.filter(e=>e.tint==j)),lit(c,k),B,0,0,0,0));
  // benches of ice, looking at the rink
  const S=[];for(const a of[.95,2.5,4.1,5.6]){const[x,z]=edge(a,3.4),e=new T.BoxGeometry(2.6,.34,.8),q=new T.BoxGeometry(.4,.5,.7),v=new T.BoxGeometry(.4,.5,.7);e.translate(0,.55,0);q.translate(-.9,.2,0);v.translate(.9,.2,0);for(const g of[e,q,v]){g.rotateY(Math.PI/2-a);g.translate(x,0,z);S.push(P.paint(g,g==e?'#a8dcff':'#6fb4f0'))}solids.push([x+F.x,z+F.z,.9])}add(P.merge(S),std('#ffffff',.18,{vertexColors:true,envMapIntensity:.9,emissive:C('#1a5fc0'),emissiveIntensity:.25}),B)}
 doors.push({L:{name:'Ice rink',line:'Push off and glide'},x:F.x+X,z:F.z+Z,h:6.2});

 // ---- marks in the ice: thin lines, the oldest go first
 const MAX=1400,marks=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:C('#e6f6ff'),transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),MAX);marks.frustumCulled=false;marks.count=0;marks.instanceMatrix.setUsage(T.DynamicDrawUsage);marks.renderOrder=1;B.add(marks);let mk=0;
 const mark=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0);if(l<.02||l>2)return;marks.setMatrixAt(mk%MAX,M.compose(D.set((x0+x1)/2,Y+.012,(z0+z1)/2),Q.setFromEuler(E.set(0,Math.atan2(x1-x0,z1-z0),0)),A.set(.028,1,l*1.04)));mk++;marks.count=Math.min(mk,MAX);marks.instanceMatrix.needsUpdate=true};
 // chips of ice that fly up when somebody turns hard or lands
 const chips=new T.InstancedMesh(new T.OctahedronGeometry(.05,0),lit('#dff4ff',1.2),60),C0=Array.from({length:60},()=>({t:0,p:V(0,-9,0),v:V(0,0,0)}));chips.frustumCulled=false;chips.instanceMatrix.setUsage(T.DynamicDrawUsage);B.add(chips);let ck=0;
 const spray=(x,z,vx,vz,n)=>{for(let i=0;i<n;i++){const c=C0[ck++%60];c.t=.5+Math.random()*.3;c.p.set(x,Y+.05,z);c.v.set(vx*.35+(Math.random()-.5)*2,1.2+Math.random()*1.8,vz*.35+(Math.random()-.5)*2)}};

 // ---- everybody who stands on the ice skates: you, your friends, and the two who live here
 const who=new WeakMap,on=(x,y,z)=>ICE.d(x-F.x,z-F.z)>0&&y<F.y+5&&y>F.y-1;
 /* a: the alien, p: where, r: which way it looks, v: how fast, air: in the air. Holds the body and leaves the marks. false when not on the ice */
 function stance(a,p,r,v,air,dt){if(!on(p.x,p.y,p.z)){who.delete(a);return false}let s=who.get(a);const x=p.x-F.x,z=p.z-F.z;if(!s)who.set(a,s={r,x,z,spin:0,lean:0,air:false,was:null});
  let d=r-s.r;d=Math.atan2(Math.sin(d),Math.cos(d));s.r=r;const w=dt>0?clamp(d/dt,-5,5):0;s.lean+=(clamp(-w*Math.min(1,v/7)*.13,-.42,.42)-s.lean)*Math.min(1,dt*6);
  // a jump is a spin, and it comes to its end after the landing
  if(air)s.spin+=dt*13;else if(s.spin){const e=Math.ceil(s.spin/TAU-.02)*TAU;s.spin+=dt*13;if(s.spin>=e)s.spin=0}if(s.air&&!air)spray(x,z,0,0,9);s.air=air;
  if(air||v<.4)s.was=null;else{const c=Math.cos(r)*.13,q=-Math.sin(r)*.13;if(!s.was)s.was=[x,z,c,q];else if(Math.hypot(x-s.was[0],z-s.was[1])>.24){const b=s.was;mark(b[0]+b[2],b[1]+b[3],x+c,z+q);mark(b[0]-b[2],b[1]-b[3],x-c,z-q);if(Math.abs(w)>2.6&&v>5)spray(x,z,x-b[0],z-b[1],2);s.was=[x,z,c,q]}}
  if(a.emote&&v<.6&&!s.spin)return true;a.pose('skate',s.spin,s.lean);return true}
 // your speed on the ice. t: where you push to. You speed up slowly, turn in a curve, and glide on when you let go
 let told=false,hiss=0;function skate(vx,vz,tx,tz,dt,air){if(!on(at.x,at.y,at.z))return null;if(!told){told=true;toast('Ice!',K.touch?'Push off and let yourself glide. Jump to spin':'Push off and let yourself glide. Space makes you spin',3600)}
  let s=Math.hypot(vx,vz);const push=Math.hypot(tx,tz);if(air)return[vx,vz];
  if(push>.3){const T0=push*1.45,a=s>.3?Math.atan2(vx,vz):Math.atan2(tx,tz),b=Math.atan2(tx,tz);let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));const back=Math.abs(d)>2.2;if(back&&s>1.2)s=Math.max(0,s-dt*11);else s+=(T0-s)*Math.min(1,dt*(T0>s?1.15:.5));const n=back&&s>1.2?a:a+clamp(d,-dt*3.1,dt*3.1)*(s<1.2?9:1);vx=Math.sin(n)*s;vz=Math.cos(n)*s;
   if((hiss-=dt*Math.max(.4,s/6))<0){hiss=.34;noise(.22,.02+s*.0032,2600+s*120);if(back||Math.abs(d)>1)noise(.18,.05,4200)}}
  else{const k=Math.exp(-dt*.42);vx*=k;vz*=k;if(s<.35)vx=vz=0}
  return[vx,vz]}

 // ---- two who are always on the ice
 const SAY=[['Push once, then wait. The ice does the rest.','Jump. You will spin. Everybody spins.','I have been going round since breakfast.'],['Lean into the turn!','Your lines are still there. Look behind you.']];
 const folk=[{n:'Axel',look:{skin:0,coat:6,eyes:2,hat:5,top:3,trim:2},say:SAY[0],w:.42,r:.70,k:1},{n:'Loop',look:{skin:5,coat:1,eyes:3,hat:0,top:6,trim:4},say:SAY[1],w:.36,r:.74,k:0}].map((q,i)=>{const a=makeAlien(q.look),el=K.tag('tag');el.innerHTML=q.n+' <i>(lives here)</i>';a.g.rotation.order='YXZ';K.sc.add(a.g);return{...q,a,el,u:i*2.6,x:0,z:0,y:F.y+Y,face:0,i:0,next:0,bub:null,until:0,hop:-9,h:0,g0:0,hx:i*3}});
 // Axel skates an eight, Loop goes round. They jump now and then, and wait for nobody
 const path=(q,u)=>q.k?[Math.sin(u)*RINK.r*q.r,Math.sin(u*2)*RINK.r*.40]:[Math.cos(-u)*RINK.r*(q.r+.05*Math.sin(u*5)),Math.sin(-u)*RINK.r*(q.r+.05*Math.sin(u*5))];
 function tick(t,dt,here){for(const q of folk){q.a.g.visible=here;if(!here){K.place(q.el,0,-99,0,0,0);if(q.bub)q.bub.hidden=true;continue}if(K.down(q,dt)){/* lies on the ice, and slides */const p=q.a.g.position;p.y=F.y+Y;q.x=p.x;q.z=p.z;q.vx=q.vz=0;q.back=1;q.a.tick(dt,0);K.place(q.el,p.x,p.y+1.4,p.z,0,24);if(q.bub)q.bub.hidden=true;continue}const lift=K.float(q,t,dt);q.u+=dt*q.w*(1+.25*Math.sin(t*.4+q.r*9));const[x,z]=path(q,q.u),[x1,z1]=path(q,q.u+.02),k0=q.back=Math.max(0,(q.back||0)-dt*.8),/* back to the usual line after a fall */px=lerp(F.x+X+x,q.x,k0),pz=lerp(F.z+Z+z,q.z,k0),v=dt>0?Math.min(9,Math.hypot(px-q.x,pz-q.z)/dt):0;if(dt>0){q.vx=(px-q.x)/dt;q.vz=(pz-q.z)/dt}q.x=px;q.z=pz;q.face=Math.atan2(x1-x,z1-z);
   if(t-q.hop>7+q.r*6)q.hop=t;const u=(t-q.hop)/.95;q.h=u<1?4*1.5*u*(1-u):0;q.y=F.y+Y+q.h+lift;q.a.g.position.set(px,q.y,pz);q.a.g.rotation.set(0,q.face,0);if(lift<=.15&&!stance(q.a,q,q.face,v,u<1,dt))q.a.pose('');q.a.tick(dt,v,false);
   const d=Math.hypot(at.x-px,at.z-pz);if(d<5&&t>q.next){K.speak(q,q.say[q.i++%q.say.length],4.5);q.next=t+11}K.place(q.el,px,q.y+q.a.height+.12,pz,0,24);if(q.bub)q.until>t?K.place(q.bub,px,q.y+q.a.height+.2,pz,20,26):(q.bub.hidden=true)}
  C0.forEach((c,i)=>{if(c.t>0){c.t-=dt;c.v.y-=9*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<Y)c.t=0}chips.setMatrixAt(i,M.compose(c.p,Q.identity(),A.setScalar(c.t>0?.4+c.t:0)))});chips.instanceMatrix.needsUpdate=true}
 return{stance,skate,tick,folk,get marks(){return mk}}}
