// Every kind of thing you can put in space, and the planets you make yourself. Used by the solar system, the planet maker and the view from the ground.
const hsl=(h,s,l)=>new T.Color().setHSL(((h%1)+1)%1,s,l).convertSRGBToLinear();
const SHAPES=['Ball','Cube','Doughnut'],shapeGeo=(()=>{const made={};return(i,lo)=>{const k=i+(lo?'l':'h');if(made[k])return made[k];let g;
 if(i==1){// a cube with the map wrapped round it the same way as on a ball
  g=new T.BoxGeometry(1.42,1.42,1.42,lo?10:20,lo?10:20,lo?10:20).toNonIndexed();const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,a=new T.Vector3;for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);const m=Math.max(Math.abs(a.x),Math.abs(a.y),Math.abs(a.z)),k=.71-.10;const q=new T.Vector3(clamp(a.x,-k,k),clamp(a.y,-k,k),clamp(a.z,-k,k)),d=a.clone().sub(q);if(m){if(d.length()>.1)d.setLength(.1);p.setXYZ(i,q.x+d.x,q.y+d.y,q.z+d.z);d.normalize();n.setXYZ(i,d.x,d.y,d.z)}a.normalize();u.setXY(i,(Math.atan2(a.z,-a.x)/TAU+1)%1,1-Math.acos(clamp(a.y,-1,1))/PI)}
  for(let i=0;i<u.count;i+=3){const x=[0,1,2].map(j=>u.getX(i+j));if(Math.max(...x)-Math.min(...x)>.5)x.forEach((v,j)=>{if(v<.5)u.setX(i+j,v+1)})}}
 else if(i==2){g=new T.TorusGeometry(.78,.36,lo?20:36,lo?44:90);g.rotateX(PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,.5+.4*Math.sin(u.getY(i)*TAU))}
 else g=new T.SphereGeometry(1,lo?32:56,lo?22:36);return made[k]=g}})();
// ---- planets you design: eleven settings, each kept as a number from 0 to 1 when it is saved or sent
const signs=v=>v<.02?'None':v<.5?'Few':v<1.2?'Some':'Lots',MAKER=[
 {k:'size',name:'Size',lo:.3,hi:3,def:1,log:1,fmt:v=>Math.abs(v-1)<.03?'Same as Earth':`${v.toFixed(1)} × Earth`},
 {k:'shape',name:'Shape',lo:0,hi:2,def:0,step:1,fmt:v=>SHAPES[Math.round(v)]},
 {k:'land',name:'Where the land is',lo:0,hi:23,def:7,step:1,fmt:v=>`Map ${Math.round(v)+1}`},
 {k:'water',name:'Sea',lo:0,hi:1,def:.5,fmt:v=>v<.03?'Bone dry':v>.97?'No land at all':`${Math.round(v*100)}% full`},
 {k:'heat',name:'Heat',lo:-150,hi:700,def:15,fmt:v=>`${Math.round(v)} °C`},
 {k:'hills',name:'Mountains',lo:0,hi:2.5,def:1,fmt:v=>v<.1?'Flat':v<.8?'Low hills':v<1.6?'Mountains':'Giant peaks'},
 {k:'plants',name:'Colour of the plants',lo:0,hi:1,def:.3,fmt:v=>['Red','Orange','Yellow','Green','Green','Teal','Blue','Blue','Purple','Pink','Red'][Math.min(10,Math.round(v*10))]},
 {k:'cloud',name:'Clouds',lo:0,hi:1.6,def:1,fmt:signs},
 {k:'air',name:'Colour of the sky',lo:0,hi:1,def:.6,fmt:v=>['Red','Orange','Yellow','Green','Green','Teal','Blue','Blue','Purple','Pink','Red'][Math.min(10,Math.round(v*10))]},
 {k:'ring',name:'Rings',lo:0,hi:1,def:0,fmt:v=>v<.05?'None':v<.6?'Thin':'Bright'},
 {k:'moons',name:'Moons',lo:0,hi:6,def:1,step:1,fmt:v=>v<1?'None':String(Math.round(v))}],
 look2=P=>MAKER.map(p=>+clamp(p.log?Math.log(P[p.k]/p.lo)/Math.log(p.hi/p.lo):(P[p.k]-p.lo)/(p.hi-p.lo)).toFixed(3)),
 look1=L=>Object.fromEntries(MAKER.map((p,i)=>{const v=clamp(Number(L?.[i])||0),x=p.log?p.lo*Math.pow(p.hi/p.lo,v):lerp(p.lo,p.hi,v);return[p.k,p.step?Math.round(x/p.step)*p.step:x]})),
 look0=()=>Object.fromEntries(MAKER.map(p=>[p.k,p.def]));
const isLook=L=>Array.isArray(L)&&L.length==MAKER.length&&L.every(v=>Number.isFinite(v)&&v>=0&&v<=1);
// how a living surface shows heat, water and colours. T in °C
const paintLive=(u,o,T_,lum)=>{const boil=sst(70,130,T_);u.T.value=T_;u.boil.value=boil;u.steam.value=sst(48,95,T_)*Math.min(1,o.water*4);u.glow.value=sst(300,460,T_);u.sea.value=o.water<.02?-.2:lerp(.10,.96,o.water);u.cov.value=clamp((1+(T_-15)*.012)*o.cloud,0,1.8);u.life.value=0;u.lum.value=lum;u.hill.value=o.hills;
 u.g1.value.copy(hsl(o.plants,.62,.22));u.g2.value.copy(hsl(o.plants+.05,.5,.36));u.w1.value.copy(hsl(o.air-.05,.75,.36));u.w2.value.copy(hsl(o.air+.01,.88,.17));u.airc.value.copy(hsl(o.air,.85,.62))};
const makeLive=(baker,lo,land,geo)=>{const key=land=='earth'?'edata':'mk'+land,m=liveEarth(land=='earth'?baker.bake('edata',{m:5,raw:1},lo?1024:4096):baker.bake(key,{m:6,raw:1,s:3.1+land*7.7,k:1.5+land%5*.45},1024),baker.bake('clouds',{m:3,s:5.3},lo?1024:2048)),o=own(geo,m),a=airMat('#5b9dff');return{o,m,a}};
const cloudy=(o,lo,c,k,s=1.05)=>{const a=own(shapeGeo(0,lo),airMat(c,k));a.scale.setScalar(s);o.add(a);return o};
const LOOKS={ocean:{water:.95,plants:.3,air:.56,cloud:1.1,hills:.6},jungle:{water:.42,plants:.82,air:.9,cloud:.9,hills:1.1},desert:{water:.06,plants:.09,air:.07,cloud:.15,hills:1.3},eden:{water:.55,plants:.36,air:.6,cloud:1,hills:1}};
// g is the warmth its air holds in. r is its size on screen, m its mass where the Sun is 1
const EM=3e-6,KIND={
 sun:{n:'Yellow sun',a:'star',m:1,c:'#ffd27a'},red:{n:'Red dwarf',a:'star',m:.3,c:'#ff6a3a'},blue:{n:'Blue giant',a:'star',m:6,c:'#8fb8ff'},white:{n:'White dwarf',a:'star',m:.7,c:'#e6f0ff',dead:1},pulsar:{n:'Pulsar',a:'star',m:1.4,c:'#7fd0ff',dead:1},hole:{n:'Black hole',a:'star',m:5,c:'#120814',dead:1},
 earth:{n:'Earth twin',a:'planet',r:.24,m:EM,g:33,c:'#4f8fe8',live:'earth'},ocean:{n:'Ocean world',a:'planet',r:.26,m:1.6*EM,g:33,c:'#2a86c8',live:'ocean'},jungle:{n:'Purple jungle',a:'planet',r:.23,m:EM,g:33,c:'#a04fd0',live:'jungle'},desert:{n:'Desert world',a:'planet',r:.21,m:.6*EM,g:20,c:'#d8a058',live:'desert'},
 lava:{n:'Lava world',a:'planet',r:.22,m:1.2*EM,g:700,c:'#ff5a22',live:'desert'},ice:{n:'Ice world',a:'planet',r:.2,m:.4*EM,g:-40,c:'#cfeaf4',live:'eden'},rock:{n:'Dead rock',a:'planet',r:.15,m:.1*EM,g:6,c:'#9c8c7c',mk:(b,l)=>own(shapeGeo(0,l),planetMat(b.bake('merc',{m:0,a:'#a89788',b:'#74665a',c:'#c4b3a0',s:6,k:1.4}),{bump:.3}))},
 crystal:{n:'Diamond world',a:'planet',r:.2,m:2*EM,g:10,c:'#bff4ff',mk:(b,l)=>{const g=new T.IcosahedronGeometry(1,1);g.computeVertexNormals();return cloudy(own(g,planetMat(b.bake('crys',{m:4,a:'#9fe6f4',b:'#d8c4ff',c:'#ffffff',s:3,k:1},512),{bump:.1,sea:0,air:'#bff4ff',ak:1.4})),l,'#c8f0ff',.7,1.1)}},
 cube:{n:'Cube world',a:'planet',r:.23,m:EM,g:33,c:'#6fc46a',live:'eden',shape:1},donut:{n:'Doughnut world',a:'planet',r:.25,m:EM,g:33,c:'#f0a0c0',live:'jungle',shape:2},
 jupiter:{n:'Gas giant',a:'giant',r:.6,m:9.5e-4,g:0,c:'#d9b48c',mk:(b,l)=>cloudy(own(shapeGeo(0,l),planetMat(b.bake('jup',{m:1,a:'#d9b48c',b:'#a86a44',c:'#f2e2cc',e:'#c8502e',s:1,k:1},2048),{bump:0,air:'#f0c8a0',ak:.5})),l,'#e0a878',.3,1.03)},
 saturn:{n:'Ringed giant',a:'giant',r:.5,m:2.9e-4,g:0,c:'#e8d0a4',ring:1,mk:(b,l)=>own(shapeGeo(0,l),planetMat(b.bake('sat',{m:1,a:'#b99a68',b:'#9a7548',c:'#cfb888',s:8,k:.35}),{bump:0,air:'#f4dca4',ak:.5}))},
 candy:{n:'Candy giant',a:'giant',r:.52,m:6e-4,g:0,c:'#ff8ac0',mk:(b,l)=>cloudy(own(shapeGeo(0,l),planetMat(b.bake('candy',{m:1,a:'#f48ab8',b:'#8a5ad8',c:'#ffe0ec',e:'#48d8d0',s:5,k:1.7},1024),{bump:0,air:'#ffb0dc',ak:.6})),l,'#ff9ad0',.4,1.03)},
 neptune:{n:'Ice giant',a:'giant',r:.35,m:5.2e-5,g:0,c:'#3f74e0',mk:(b,l)=>cloudy(own(shapeGeo(0,l),planetMat(b.bake('nept',{m:1,a:'#2c57c8',b:'#3f74e0',c:'#7fa8f2',s:6,k:.8}),{bump:0,air:'#6f9cff'})),l,'#4f7dff',.7)},
 moon:{n:'Moon',a:'small',r:.07,m:3.7e-8,g:6,c:'#b8b2a8',mk:(b,l)=>own(shapeGeo(0,l),planetMat(b.bake('moon',{m:0,a:'#a7a29b',b:'#6a6663',c:'#c2bdb4',s:11,k:1.3}),{bump:.4}))},
 icemoon:{n:'Icy moon',a:'small',r:.065,m:2e-8,g:6,c:'#dff0f4',mk:(b,l)=>own(shapeGeo(0,l),planetMat(b.bake('europa',{m:4,a:'#cfdde0',b:'#e8eef0',c:'#8a4a34',s:2,k:.8}),{bump:.2}))},
 comet:{n:'Comet',a:'small',r:.045,m:1e-12,g:0,c:'#bfe8ff',mk:(b,l)=>own(new T.IcosahedronGeometry(1,1),planetMat(b.bake('rock',{m:0,a:'#8b8178',b:'#5d544d',c:'#a89d90',s:4,k:1.1}),{bump:.3}))},
 belt:{n:'Asteroid belt',a:'small',c:'#8b8178'},
 teapot:{n:'Teapot',a:'small',r:.11,m:1e-14,g:0,c:'#ffeadb',mk:b=>{const m=planetMat(b.bake('china',{m:4,a:'#f4ece0',b:'#ffffff',c:'#3a68c8',s:9,k:1},512),{bump:0,sea:0}),g=own(new T.LatheGeometry([[0,-.62],[.42,-.62],[.72,-.35],[.8,0],[.66,.36],[.4,.52],[.42,.57],[.3,.68],[.08,.74],[.13,.82],[.1,.92],[0,.95]].map(q=>new T.Vector2(...q)),28),m),h=own(new T.TorusGeometry(.34,.075,8,20,PI*1.15),m),c=new T.CatmullRomCurve3([[.6,-.25,0],[.95,-.05,0],[1.05,.3,0],[1.3,.5,0]].map(q=>V(...q))),s=own(new T.TubeGeometry(c,14,.11,8),m);h.position.set(-.72,.02,0);h.rotation.z=1.5;g.add(h,s);return g}},
 mine:{n:'My planet',a:'planet',r:.24,m:EM,g:0,c:'#e6f564'},
 merc:{n:'Mercury',a:'x',r:.13,m:1.7e-7,g:6,c:'#b8a494',mk:(b,l)=>KIND.rock.mk(b,l)},venus:{n:'Venus',a:'x',r:.22,m:2.4e-6,g:430,c:'#f0cf8c',mk:(b,l)=>cloudy(own(shapeGeo(0,l),planetMat(b.bake('venus',{m:1,a:'#e2bd7c',b:'#c99350',c:'#f2dcae',s:3,k:2.2}),{bump:0,air:'#ffd898'})),l,'#ffcf88',.6)},
 mars:{n:'Mars',a:'x',r:.17,m:3e-7,g:3,c:'#ff8a58',mk:(b,l)=>cloudy(own(shapeGeo(0,l),planetMat(b.bake('mars',{m:0,a:'#c06a3c',b:'#7c3b22',c:'#d99a68',e:'#f4ece6',s:9,k:.7}),{bump:.3,air:'#e08a5a',ak:.45})),l,'#e08a5a',.25,1.03)},
 uranus:{n:'Uranus',a:'x',r:.36,m:4.4e-5,g:0,c:'#a4e8ec',mk:(b,l)=>cloudy(own(shapeGeo(0,l),planetMat(b.bake('uran',{m:1,a:'#6fa9b0',b:'#84b8bc',c:'#5f9aa6',s:2,k:.25}),{bump:0,air:'#c4f4f4'})),l,'#a4ecf0',.6)}},KEYS=Object.keys(KIND);
// Builds the picture of one body. set() keeps it in step with its heat. All its surfaces read the same light: S and L, plus a second sun S2 and L2.
function makeBody(baker,lo,k,look,seed=0){const K=KIND[k],g=new T.Group,S={value:V()},S2={value:V(0,0,1)},L={value:new T.Color(1,.965,.91)},L2={value:new T.Color(0,0,0)};let live=null,o,opt=null;
 if(k=='mine'||K.live){opt=k=='mine'?look1(look):{...LOOKS[K.live=='earth'?'eden':K.live],shape:K.shape||0,land:seed%24,ring:0};if(K.live=='earth')Object.assign(opt,{plants:.3});live=makeLive(baker,lo,K.live=='earth'?'earth':opt.land,shapeGeo(opt.shape,lo));o=live.o;if(opt.shape==0){live.a.uniforms.c.value.copy(hsl(opt.air,.9,.68));const a=own(shapeGeo(0,lo),live.a);a.scale.setScalar(1.04);o.add(a)}}
 else o=K.mk(baker,lo);
 const ring=own(new T.RingGeometry(1.2,2.34,lo?70:120,1),ringMat(k=='saturn'?'#e8d0a4':'#d8cfc4',k=='saturn'?'#8d7354':'#7f776e'));ring.rotation.x=-PI/2;ring.renderOrder=1;ring.visible=!!K.ring||opt?.ring>.05;ring.material.uniforms.o.value=opt?.ring||1;const tilt=new T.Group;tilt.rotation.z=((seed*37)%11-4)*.09;if(opt?.shape==2)ring.scale.setScalar(1.15);tilt.add(o,ring);g.add(tilt);
 g.traverse(q=>{const u=q.material?.uniforms;if(!u?.sun)return;u.sun=S;if(u.sun2)u.sun2=S2;if(u.lc)u.lc=L;if(u.lc2)u.lc2=L2});
 return{g,o,ring,S,S2,L,L2,opt,live,set(T_,lum){if(!live)return;const e=K.live=='earth',u=live.m.uniforms;if(e){paintLive(u,{...opt,water:.5},T_,lum);u.sea.value=.5+clamp((T_-15)/12)*.008-clamp((15-T_)/40)*.02;u.life.value=T_>-12&&T_<44?1:0;u.g1.value.setRGB(.030,.085,.020);u.g2.value.setRGB(.11,.13,.042);u.w1.value.setRGB(.018,.12,.17);u.w2.value.setRGB(.004,.024,.09);u.airc.value.setRGB(.10,.30,.85)}else paintLive(u,opt,T_,lum);live.a.uniforms.k.value=clamp(lum,.2,1.6)*.8}}}
const NAMES=(()=>{const a=['Zor','Kel','Vex','Nim','Bro','Tal','Quo','Fen','Gla','Ril','Omb','Pax','Thu','Sno','Yor','Wim'],b=['ta','bo','ra','gle','dor','nix','via','mus','pod','lon','ble','zu','wick','to','rin','mo'],c=['','','','',' Prime',' Minor',' II','ria','s',' Nine'];return n=>a[n%16]+b[(n>>4)%16]+c[(n>>8)%10]})();
