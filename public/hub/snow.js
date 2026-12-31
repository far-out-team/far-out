// Snowballs on the Flipside. Throw one with a click, with Q or with the button: somebody who gets hit falls over and lies there for a moment, seeing stars.
// A ball is only sent once, when it is thrown (s in shared/net.js), and flies the same way on every screen. Whether it hits somebody is decided on their own screen,
// so stepping aside works. They then say who got them (k).
const SNOW={OUT:3.2,SAFE:2.2,WAIT:.5,SPEED:27,FALL:14,FAR:46};// seconds on the ground, seconds nobody can hit you after that, seconds between two throws, metres a second, how fast a ball drops, and how far you can aim

/* H: {P, at, touch, Net, others, muted, tone, noise, toast, flip, cam, vel(), world(), body(), name(id), button(s), zero(): no gravity, can(): you may throw and be hit, folk(): who lives here, speak(o,text,s), face(angle), push(vx,vy,vz): you are thrown off your feet, said(who, what), upset(): your friends' positions} */
function makeSnow(H){const{P,at,Net,tone,noise,toast,flip,others,muted}=H,T=THREE,N=48,MAX=48,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),D=V(),A=V(),M=new T.Matrix4,Q=new T.Quaternion,balls=[],seen=new Map,kos=new Map;let mesh=null,wait=0,out=0,safe=0,mine=[],score=0,t=0,told=0,beat=0;
 const make=()=>{mesh=new T.InstancedMesh(new T.IcosahedronGeometry(.17,2),new T.MeshStandardMaterial({color:'#ffffff',roughness:.7,emissive:'#7fa8e8',emissiveIntensity:.35}),N);mesh.frustumCulled=false;mesh.castShadow=true;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)};
 const near=(x,z,r=40)=>Math.max(0,1-Math.hypot(x-at.x,z-at.z)/r);
 const add=(b,by)=>{if(balls.length>=MAX)balls.shift();balls.push({by,p:V(b[1],b[2],b[3]),v:V(b[4],b[5],b[6]),g:b[7]?1.5:SNOW.FALL,t:0,trail:0})};
 const splat=(b,big)=>{const k=near(b.p.x,b.p.z);P.puff(b.p.x,b.p.y,b.p.z,'#eaf4ff',big?16:7,big?1.3:.7);if(k>.05){noise(.16,(big?.22:.1)*k,1500);if(big)tone(150,.16,.14*k,'triangle')}};

 // ---- throwing. Everybody you could hit, with how fast they move, so that the ball goes to where they will be
 const targets=()=>{const L=[];for(const[id,o]of others)if(o.a&&o.a.g.visible&&o.up===flip.L?.id&&o.pose!=10)L.push({x:o.x,y:o.y,z:o.z,vx:o.vx||0,vz:o.vz||0});for(const o of H.folk())if(o.a.g.visible&&!(o.ko>0)){const p=o.a.g.position;L.push({x:p.x,y:p.y,z:p.z,vx:o.vx||0,vz:o.vz||0})}return L};
 const ray=new T.Raycaster,ndc=new T.Vector2;
 // sx, sy: where on the screen, from -1 to 1. Left out, it goes where you look
 function aim(sx,sy){const key=sx==null,cam=H.cam;ndc.set(key?0:sx,key?.06:sy);ray.setFromCamera(ndc,cam);const o=ray.ray.origin,d=ray.ray.direction;let best=null,q=1e9;
  for(const p of targets()){const l=Math.hypot(p.x-at.x,p.z-at.z);if(l>SNOW.FAR||l<.4)continue;let e;
   if(key){/* roughly in front of you is enough */const a=Math.atan2(p.x-at.x,p.z-at.z)-Math.atan2(d.x,d.z);e=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(e>.3)continue;e+=l*.004}
   else{D.set(p.x,p.y+1,p.z).sub(o);const s=D.dot(d);if(s<0)continue;e=Math.sqrt(Math.max(0,D.lengthSq()-s*s))/Math.max(1,s);if(e>Math.max(.05,1.15/s))continue}
   if(e<q){q=e;best=p}}
  if(best){const l=Math.hypot(best.x-at.x,best.z-at.z)/SNOW.SPEED;return V(best.x+best.vx*l,best.y+1.05,best.z+best.vz*l)}
  const from=Math.hypot(at.x-o.x,at.y+1-o.y,at.z-o.z);for(let s=from+1;s<from+SNOW.FAR;s+=.5){A.copy(o).addScaledVector(d,s);if(flip.solid(A.x,A.y,A.z))return A.clone()}
  return V().copy(o).addScaledVector(d,from+SNOW.FAR*.7)}
 function toss(sx,sy){if(!H.can()||out>0||wait>0)return false;const p=aim(sx,sy);let dx=p.x-at.x,dz=p.z-at.z,l=Math.hypot(dx,dz);if(l<.6){const c=H.cam.getWorldDirection(D);dx=c.x*4;dz=c.z*4;l=Math.hypot(dx,dz)||1}
  wait=SNOW.WAIT;const a=Math.atan2(dx,dz),g=H.zero()?1.5:SNOW.FALL,x=at.x+Math.sin(a)*.55,y=at.y+1.35,z=at.z+Math.cos(a)*.55,far=Math.max(.8,l-.55),T0=far/SNOW.SPEED,vy=clamp((p.y-y)/T0+.5*g*T0,-24,24),
   b=[Math.max(Date.now(),(mine[mine.length-1]?.[0]||0)+1),+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+(Math.sin(a)*SNOW.SPEED).toFixed(2),+vy.toFixed(2),+(Math.cos(a)*SNOW.SPEED).toFixed(2),H.zero()?1:0];
  mine=[...mine.slice(-2),b];Net.set({s:mine});add(b,'');H.face(a);H.body().play('throw',.4);noise(.2,.1,1100);tone(300,.1,.04,'triangle');return true}

 // ---- being hit
 const knock=(b)=>{out=SNOW.OUT;const n=H.name(b.by);H.body().play('',0);H.push(b.v.x*.24,4.6,b.v.z*.24);Net.set({k:[b.by,Date.now()]});toast(n+' knocked you out','You are up again in a moment',2600);[392,294,196].forEach((f,i)=>tone(f,.3,.11,'triangle',i*.1))};
 const folkOut=(o,b)=>{o.ko=SNOW.OUT;o.shove=[b.v.x*.2,b.v.z*.2];if(!b.by){toast('You knocked out '+o.n,'',1800);tone(660,.2,.07,'triangle');tone(990,.3,.06,'sine',.08)}};
 const inside=(b,x,y,z,h,r=.62)=>Math.hypot(b.p.x-x,b.p.z-z)<r&&b.p.y>y-.15&&b.p.y<y+h+.15;
 function fly(b,dt){const n=Math.max(1,Math.ceil(b.v.length()*dt/.3)),e=dt/n;for(let i=0;i<n;i++){b.v.y-=b.g*e;b.p.addScaledVector(b.v,e);
   if(b.by&&H.can()&&inside(b,at.x,at.y,at.z,out>0?.7:H.body().height)){splat(b,1);if(out<=0&&safe<=0)knock(b);return true}
   for(const[id,o]of others)if(id!=b.by&&o.a&&o.a.g.visible&&o.up===flip.L?.id&&inside(b,o.x,o.y,o.z,o.pose==10?.7:o.a.height,.7)){splat(b,1);return true}
   for(const o of H.folk()){const p=o.a.g.position;if(o.a.g.visible&&inside(b,p.x,p.y,p.z,o.ko>0?.7:o.a.height,.75)){splat(b,1);if(!(o.ko>0))folkOut(o,b);return true}}
   if(flip.solid(b.p.x,b.p.y,b.p.z)){splat(b);return true}
   for(const s of flip.solids)if(Math.hypot(b.p.x-s[0],b.p.z-s[1])<s[2]&&(s[2]>6||b.p.y<(s[3]??flip.ground(b.p.x,-99,b.p.z)+Math.max(3,s[2]*2.4)))){splat(b);return true}}
  return(b.t+=dt)>5}

 const say=()=>{const L=H.touch?'':' (Q)',m=out>0?'Knocked out':'Throw a snowball'+L;for(const b of H.buttons){const w=b.dataset.short?(out>0?'Out':'Snow'):m;if(b.textContent!=w)b.textContent=w;/* not on a ride */const v=out>0||H.can()?'':'hidden';if(b.style.visibility!=v)b.style.visibility=v;const no=String(out>0);if(b.getAttribute('aria-disabled')!=no)b.setAttribute('aria-disabled',no)}};say();
 return{throw:toss,balls,get out(){return out>0},get safe(){return safe>0},get score(){return score},
  // what a friend sent
  hear(id,s){if(performance.now()-beat>1500&&beat){/* you were in a game: what flew meanwhile is over */seen.clear();kos.clear();beat=0}const was=seen.get(id),L=s.s||[],last=L.length?L[L.length-1][0]:0;if(was==null)seen.set(id,last);else if(last>was){seen.set(id,last);const o=others.get(id);if(flip.on&&s.w==flip.L.id&&!muted.has(id))for(const b of L)if(b[0]>was){add(b,id);o?.a?.play('throw',.4);const k=near(b[1],b[3]);if(k>.05)noise(.2,.08*k,1100)}}
   const k=kos.get(id),w=s.k?.[1]||0;if(k==null)kos.set(id,w);else if(w>k){kos.set(id,w);if(s.k[0]==Net.self){score++;toast('You knocked out '+s.n,score>1?score+' so far':'',2200);tone(660,.2,.08,'triangle');tone(990,.35,.07,'sine',.08)}H.said(s.k[0]==Net.self?H.name(''):H.name(s.k[0]),'knocked out '+s.n)}},
  forget(id){seen.delete(id);kos.delete(id)},
  // somebody who lives here: lies there for a while, and slides a little. True while they are out
  folk(o,dt){if(!(o.ko>0))return false;const p=o.a.g.position;o.ko-=dt;if(o.shove){const k=Math.min(1,dt*3);p.x+=o.shove[0]*dt;p.z+=o.shove[1]*dt;o.shove[0]-=o.shove[0]*k;o.shove[1]-=o.shove[1]*k}o.a.pose(o.ko>0?'ko':'');if(o.ko<=0){o.ko=0;H.speak(o,['Who threw that?','Good arm.','I was not even playing!','Cold. Very cold.'][Math.random()*4|0],3.5)}return o.ko>0},
  tick(now,dt){t=now;beat=performance.now();wait=Math.max(0,wait-dt);if(out>0){out-=dt;if(out<=0){out=0;safe=SNOW.SAFE}}else safe=Math.max(0,safe-dt);
   if(!flip.on||!flip.ready){balls.length=0;if(mesh)mesh.count=0;if(!flip.on)out=0;say();return}if(!mesh)make();if(mesh.parent!==flip.sc)flip.sc.add(mesh);
   if(told<9&&H.can()&&(told+=dt)>=7){if(document.getElementById('toast').textContent)told=5;else{told=9;toast('You can throw snowballs here',H.touch?'Tap where you want to throw':'Click where you want to throw, or press Q',4600)}}
   for(let i=balls.length-1;i>=0;i--)if(fly(balls[i],dt))balls.splice(i,1);mesh.count=Math.min(N,balls.length);for(let i=0;i<mesh.count;i++)mesh.setMatrixAt(i,M.compose(balls[i].p,Q.identity(),D.setScalar(1)));mesh.instanceMatrix.needsUpdate=true;say()}}}
