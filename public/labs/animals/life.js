// The living world: herds, schools, flocks and lone hunters. Each species is one instanced mesh, moved here member by member.
const floorY=(x,z,id)=>{const h=hAt(x,z);if(POND[id]&&pondR(id,x,z)<1.1)return Math.max(h,POND[id][3]-.3);return id=='wetland'?Math.max(h,-.2):id=='city'?Math.max(h,.66):h};
const groupOf=c=>c.n||{pack:[16,9,7,6,4,3][c.a.size],pair:2}[c.a.social]||1;
function makeLife(W,news){
 const herds=new Map(),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),SV=new THREE.Vector3();let hunt=null,next=7,clock=0;
 const RUN={runner:9,legs:7,claws:4,fins:5,flippers:5,wings:7,slither:2,hop:8.5,upright:5,climb:5,glide:4.5,pillar:4.5,six:5,arms:3.5};
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function add(d){let s=0;for(const q of d.id)s=(s*31+q.charCodeAt(0))>>>0;const R=rnd(s),n=groupOf(d),c=creature(d.a,{q:0,sea:BIOMES[d.home].sea,seed:s,len:lengthOf(d),inst:n}),L=2.3*c.scale,sea=!!BIOMES[d.home].sea&&c.an.float,fly=d.fly||(!d.wild&&d.a.limbs=='wings'&&!BIOMES[d.home].sea&&assess(d.a,d.home).s.move>=50?9:0),sp=clamp(Math.sqrt(L/2),.45,1.7);
  const h={d,c,n,L,sea,fly,R,x0:cxOf(d.home),run:(RUN[d.a.limbs]||.5)*sp*(d.a.limbs=='flippers'&&!sea?.15:1),walk:(d.a.limbs=='flippers'&&!sea?.12:sea?1.1:.75)*sp,school:n>=20,mode:'calm',rest:R()*6,ang:R()*6.28,y:0,graze:d.a.diet=='herbivore'&&(d.a.mouth=='grazer')&&!d.a.b?.ossi,span:sea?44:30};
  h.y=sea?clamp(3+R()*14,L*.45,d.home=='deep'?20:26-L*.3):0;const r0=(sea?6:7)+R()*(sea?26:17),a0=R()*6.28;h.x=h.x0+Math.cos(a0)*r0*1.15;h.z=-9+Math.sin(a0)*r0*.75;pick(h);
  const gap=h.school?Math.max(L*1.5,.75):L*(fly?2.1:sea?1.35:1.15)+.35;h.m=Array.from({length:n},(_,i)=>{const a=i*2.4,r=gap*Math.sqrt(i)*(h.school?.62:.95),o={ox:Math.cos(a)*r*1.35+(R()-.5)*gap*.6,oz:Math.sin(a)*r+(R()-.5)*gap*.6,oy:h.school?(R()-.5)*gap*3.2:sea||fly?(R()-.5)*gap*1.1:0,ph:R()*6.28,sz:n>3&&i%6==4&&!h.school?.58:.92+R()*.16,a:h.ang,v:0,head:0,roll:0,lift:0,t:R()*9,down:0};o.x=h.x+o.ox;o.z=h.z+o.oz;o.y=0;return o});
  W.sc.add(c.g);const tag=document.createElement('button');tag.dataset.i=d.id;tag.textContent=n>1?`${d.name}, ${n}`:d.name;if(!d.wild)tag.className='made';document.getElementById('tags').append(tag);h.tag=tag;herds.set(d.id,h);return h}
 function pick(h){const a=h.R()*6.28,r=.25+h.R()*.75;h.tx=h.x0+Math.cos(a)*r*h.span;h.tz=clamp(-10+Math.sin(a)*r*h.span*.72,-44,20)}
 function drop(id){const h=herds.get(id);if(!h)return;W.sc.remove(h.c.g);h.c.dispose();h.tag.remove();herds.delete(id);if(hunt&&(hunt.p==h||hunt.q==h))hunt=null}
 function startHunt(){const L=[...herds.values()],pr=[];for(const p of L)if(p.d.name!='Vulture'&&!p.fly)for(const q of L)if(p!=q&&eats(p.d,q.d)&&q.m.length)pr.push([p,q]);if(!pr.length)return;const[p,q]=pr[Math.random()*pr.length|0],t=q.m.reduce((b,m)=>(m.x-p.x)**2+(m.z-p.z)**2<(b.x-p.x)**2+(b.z-p.z)**2?m:b);hunt={p,q,t,s:'stalk',k:0,win:Math.random()<.42,filter:p.d.a.mouth=='filter'};news(`${p.d.name}${p.n>2?' pack':''} ${hunt.filter?'heads for a swarm of':'is stalking'} ${q.d.name.toLowerCase()}`,p.d.id)}
 function stepHunt(dt){const{p,q,t}=hunt;hunt.k+=dt;const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz),near=p.L*.5+q.L*.5;p.mode='hunt';p.rest=0;p.tx=t.x;p.tz=t.z;if(p.sea)p.y+=clamp((q.y-p.y),-3*dt,3*dt);
  if(hunt.s=='stalk'){p.sp=p.walk*(d>25?2.6:1.5);if(d<near+Math.max(8,p.L*1.4)||hunt.k>26){hunt.s='chase';hunt.k=0;if(!hunt.filter)news(`${p.d.name} breaks cover`,p.d.id)}}
  else if(hunt.s=='chase'){if(!hunt.filter){q.mode='flee';q.rest=0;const a=Math.atan2(q.z-p.z,q.x-p.x)+Math.sin(hunt.k*.7)*.5;q.tx=clamp(q.x+Math.cos(a)*24,q.x0-60,q.x0+60);q.tz=clamp(q.z+Math.sin(a)*24,-50,24);q.sp=q.run}p.sp=(hunt.filter?p.walk*2:Math.max(p.run,q.run*(hunt.win?1.18:.93)));const lift=q.d.a.limbs=='wings'&&p.d.a.limbs!='wings'&&!q.fly;if(lift)q.up=Math.min(1,(q.up||0)+dt*.6);
   if((hunt.win&&!lift&&d<near+.6)||hunt.filter&&d<near){hunt.s='feed';hunt.k=0;if(!hunt.filter)t.down=1;news(`${p.d.name} ${hunt.filter?'feeds on the swarm':'makes a catch'}`,p.d.id);q.rest=0}
   else if(hunt.k>(hunt.win?16:9)){news(lift?`${q.d.name} takes off and escapes`:`${q.d.name} gets away`,q.d.id);end()}}
  else{p.mode='feed';p.sp=0;p.tx=t.x;p.tz=t.z;if(hunt.k>1.5&&q.mode=='flee'){q.mode='calm'}if(hunt.k>11)end()}}
 function end(){const{p,q,t}=hunt;for(const h of[p,q]){h.mode='calm';h.rest=2+Math.random()*4;pick(h)}q.up=0;if(t.down){t.down=0;t.roll=0;const s=Math.random()<.5?-1:1;t.x=q.x0+s*58;t.z=-30+Math.random()*30}hunt=null;next=clock+9+Math.random()*10}
 function step(dt){clock+=dt;if(!hunt&&clock>next&&herds.size>1){startHunt();if(!hunt)next=clock+8}if(hunt){if(herds.has(hunt.p.d.id)&&herds.has(hunt.q.d.id))stepHunt(dt);else hunt=null}
  for(const h of herds.values()){const calm=h.mode=='calm';let v=0;
   if(h.fly&&calm){h.ca=(h.ca??h.ang)+dt*h.run/26;const cx=h.x0+Math.sin(clock*.03+h.ang)*16,cz=-16;h.tx=cx+Math.cos(h.ca)*26;h.tz=cz+Math.sin(h.ca)*18;v=h.run}
   else if(calm){if(h.rest>0&&!h.sea&&!h.school)h.rest-=dt;else v=h.walk*(h.sea?1.5:1)}else v=h.sp||0;
   const dx=h.tx-h.x,dz=h.tz-h.z,d=Math.hypot(dx,dz);if(d<Math.max(1.2,h.L*.5)&&calm&&!h.fly){pick(h);h.rest=h.sea?0:5+h.R()*13;v=0}
   if(v>0){const t=Math.atan2(-dz,dx),e=wrap(t-h.ang),tr=(h.mode=='calm'?.7:2.4)/Math.max(.7,Math.sqrt(h.L/2));h.ang+=clamp(e,-tr*dt,tr*dt);const f=Math.max(.2,Math.cos(e));h.x+=Math.cos(h.ang)*v*f*dt;h.z-=Math.sin(h.ang)*v*f*dt}
   h.z=clamp(h.z,-56,26);h.x=clamp(h.x,h.x0-66,h.x0+66);h.up=h.mode=='flee'?h.up||0:Math.max(0,(h.up||0)-dt*.25);
   const co=Math.cos(h.ang),si=Math.sin(h.ang),aI=h.c.aI.array,scl=h.c.scale;let mx=0;
   h.m.forEach((m,i)=>{m.t+=dt;let tx=h.x+m.ox,tz=h.z+m.oz;
    if(h.school){const w=clock*.35+m.ph;tx=h.x+m.ox*co*1.5+m.oz*si+Math.sin(w)*.5;tz=h.z-m.ox*si*1.5+m.oz*co+Math.cos(w*1.2)*.5}else if(h.fly){tx=h.x+m.ox*1.2;tz=h.z+m.oz*1.2}
    if(h.mode=='feed'&&hunt){const a=i*2.1+h.ang,r=h.L*.42+hunt.q.L*.3;tx=hunt.t.x+Math.cos(a)*r;tz=hunt.t.z+Math.sin(a)*r}else if(h.mode=='hunt'&&hunt&&i&&!hunt.filter){tx=h.x+m.ox*1.5;tz=h.z+m.oz*1.5}
    let ex=tx-m.x,ez=tz-m.z,ds=Math.hypot(ex,ez),sp=0;if(!m.down){const slack=h.school||h.fly||h.sea?.1:h.mode=='calm'&&v==0?h.L*.8+1:.4,cap=(h.mode=='calm'?Math.max(v,h.walk)*1.7:Math.max(v,h.walk)*1.35);if(ds>slack)sp=Math.min(cap,Math.max(v*.92,ds*.8));
     if(!h.school&&h.n>1&&h.n<20&&sp>0)for(let j=0;j<h.n;j++){if(j==i)continue;const o=h.m[j],qx=m.x-o.x,qz=m.z-o.z,q=Math.hypot(qx,qz)||.01,mn=h.L*.75;if(q<mn){ex+=qx/q*(mn-q)*3;ez+=qz/q*(mn-q)*3}}
     if(sp>0){const t=Math.atan2(-ez,ex),e=wrap(t-m.a);m.a+=clamp(e,-4*dt,4*dt);const f=h.school||h.sea||h.fly?1:Math.max(.1,Math.cos(e));if(h.school){m.x+=ex*Math.min(1,dt*2.2);m.z+=ez*Math.min(1,dt*2.2);m.a+=wrap(h.ang+Math.sin(clock*.8+m.ph)*.18-m.a)*Math.min(1,dt*5)}else{m.x+=Math.cos(m.a)*sp*f*dt;m.z-=Math.sin(m.a)*sp*f*dt}}
     if(h.mode=='feed'&&hunt){const t=Math.atan2(-(hunt.t.z-m.z),hunt.t.x-m.x);m.a+=wrap(t-m.a)*Math.min(1,dt*4)}}
    m.v+=(sp-m.v)*Math.min(1,dt*5);mx=Math.max(mx,m.v);
    const id=h.d.home,ground=floorY(m.x,m.z,id);let y;if(h.fly)y=Math.max(ground,0)+h.fly+m.oy+Math.sin(clock*.5+m.ph)*.4;else if(h.sea)y=Math.max(ground+h.L*.12,hAt(h.x0,0)+h.y+m.oy+Math.sin(clock*.35+m.ph)*(.12*h.L+.1));else{const lf=h.up?h.up*(5+m.ph*.6):0;y=ground+lf}
    m.y=m.y==0?y:m.y+(y-m.y)*Math.min(1,dt*7);m.roll+=((m.down?1.45:0)-m.roll)*Math.min(1,dt*5);
    const still=m.v<.12*h.walk+.02,cyc=Math.sin(m.t*.32+m.ph*3);const want=m.down?0:h.mode=='feed'?.85:h.mode=='hunt'&&hunt?.s=='stalk'?.3:still&&h.graze&&h.mode=='calm'&&cyc>-.25?.95:still&&h.mode=='calm'?cyc*.14:h.mode=='flee'?-.12:0;m.head+=(want-m.head)*Math.min(1,dt*2.2);
    E.set(m.roll,m.a,0,'YXZ');Q.setFromEuler(E);const k=scl*m.sz;M.compose(P.set(m.x,m.y,m.z),Q,SV.set(k,k,k));M.toArray(h.c.aM.array,i*16);const gait=h.sea||h.fly?0:m.down?0:Math.min(1.25,m.v/Math.max(.6,h.walk*1.5));aI[i*4]=m.ph;aI[i*4+1]=gait;aI[i*4+2]=m.head});
   h.c.aM.needsUpdate=true;h.c.aI.needsUpdate=true;h.c.tick(dt,h.sea||h.fly?.8:Math.min(2.2,mx/Math.sqrt(h.L/2)*.55));h.c.U.uFlap.value=h.fly||h.up>.05?.42:.03;h.v=v}}
 return{focus(x0){let b=null,s=1e9;for(const h of herds.values()){const v=Math.hypot(h.x-x0,h.z)-(h.L>1.2?14:0)-Math.min(h.n,8)*1.5+(h.fly?40:0);if(v<s){s=v;b=h}}return b},herds,add,drop,step,clear(){[...herds.keys()].forEach(drop);hunt=null;next=clock+7},get hunt(){return hunt}}}
