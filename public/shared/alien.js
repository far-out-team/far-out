// The three-eyed residents. Players, residents and lab workers all use this body.
const COATS=['#ffeadb','#e4553a','#ffc94d','#6fd8c0','#7f8cf0','#f08ac0','#3a1530'],SKINS=['#5fc0aa','#8fd45f','#f29a5c','#b48cf0','#f07f8e','#5fb4ec','#e6d36a'],HATS=['None','Chef hat','Antenna','Crown','Bubble helmet','Leaf'];
function makeAlien(look={}){
 const T=THREE,g=new T.Group,b=new T.Group;g.add(b);const mat=(c,r=.55,o={})=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r,...o});
 const L={skin:0,coat:0,eyes:3,hat:0,...look},skin=mat(SKINS[L.skin]||SKINS[0],.42),coat=mat(COATS[L.coat]||COATS[0],.7),trim=mat('#e4553a',.5),ink=mat('#160310',.15),white=mat('#fffaf4',.12),lidM=mat(new T.Color(SKINS[L.skin]||SKINS[0]).multiplyScalar(.8).getStyle(),.5);
 const add=(geo,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
 const tube=(pts,r,m,p,n=14)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),n,r,9),m,p),ball=(r,m,p,x,y,z,d=20)=>add(new T.SphereGeometry(r,d,d*.7|0),m,p,x,y,z);
 // coat
 add(new T.LatheGeometry([[0,.2],[.34,.2],[.37,.24],[.35,.5],[.29,.78],[.2,.98],[.12,1.06],[0,1.07]].map(q=>new T.Vector2(...q)),28),coat,b);
 const belt=add(new T.TorusGeometry(.352,.028,8,30),trim,b,0,.46,0);belt.rotation.x=Math.PI/2;for(const y of[.66,.8])ball(.022,trim,b,0,y,y>.7?.285:.325,8);
 // head and eye stalks
 const h=new T.Group;h.position.y=1.24;b.add(h);const hd=ball(.27,skin,h,0,0,0,28);hd.scale.set(1.1,.94,1);const mouth=add(new T.TorusGeometry(.085,.014,6,14,Math.PI*.9),ink,h,0,-.045,.243);mouth.rotation.set(.22,0,Math.PI*1.05);for(const s of[-1,1]){const c=ball(.036,trim,h,s*.155,-.02,.205,8);c.scale.z=.4}
 const n=Math.max(1,Math.min(4,L.eyes|0||3)),eyes=[];for(let i=0;i<n;i++){const u=n==1?0:i/(n-1)*2-1,x=u*(n>3?.3:.25),y=.36+(1-Math.abs(u))*.1,r=n==1?.15:n==2?.115:n==3?(i==1?.108:.088):.08;tube([[x*.45,.18,0],[x*.7,.27,.01],[x,y,.03]],.034,skin,h,8);const e=new T.Group;e.position.set(x,y+.03,.03);h.add(e);ball(r,white,e,0,0,0,18);const p=ball(r*.56,ink,e,0,0,r*.56,14);p.scale.z=.8;ball(r*.15,new T.MeshBasicMaterial({color:'#fff'}),e,-r*.18,r*.22,r*.97,8).castShadow=false;const l=add(new T.SphereGeometry(r*1.08,16,8,0,Math.PI*2,0,Math.PI/2),lidM,e);eyes.push({e,l,i})}
 // hats
 const top=n==1||n==3?.56:.42,H=new T.Group;h.add(H);if(L.hat==1){H.position.set(0,.2,-.13);H.rotation.x=-.32;add(new T.CylinderGeometry(.15,.15,.16,20),white,H,0,.06,0);for(let i=0;i<6;i++)ball(.095,white,H,Math.cos(i)*.09,.2,Math.sin(i)*.09,12)}
 if(L.hat==2)for(const s of[-1,1]){tube([[s*.16,.14,-.12],[s*.26,.34,-.2],[s*.2,.52,-.16]],.012,trim,H,8);const q=ball(.045,mat('#e6f564',.3,{emissive:'#b6cc20',emissiveIntensity:1.2}),H,s*.2,.54,-.16,10);q.castShadow=false}
 if(L.hat==3){const gold=mat('#ffc94d',.25,{metalness:.6});const c=add(new T.CylinderGeometry(.15,.13,.09,20,1,true),gold,H,0,.24,-.1);c.material.side=T.DoubleSide;for(let i=0;i<7;i++){const a=i/7*6.283;add(new T.ConeGeometry(.034,.11,6),gold,H,Math.cos(a)*.145,.33,-.1+Math.sin(a)*.145)}}
 if(L.hat==4){const m=add(new T.SphereGeometry(.56,28,20),new T.MeshStandardMaterial({color:'#dff6ff',transparent:true,opacity:.18,roughness:.03,depthWrite:false}),H,0,.16,0);m.castShadow=false}
 if(L.hat==5){for(const s of[-1,1]){const l=ball(.14,mat('#8fd45f',.5),H,s*.13,.34,-.13,14);l.scale.set(1,.16,.5);l.rotation.z=s*.5}tube([[0,.2,-.13],[0,.3,-.13]],.014,mat('#4f9a3a'),H,4)}
 // arms and feet
 const arm=s=>{const a=new T.Group;a.position.set(s*.2,.88,.02);b.add(a);tube([[0,0,0],[s*.13,-.13,.02],[s*.17,-.33,.07]],.052,coat,a,10);ball(.066,skin,a,s*.17,-.38,.085,12);return a},A=[arm(-1),arm(1)],F=[-1,1].map(s=>{const f=new T.Group;f.position.set(s*.15,.24,0);b.add(f);const q=ball(.115,skin,f,0,-.15,.05,14);q.scale.set(.9,.62,1.3);tube([[0,.05,0],[0,-.12,.01]],.06,skin,f,3);return f});
 let ph=Math.random()*9,t0=Math.random()*5,em='',et=0,sp=0;
 return{g,h,A,look:L,get emote(){return em},height:1.95+(L.hat==4?.1:0),
  play(e,d=2.6){em=e;et=d},
  tick(dt,speed=0,air=false,gaze=null){t0+=dt;sp+=(speed-sp)*Math.min(1,dt*10);ph+=dt*(3+sp*2.1);if(et>0&&(et-=dt)<=0)em='';if(sp>.6&&em&&em!='wave')em='';
   const k=Math.min(1,sp/3),w=Math.sin(ph),w2=Math.sin(ph*2);b.position.set(0,Math.abs(w)*.055*k+Math.sin(t0*1.8)*.008,0);b.rotation.set(k*.12,0,w*.035*k);h.rotation.set(0,Math.sin(t0*.6)*.18*(1-k),0);
   F[0].rotation.x=w*.85*k;F[1].rotation.x=-w*.85*k;A[0].rotation.set(-w*.7*k,0,-.06);A[1].rotation.set(w*.7*k,0,.06);
   if(air){F[0].rotation.x=.5;F[1].rotation.x=-.4;A[0].rotation.z=-1.3;A[1].rotation.z=1.3;b.rotation.x=.08}
   if(em=='wave'){A[1].rotation.set(0,0,2.35+Math.sin(t0*11)*.35);h.rotation.z=.08}else h.rotation.z=0;
   if(em=='dance'){const d=t0*7;b.position.y=Math.abs(Math.sin(d))*.13;b.rotation.set(0,Math.sin(d*.5)*.7,Math.sin(d)*.12);A[0].rotation.set(0,0,-1.6-Math.sin(d)*.9);A[1].rotation.set(0,0,1.6-Math.sin(d)*.9);h.rotation.z=Math.sin(d)*.16}
   if(em=='sit'){b.position.y=-.16;F[0].rotation.x=F[1].rotation.x=-1.35;b.rotation.x=-.08}
   if(em=='cheer'){const d=Math.abs(Math.sin(t0*8));b.position.y=d*.2;A[0].rotation.set(0,0,-2.6);A[1].rotation.set(0,0,2.6)}
   if(em=='think'){A[1].rotation.set(-1.9,.5,-.5);h.rotation.set(-.12,.25,.1)}
   if(em=='work'){A[0].rotation.set(-1.25+Math.sin(t0*9)*.18,0,.2);A[1].rotation.set(-1.25-Math.sin(t0*9)*.18,0,-.2)}
   for(const e of eyes){const q=(t0+e.i*.1)%4.6,c=q<.18?Math.sin(q/.18*Math.PI):0;e.l.rotation.x=-.62+1.9*c;if(gaze)e.e.lookAt(gaze);else e.e.rotation.set(0,Math.sin(t0*.5+e.i)*.2,0)}},
  dispose(){g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}}}
