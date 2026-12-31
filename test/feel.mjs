// How walking, jumping and the camera feel, counted picture by picture, so a slow computer gives the same answers: node test/feel.mjs
import{open,join,errs,sleep,run}from'./lib.mjs';const ok=(n,v,x='')=>console.log(v?'pass':'FAIL',n,x);
run(async()=>{const p=await open('',{w:700,h:450});await join(p,'Mover',1);await sleep(2500);
const r=await p.ev(`(()=>{const H=__hub,K=H.keys,P=H.P;goalx.click();document.activeElement.blur();window.requestAnimationFrame=()=>0;let n=performance.now()+50;const draw=P.render;P.render=()=>{};
const go=(s,fps,f)=>{const c=Math.round(s*fps);for(let i=0;i<c;i++){n+=1000/fps;H.frame(n);f?.(i/fps+1/fps)}},clr=()=>{for(const k in K)delete K[k]},reset=(x=0,z=-24)=>{clr();go(.3,60);H.at.set(x,P.ground(x,3,z),z);H.set({yaw:0,pitch:.2,dist:7});go(1.5,60)};
const pos=()=>({x:H.at.x,z:H.at.z,y:H.at.y}),d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),w=a=>Math.atan2(Math.sin(a),Math.cos(a)),out={};
const down=k=>dispatchEvent(new KeyboardEvent('keydown',{key:k})),up=k=>dispatchEvent(new KeyboardEvent('keyup',{key:k}));
const drag=x=>{const e=(t,X)=>document.getElementById('gl').dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:X,clientY:200,buttons:1,bubbles:true}));const g=document.getElementById('gl');g.setPointerCapture=()=>{};e('pointerdown',200);e('pointermove',200+x);e('pointerup',200+x)};
out.speed={};for(const fps of[60,30,15,8]){reset();K.w=1;go(1,60);const a=pos();go(1,fps);out.speed[fps]=d(a,pos())}
// jumps
reset();{const y=H.at.y;down(' ');up(' ');let t=0;go(.6,60,()=>t=Math.max(t,H.at.y-y));out.quick=t}
reset();{H.at.y+=1;go(3/60,60);const y=H.at.y,air=H.pose.air;down(' ');up(' ');go(4/60,60);out.late=[air,H.at.y>y]}
reset();{H.at.y+=4;go(.3,60);const y=H.at.y;down(' ');up(' ');go(4/60,60);out.tooLate=H.at.y>y}
reset();{down(' ');up(' ');go(.1,60);down(' ');up(' ');const y=H.at.y;let t=0;go(1.5,60,()=>t=Math.max(t,H.at.y-H.P.ground(H.at.x,3,H.at.z)));out.twice=t}
// the view swings round
const walk=(k,s)=>{reset(...k=='s'?[-90,-65]:[0,-24]);K[k]=1;const y=H.pose.yaw;go(.5,60);const a=pos(),early=Math.abs(w(H.pose.yaw-y));go(.5,60);const b=pos();go(s,60);const c=pos();go(.5,60);const e=pos();const h1=Math.atan2(b.x-a.x,b.z-a.z),h2=Math.atan2(e.x-c.x,e.z-c.z);return{early,bend:w(h2-h1),behind:w(h2+Math.PI-H.pose.yaw)}};
out.right=walk('d',2.5);out.back=walk('s',4);out.fwd=walk('w',2);
reset();{K.d=1;go(.3,60);drag(80);const y=H.pose.yaw;go(3,60);out.looked=w(H.pose.yaw-y);clr();go(.4,60);K.d=1;const y2=H.pose.yaw;go(3,60);out.again=w(H.pose.yaw-y2)}
// a phone's stick walks a bend, and pulling it towards you leaves the view alone
const st=document.getElementById('stick');st.setPointerCapture=()=>{};st.hasPointerCapture=()=>true;st.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100});const S=(t,x,y)=>st.dispatchEvent(new PointerEvent(t,{pointerId:9,clientX:x,clientY:y}));
reset();{S('pointerdown',85,50);const y=H.pose.yaw;go(2.5,60);out.stick=w(H.pose.yaw-y);S('pointerup',0,0)}
reset();{S('pointerdown',50,85);const y=H.pose.yaw;go(2.5,60);out.stickBack=w(H.pose.yaw-y);S('pointerup',0,0)}
// a steep slope: find some on the hills, walk at them at an angle
{let met=0,slid=0,high=0;for(let i=0;i<90&&met<12;i++){const a=i/90*6.283;for(let R=60;R<140;R+=1){const x=Math.sin(a)*R,z=Math.cos(a)*R,q=1,g=P.ground(x,99,z),g2=P.ground(x+Math.sin(a)*q,99,z+Math.cos(a)*q);if(g2-g>2.2&&!P.solids.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+3)){met++;clr();H.at.set(x,g,z);H.set({yaw:a+Math.PI+.9});go(.1,60);K.w=1;const s=pos();go(1,60);if(d(s,pos())>.8)slid++;break}}}out.slope=[met,slid]}
// see-through
reset();out.see=[...SEE.at.value.toArray(),...SEE.up.value.toArray()];P.render=draw;return out})()`);
ok('you walk as fast at 8 pictures a second as at 60',Object.values(r.speed).every(v=>Math.abs(v-5.2)<.25),JSON.stringify(r.speed));
ok('a press between two pictures is a jump',r.quick>1.4,r.quick.toFixed(2)+' m');ok('a press just over an edge is a jump',r.late[0]&&r.late[1]);ok('but not long after it',!r.tooLate);ok('and there is no second jump in the air',r.twice<2.2,r.twice.toFixed(2));
ok('walking right, the view comes round behind you',r.right.early<.02&&Math.abs(r.right.behind)<.15&&Math.abs(r.right.bend)<.1,JSON.stringify(r.right));ok('walking towards the camera too',r.back.early<.02&&Math.abs(r.back.behind)<.15&&Math.abs(r.back.bend)<.15,JSON.stringify(r.back));ok('walking ahead, it stays',Math.abs(r.fwd.behind)<.02);
ok('it waits while you look around',Math.abs(r.looked)<.02&&Math.abs(r.again)>1,r.looked.toFixed(2)+' '+r.again.toFixed(2));ok('the stick walks a bend',Math.abs(r.stick)>.8,r.stick.toFixed(2));ok('and pulled back it leaves the view alone',Math.abs(r.stickBack)<.05,r.stickBack.toFixed(2));
ok('you slide along a steep slope',r.slope[0]&&r.slope[1]>=r.slope[0]*.7,r.slope);ok('the see-through spot is on you',r.see[2]>20&&r.see[3]>4,r.see.map(v=>+v.toFixed(1)));ok('you yourself never turn see-through',await p.ev("(()=>{let n=0,c=0;__hub.body.g.traverse(o=>{if(o.isMesh){n++;if(o.material.userData.see)c++}});return n>0&&!c})()"));
const E=errs(p);ok('no errors on the page',!E.length,E.slice(0,3));return p},58000);
