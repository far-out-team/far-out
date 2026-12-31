// Zero gravity: one button turns gravity off on the whole planet for ten seconds, for everybody in the room.
// Friends hear about it through z, the moment somebody pressed the button (shared/net.js). Each screen then counts its own ten seconds.
const ZERO={LAST:10,REST:15,TOP:24};// seconds without gravity, seconds until the button works again, and how high you can drift

/* H: {P, world(): the planet or the Flipside, whichever you are on, at, touch, tone, noise, toast, button, locals, speak(o,text), send(when), playing(), sky(): on the island in space or falling through the tunnel, which have a gravity of their own} */
function makeZero(H){const{P,at,tone,noise,toast,button}=H,T=THREE,N=64;let left=0,rest=0,puffT=0,warned=false,bits=null,fall=0;
 // ---- loose stones that lift off the ground around you
 const m4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,p=new T.Vector3,s=new T.Vector3;
 // made while the planet loads, too small to see, so the first press doesn't make the game stop for a moment
 const make=()=>{const o=new T.InstancedMesh(new T.IcosahedronGeometry(.2,0),new T.MeshStandardMaterial({color:'#ffffff',roughness:.6,flatShading:true,envMapIntensity:.6}),N);o.frustumCulled=false;for(let i=0;i<N;i++)o.setColorAt(i,P.C(['#b0563f','#7a4bd0','#ff8f6b','#7dffe0'][i%4]));m4.makeScale(0,0,0);for(let i=0;i<N;i++)o.setMatrixAt(i,m4);P.sc.add(o);bits={o,unused:true,L:Array.from({length:N},()=>({}))}};make();
 const lift=()=>{bits.unused=false;const E=H.world();if(bits.o.parent!==E.sc)E.sc.add(bits.o);
  for(const b of bits.L){const a=Math.random()*TAU,r=2.5+Math.sqrt(Math.random())*20;b.x=at.x+Math.cos(a)*r;b.z=at.z+Math.sin(a)*r;b.y=b.g=E.ground(b.x,at.y+1,b.z);b.v=0;b.up=.5+Math.random()*1.3;b.k=.45+Math.random()**2*1.6;b.r=Math.random()*TAU;b.w=.4+Math.random()*1.4}bits.o.visible=true;fall=0};
 const stones=dt=>{if(!bits.o.visible)return;const on=left>0;if(!on&&(bits.unused||(fall+=dt)>3)){bits.o.visible=false;return}bits.L.forEach((b,i)=>{if(on)b.v+=(b.up-b.v)*Math.min(1,dt*1.5);else b.v-=17*dt;b.y+=b.v*dt;if(b.y<b.g){b.y=b.g;b.v=0}b.r+=b.w*dt*(b.y>b.g?1:0);p.set(b.x,b.y,b.z);q.setFromEuler(e.set(b.r,b.r*.7,0));s.setScalar(b.k*Math.min(1,on?(ZERO.LAST-left)*2:3-fall));bits.o.setMatrixAt(i,m4.compose(p,q,s))});bits.o.instanceMatrix.needsUpdate=true};
 const start=who=>{left=ZERO.LAST;rest=ZERO.REST;warned=false;if(H.sky())return;lift();[220,330,440,660].forEach((f,i)=>tone(f,1.1,.08,'sine',i*.13));noise(1.1,.08,500);
  toast(who?who+' turned gravity off':'Zero gravity',H.playing()?'It starts for you when your game ends':H.touch?'Hold Jump to fly up, use the stick to drift':'Hold Space to fly up, W A S D to drift',3400);
  for(const o of H.locals()){const g=o.a.g.position;if(Math.hypot(g.x-at.x,g.z-at.z)<25)H.speak(o,'Whoa!')}};
 const stop=()=>{left=0;if(H.sky())return;[660,440,330,196].forEach((f,i)=>tone(f,.4,.09,'triangle',i*.08));toast('Gravity is back','',1800)};
 // the button counts down, first the ten seconds and then the wait
 const label=()=>{const m=left>0?'Zero gravity: '+Math.ceil(left):rest>0?'Gravity off in '+Math.ceil(rest):'Turn gravity off';if(button.textContent!=m)button.textContent=m;const on=String(left>0);if(button.getAttribute('aria-pressed')!=on)button.setAttribute('aria-pressed',on);const no=String(left<=0&&rest>0);if(button.getAttribute('aria-disabled')!=no)button.setAttribute('aria-disabled',no)};
 label();
 return{get active(){return left>0},
  // whether you float yourself. A mini game keeps your feet on the ground, so nobody can spoil your round
  get on(){return left>0&&!H.playing()&&!H.sky()},
  press(){if(left>0)return;if(H.sky()){toast('Not here','Gravity can only be turned off with solid ground under you',1800);return}if(rest>0){toast('Gravity needs a rest',`Try again in ${Math.ceil(rest)} seconds`,1800);return}if(H.playing()){toast('Finish your game first','',1800);return}start('');H.send(Date.now())},
  hear(name){if(left<=0)start(name)},
  // time spent in a lab or in another tab still counts
  away(dt){if(left>0){left-=dt;if(left<=0){rest=Math.max(0,rest+left);left=0;fall=9}}else rest=Math.max(0,rest-dt)},
  // floating: changes the speed upwards. high is how far you are above the ground
  drift(vy,high,up,dt){if(up&&high<ZERO.TOP){vy+=9*dt;if((puffT-=dt)<=0){puffT=.28;noise(.25,.05,900);P.puff(at.x,at.y,at.z,'#d8fff8',3,.6)}}else vy-=vy*.35*dt;vy=Math.max(-6,Math.min(7,vy));if(high>ZERO.TOP&&vy>0)vy-=vy*Math.min(1,dt*4);return vy},
  // how high somebody who lives here floats: o.fl
  local(o,t,dt){const w=left>0?1.5+.5*Math.sin(t*.9+o.hx):0;o.fl=o.fl||0;o.fl=w?o.fl+(w-o.fl)*Math.min(1,dt*.9):Math.max(0,o.fl-dt*6);o.a.pose(o.fl>.15&&left>0?'float':'');return o.fl},
  tick(dt){if(left>0){left-=dt;if(left<=0)stop();else if(left<3&&!warned&&!H.sky()){warned=true;toast('Gravity is coming back','',2200);for(const i of[0,1,2])tone(520,.12,.07,'triangle',i)}}else if(rest>0)rest=Math.max(0,rest-dt);stones(dt);label()}}}
