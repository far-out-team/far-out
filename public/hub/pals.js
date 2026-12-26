// Little pets that follow you. Which one you have is part of your look (`pal` in WEAR in shared/alien.js), so friends see it too. They are chosen in the dressing room.
// The animal you made yourself is something else: that is hub/pet.js.
// How each one moves: hop, waddle, float, or roll. Same order as WEAR.pal.
const PALWAY=['','hop','waddle','hop','float','float','roll'];
/* palModel(kind,P): one new mesh, standing on y 0 and looking along +z. Shapes are made once and shared, so don't dispose of them */
const palModel=(()=>{const made=new Map;return(kind,P)=>{const T=THREE;if(!made.has(kind)){const L=[],V=(...q)=>new T.Vector3(...q),put=(e,c,x=0,y=0,z=0)=>{e.translate(x,y,z);L.push(P.paint(e,c))},ball=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const e=new T.SphereGeometry(r,20,14);e.scale(sx,sy,sz);put(e,c,x,y,z)};
  const eyes=(y,z,gap,r)=>{for(const s of[-1,1]){ball(r,'#ffffff',s*gap,y,z);ball(r*.56,'#160310',s*gap,y,z+r*.62)}};let o={};
  if(kind==1){const e=new T.IcosahedronGeometry(.36,2),p=e.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.09*Math.sin(x*9+1)*Math.cos(z*8)+.05*Math.sin(y*13);p.setXYZ(i,x*k*1.12,y*k*.82,z*k)}e.computeVertexNormals();put(e,'#9a86b4',0,.28,0);eyes(.4,.29,.13,.1);for(const s of[-1,1])ball(.1,'#6f5c8c',s*.17,.05,.12,1,.6,1.3);ball(.09,'#8fd45f',.05,.59,-.03,1.6,.5,1.3);ball(.06,'#c6ef4e',-.13,.55,.02,1.4,.6,1.2)}
  if(kind==2){ball(.3,'#ffc21a',0,.3,0,1,.8,1.25);ball(.19,'#ffc21a',0,.64,.2);const k=new T.ConeGeometry(.08,.2,10),q=new T.ConeGeometry(.12,.25,8);k.scale(1.3,1,.8);k.rotateX(Math.PI/2);put(k,'#ff6a2a',0,.61,.42);q.rotateX(-.9);put(q,'#ffc21a',0,.42,-.38);for(const s of[-1,1]){ball(.032,'#160310',s*.09,.7,.355);ball(.16,'#ffb000',s*.27,.33,-.03,.35,.65,1.2);ball(.09,'#ff6a2a',s*.13,.03,.08,1,.35,1.4)}o={metalness:.35,roughness:.25,emissive:P.C('#c07a00'),emissiveIntensity:.1}}
  if(kind==3){ball(.34,'#ff8fc8',0,.34,0,1,1.05,1);ball(.36,'#ff8fc8',0,.12,0,1.08,.36,1.08);eyes(.46,.27,.13,.095);ball(.05,'#c0407f',0,.3,.33,1.3,.6,.4);put(new T.CylinderGeometry(.018,.018,.2,6),'#ff8fc8',0,.76,0);ball(.06,'#ffffff',0,.88,0)}
  if(kind==4){const s=new T.Shape;for(let i=0;i<10;i++){const r=i%2?.22:.42,a=i/10*6.2832+1.5708;s.lineTo(Math.cos(a)*r,Math.sin(a)*r)}const e=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.07,bevelSegments:4});e.translate(0,0,-.06);put(e,'#ffd84a',0,.5,0);eyes(.54,.13,.1,.075);for(const q of[-1,1])ball(.04,'#ff8a5a',q*.19,.44,.12,1.2,.7,.5);o={emissive:P.C('#ffb020'),emissiveIntensity:.13}}
  if(kind==5){const e=new T.TorusGeometry(.33,.1,14,40);put(e,'#3fe0c0',0,.48,0);for(let i=0;i<6;i++){const a=i/6*6.2832+.52;ball(.045,'#ffffff',Math.cos(a)*.33,.48+Math.sin(a)*.33,.085)}eyes(.86,.05,.11,.1);o={emissive:P.C('#0c8a74'),emissiveIntensity:.12}}
  if(kind==6){ball(.36,'#fff3e6',0,0,0);const t=1.618;for(const[i,q]of[[0,t,1],[0,-t,1],[0,t,-1],[0,-t,-1],[1,0,t],[-1,0,t],[1,0,-t],[-1,0,-t],[t,1,0],[-t,1,0],[t,-1,0],[-t,-1,0]].entries()){const n=V(...q).normalize(),e=new T.SphereGeometry(.115,10,7);e.scale(1,1,.22);e.lookAt(n);put(e,i%2?'#e4553a':'#7a4bd0',n.x*.345,n.y*.345,n.z*.345)}eyes(.09,.32,.1,.075)}
  made.set(kind,[P.merge(L),P.vc(.4,o)])}
 const[g,m]=made.get(kind),q=new T.Group,b=new T.Mesh(g,m);b.castShadow=true;if(kind==6)b.position.y=.36;q.add(b);return{g:q,b}}})();

/* The pets out on the planet. H: {P, world() -> the planet or the island} */
function makePals(H){const{P}=H,all=new Map,turnTo=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));let t=0;
 const drop=id=>{const p=all.get(id);if(p){p.g.parent?.remove(p.g);all.delete(id)}};
 // o: whose it is, {x, y, z, r: which way they look}
 function one(id,kind,o,show,dt){if(!kind){drop(id);return}let p=all.get(id);if(p?.kind!=kind){drop(id);p=null}const E=H.world(),bx=o.x-Math.sin(o.r)*.8+Math.cos(o.r)*1.15,bz=o.z-Math.cos(o.r)*.8-Math.sin(o.r)*1.15;
  if(!p){p={kind,...palModel(kind,P),x:bx,y:o.y,z:bz,a:o.r,sp:0,ph:Math.random()*6};all.set(id,p)}
  if(p.g.parent!==E.sc){E.sc.add(p.g);p.x=bx;p.y=o.y;p.z=bz}p.g.visible=show;if(!show)return;
  const way=PALWAY[kind];if(Math.hypot(o.x-p.x,o.z-p.z)>16||Math.abs(o.y-p.y)>12){p.x=bx;p.y=o.y;p.z=bz;p.sp=0}
  // stays put while you only turn round, and comes along once you walk off
  const dx=bx-p.x,dz=bz-p.z,d=Math.hypot(dx,dz),near=Math.hypot(o.x-p.x,o.z-p.z),want=near>2.1||p.sp>.5&&d>.35?Math.min(13,d*3.2):0;p.sp+=(want-p.sp)*Math.min(1,dt*6);
  p.a+=turnTo(p.a,p.sp>.4&&d>.05?Math.atan2(dx,dz):Math.atan2(o.x-p.x,o.z-p.z))*Math.min(1,dt*7);
  if(p.sp>.05&&d>.01){const s=Math.min(p.sp*dt,d);p.x+=dx/d*s;p.z+=dz/d*s;for(const q of E.solids){const ex=p.x-q[0],ez=p.z-q[1],e=Math.hypot(ex,ez),m=q[2]+.3;if(e<m&&e>.001){p.x=q[0]+ex/e*m;p.z=q[1]+ez/e*m}}}
  // on the ground or on the water, or beside you when you are up in the air
  let g=Math.max(E.ground(p.x,o.y+1.2,p.z),(E.water(p.x,p.z)??-99)-.08);if(o.y-g>2.6||g-o.y>4)g=o.y+.3;p.y+=(g-p.y)*Math.min(1,dt*12);
  const go=Math.min(1,p.sp/2.5);p.ph+=dt*(way=='float'?2:4+p.sp*1.6);const s=Math.sin(p.ph),b=p.b;p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=p.a;
  if(way=='hop'){const h=Math.abs(s);b.position.y=h*.32*go;b.scale.set(1+.05*(1-h),1-.09*(1-h)*go+.02*Math.sin(t*2.4),1+.05*(1-h))}
  if(way=='waddle'){b.position.y=Math.abs(s)*.05*go;b.rotation.set(0,0,s*.2*go+Math.sin(t*1.6)*.025)}
  if(way=='float'){b.position.y=.28+s*.09;b.rotation.set(.22*go,kind==5?Math.sin(t*.9)*.35*(1-go):Math.sin(t*1.3)*.25,s*.1)}
  if(way=='roll'){if(p.sp>.4)b.rotation.x+=p.sp*dt/.36;else b.rotation.x-=Math.atan2(Math.sin(b.rotation.x),Math.cos(b.rotation.x))*Math.min(1,dt*5);b.position.y=.36+Math.max(0,Math.sin(t*2.1))*.05*(1-go)}}
 return{all,tick(dt,mine,others){t+=dt;one('me',mine.kind,mine,mine.show,dt);for(const[id,o]of others)if(o.a)one(id,o.a.look.pal,o,o.a.g.visible,dt);for(const id of all.keys())if(id!='me'&&!others.has(id))drop(id)}}}
