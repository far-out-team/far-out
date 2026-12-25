// The drawing garden: three giant flowers whose faces are canvases. Everybody in the room can draw on them and sees each line as it is made.
// world.js builds it with buildArt, main.js draws with makeArt. Its own axes: +z points at the meeting place.
const STUDIO=(()=>{const L=LABS.find(l=>l.shape=='art');if(!L)return null;const tn=Math.atan2(-L.at[0],-L.at[1]),s=Math.sin(tn),c=Math.cos(tn);return{L,tn,DECK:1.1,world:(x,z)=>[L.at[0]+x*c+z*s,L.at[1]-x*s+z*c]}})();
// The canvases. a is where each one stands. back is what is under the paint. dark: glow paint shines on it.
const EASELS=[
 {id:'sunrise',name:'Sunrise flower',a:-154,petals:['#ff8f6b','#ffc94d'],back:['#fff4e4','#f8dcc8'],vein:'#f0bfa6'},
 {id:'night',name:'Night flower',a:-90,petals:['#8f6bff','#ff8fc8'],back:['#2a1458','#150a34'],vein:'#3d2378',dark:1},
 {id:'lagoon',name:'Lagoon flower',a:-26,petals:['#2fb8a8','#d9f04a'],back:['#d6f7e8','#9fe3d3'],vein:'#7fcfbe'}];
const PAINTS=[['Ink','#2a0d24'],['White','#fffaf2'],['Red','#e4442f'],['Orange','#ff8a3a'],['Yellow','#ffd43a'],['Lime','#b6e23a'],['Green','#2fa866'],['Teal','#28c2c2'],['Blue','#3f7dff'],['Violet','#8a4bf0'],['Pink','#ff6fb5'],['Brown','#96553a']];
const ART={W:1024,H:768,w:4.4,h:3.3,Y:3.15,SIZE:[7,17,40],PIECE:90,FULL:55000,MARKS:700};// canvas size, its size in metres and height, brush widths, points in one piece of a line, how much fits on one flower

function buildArt(K){
 const{T,g,U,NOISE,C,add,std,lit,glow,lathe,tubeG,vc,merge,paint,anim,solids}=K,PI=Math.PI,TAU=PI*2,Q=STUDIO,green='#4f9a5a';
 const solid=(x,z,r)=>{const[a,b]=Q.world(x,z);solids.push([a,b,r])},ball=(r,sx,sy,sz,x,y,z,c,rz=0)=>{const e=new T.SphereGeometry(r,14,10);e.scale(sx,sy,sz);if(rz)e.rotateZ(rz);e.translate(x,y,z);return paint(e,c)};
 // the ground: moss with splashes of paint, and six puddles in the middle like on a palette
 {const m=std('#3f8f7c',.6),pud=[2,3,5,7,9,10].map((c,i)=>{const a=i/6*TAU+.5,q=C(PAINTS[c][1]);return`{vec2 o=p-vec2(${(Math.cos(a)*2.7).toFixed(2)},${(Math.sin(a)*2.7+1).toFixed(2)});float e=length(o)-.95-.28*sin(atan(o.y,o.x)*3.+${i}.)-.12*sin(atan(o.y,o.x)*7.);pd=max(pd,smoothstep(.05,-.05,e));gs=mix(gs,vec3(${q.r.toFixed(3)},${q.g.toFixed(3)},${q.b.toFixed(3)})*(.8+.35*smoothstep(-.1,-.5,e)),smoothstep(.05,-.05,e));}`}).join('');
  m.onBeforeCompile=s=>{s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;');s.fragmentShader='varying vec3 wP;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=wP.xz;float pd=0.;vec3 gs=mix(vec3(.02,.17,.15),vec3(.10,.42,.24),fb(p*1.1))*(.8+.4*ns(p*7.));
   for(int k=0;k<2;k++){vec2 q=p*(k==0?.55:1.3)+float(k)*17.,id=floor(q),o=fract(q)-.5-(vec2(hs(id+3.),hs(id+9.))-.5)*.5;float a=atan(o.y,o.x),r=.13+.16*hs(id+5.);r*=1.+.3*sin(a*5.+hs(id)*9.)+.16*sin(a*9.);float d=smoothstep(r,r-.03,length(o))*step(.62,hs(id+1.));vec3 cc=.5+.5*cos(6.2831*(hs(id+7.)+vec3(0.,.33,.67)));gs=mix(gs,cc*cc*.85,d*.85);}
   {float e=length(p-vec2(0.,1.))-4.35;vec3 wd=vec3(.62,.34,.24)*(.75+.35*fb(vec2(p.x*.8,p.y*5.)));gs=mix(gs,wd,smoothstep(.05,-.05,e));gs*=1.-.45*smoothstep(.12,.0,abs(e));}${pud}
   diffuseColor.rgb=gs;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,pd);')};
  add(lathe([[13.7,-1.6],[13.5,.1],[12.9,.3],[0,.3]],72),m,g).castShadow=false;const r=add(new T.TorusGeometry(13.2,.08,8,100),lit('#ffb04a',1.3),g,0,.26,0,0);r.rotation.x=PI/2}
 // ---- the flowers
 const oval=(k=1,n=72)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),e=.5;return[Math.sign(c)*Math.abs(c)**e*ART.w/2*k,Math.sign(s)*Math.abs(s)**e*ART.h/2*k]});
 const boards=EASELS.map((E,i)=>{const a=E.a*PI/180,x=Math.cos(a)*8.7,z=Math.sin(a)*8.7,p=new T.Group;p.position.set(x,.3,z);p.rotation.y=Math.atan2(-x,-z);g.add(p);const L=[];
  const hd=new T.Group;hd.position.y=ART.Y;hd.rotation.x=-.07;p.add(hd);
  const N=16;for(const row of[1,0])for(let k=0;k<N;k++){const u=(k+row*.5)/N*TAU,c=Math.cos(u),s=Math.sin(u),e=new T.SphereGeometry(1,14,10);e.scale(.62,1.02-row*.08,.13);e.translate(0,.62,0);e.rotateX(row?-.12:.2);e.rotateZ(u-PI/2);e.translate(c*ART.w*.46,s*ART.h*.46,row?-.34:-.2);L.push(paint(e,E.petals[row]))}
  const rim=new T.TubeGeometry(new T.CatmullRomCurve3(oval(1.015,48).map(q=>new T.Vector3(q[0],q[1],0)),true),110,.09,8,true);L.push(paint(rim,'#ffc94d'));{const e=new T.ShapeGeometry(new T.Shape(oval(1).map(q=>new T.Vector2(...q))));e.rotateY(PI);e.translate(0,0,-.1);L.push(paint(e,green))}
  add(merge(L),vc(.5,{side:T.DoubleSide}),hd);
  // the face itself. Its colours are shown exactly as they were picked.
  const f=new T.ShapeGeometry(new T.Shape(oval(1).map(q=>new T.Vector2(...q)))),P=f.attributes.position,uv=f.attributes.uv;for(let k=0;k<P.count;k++)uv.setXY(k,P.getX(k)/ART.w+.5,P.getY(k)/ART.h+.5);
  const cv=document.createElement('canvas');cv.width=ART.W;cv.height=ART.H;const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=4;const face=add(f,new T.MeshBasicMaterial({map:tx,toneMapped:false}),hd,0,0,.02,0);
  // stem, leaves at its foot, and pots of paint
  const S=[paint(tubeG([[0,-.2,-.5],[.25,.7,-.6],[-.1,1.7,-.45],[0,ART.Y,-.3]],.2,18,10),green)];for(const s of[-1,1]){for(const[r,q]of[[1.3,.35],[.95,1.1]]){const e=new T.SphereGeometry(r,14,8);e.scale(1,.07,.34);e.translate(r*.95,0,0);e.rotateZ(.42);e.rotateY(s>0?q-.6:PI-q+.6);e.translate(0,.05,-.5);S.push(paint(e,q>1?'#8fe08a':'#5fcf9a'))}
   for(let k=0;k<3;k++){const X=s*(1.05+k*.62),Z=.55+k*.12,c=PAINTS[[2,4,8,10,6,3][(k+(s>0?3:0))]][1];S.push(paint(lathe([[.13,0],[.24,.1],[.27,.3],[.23,.42]],16),'#ffeadb'),paint(lathe([[.24,.36],[0,.38]],16),c));for(const e of S.slice(-2))e.translate(X,0,Z);S.push(ball(.07,1,1.5,1,X+.2,.24,Z+.17,c))}}
  add(merge(S),vc(.5,{side:T.DoubleSide}),p);const sn=Math.sin(p.rotation.y),cs=Math.cos(p.rotation.y);for(const X of[-2.3,-.8,.8,2.3])solid(x+X*cs,z-X*sn,.6);
  const at=(X,Z)=>Q.world(x+X*cs+Z*sn,z-X*sn+Z*cs);glow(E.petals[1],9,p,0,ART.Y,-1.4,.2);
  return{face,cv,tx,front:at(0,2.3),spots:[-3.05,3.05,-3.9,3.9].map((X,k)=>{const[wx,wz]=at(X,k>1?1.9:1.05),[tx,tz]=at(0,-.6);return{x:wx,z:wz,face:Math.atan2(tx-wx,tz-wz)}})}});
 // ---- around the edge: plants like paintbrushes, and lights
 {const L=[];for(const[i,[d,h]]of[[22,3.1],[31,2.2],[62,2.5],[118,2.7],[149,2.1],[158,3.3],[197,3.6],[238,4.3],[247,3.2],[293,3.4],[302,4.5],[343,3.8]].entries()){const a=d*PI/180,r=11.9+(i%3)*.3,x=Math.cos(a)*r,z=Math.sin(a)*r,c=PAINTS[[2,4,8,10,7,3,9,5,6,10,4,8][i]][1],l=(i%2-.5)*.5;L.push(paint(tubeG([[x,.1,z],[x+l*.4,h*.5,z],[x+l,h,z]],.1,10,8),i%2?'#6fbf7a':green));const A=[paint(lathe([[.13,-.05],[.19,.05],[.19,.4],[.16,.45]],14),'#ffc94d'),paint(lathe([[.17,.42],[.27,.68],[.24,1],[.1,1.35],[0,1.55]],14),'#fff0dc'),paint(lathe([[.262,.8],[.25,1],[.11,1.36],[0,1.58]],14),c)];for(const e of A){e.rotateZ(-l*.35);e.translate(x+l,h,z);L.push(e)}
   for(let k=0;k<4;k++){const e=new T.SphereGeometry(.6,10,6);e.scale(1,.08,.28);e.translate(.55,0,0);e.rotateZ(.7);e.rotateY(k*1.6+i);e.translate(x,.28,z);L.push(paint(e,k%2?'#8fe08a':'#5fcf9a'))}solid(x,z,.2)}
  add(merge(L),vc(.5,{side:T.DoubleSide}),g);
  for(const[i,d]of[46,134,178,218,270,322,2].entries()){const a=d*PI/180,x=Math.cos(a)*12.3,z=Math.sin(a)*12.3,c=['#ffb04a','#7dffe0','#ff8fc8'][i%3];add(tubeG([[x,.1,z],[x*1.01,2,z*1.01],[x*.93,3.6,z*.93]],.05,10,6),std('#35102b',.4),g);const b=add(new T.SphereGeometry(.22,14,10),lit(c,1.6),g,x*.93,3.5,z*.93,0);glow(c,3,g,x*.93,3.5,z*.93,.5);anim.push(t=>b.position.y=3.5+Math.sin(t*1.5+i)*.05)}}
 {const[x,z]=Q.world(0,12.4),o=Q.world(0,11.4);K.doors.push({L:Q.L,x,z,y:Q.DECK,fx:x-o[0],fz:z-o[1]})}
 return{boards}}

/* Drawing. H: {P, at, Net, body(), tone, noise, toast, panel, touch, start(face), leave()}
   A mark is one piece of a line: [id, when, flower, tool, colour, size, pattern, points, 1 if undone]. Points are 4 letters each (shared/net.js checks them all).
   The picture is every mark in the order of "when", so all screens end up the same whatever order the marks arrive in.
   While you draw, your last few marks travel with your position (d). All of them are also in a second room, "art", for people who come later.
   When somebody leaves, one of the others looks after their marks. Each browser also keeps the pictures of its last few rooms. */
const MARK={RUB:3,WIPE:4,ABC:'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-'};
function makeArt(H){const{P,at,Net,tone,noise,toast}=H,M=P.art,W=ART.W,HH=ART.H,T=THREE,KEEP='far-out-art',ABC=MARK.ABC,NUM=Object.fromEntries([...ABC].map((c,i)=>[c,i]));
 let now=null,spot=null,tool=0,ink=2,size=1,pat=0,line=null,beat=0,sure=0,idle=0,started=false,seq=0;const who=Math.random().toString(36).slice(2,7).padEnd(5,'a'),tools=['Brush','Glow','Spores','Rub out'],sizes=['Thin','Medium','Thick'],pats=['One line','Mirror','Flower'];
 const code=(x,y)=>{const f=v=>{const n=Math.max(0,Math.min(4095,Math.round((v+.125)/1.25*4095)));return ABC[n>>6]+ABC[n&63]};return f(x/W)+f(y/HH)},points=(s,i=0)=>{const L=[];for(;i<s.length;i+=4)L.push([((NUM[s[i]]*64+NUM[s[i+1]])/4095*1.25-.125)*W,((NUM[s[i+2]]*64+NUM[s[i+3]])/4095*1.25-.125)*HH]);return L};
 // ---- what is under the paint
 const backs=EASELS.map((E,i)=>{const c=document.createElement('canvas');c.width=W;c.height=HH;const x=c.getContext('2d'),g=x.createRadialGradient(W/2,HH/2,40,W/2,HH/2,W*.62);g.addColorStop(0,E.back[0]);g.addColorStop(1,E.back[1]);x.fillStyle=g;x.fillRect(0,0,W,HH);x.strokeStyle=E.vein;x.lineCap='round';for(let k=0;k<22;k++){const a=k/22*Math.PI*2;x.globalAlpha=.4;x.lineWidth=2.5;x.beginPath();x.moveTo(W/2+Math.cos(a)*300,HH/2+Math.sin(a)*225);x.quadraticCurveTo(W/2+Math.cos(a+.1)*420,HH/2+Math.sin(a+.1)*320,W/2+Math.cos(a+.05)*640,HH/2+Math.sin(a+.05)*480);x.stroke()}if(E.dark){x.fillStyle='#cdbcff';for(let k=0;k<70;k++){x.globalAlpha=.15+.3*h2(k,3);x.beginPath();x.arc(h2(k,1)*W,h2(k,2)*HH,.8+h2(k,4)*1.4,0,7);x.fill()}}return c});
 const F=EASELS.map((E,i)=>{const x=M.boards[i].cv.getContext('2d');x.drawImage(backs[i],0,0);x.lineCap=x.lineJoin='round';return{E,i,x,rub:x.createPattern(backs[i],'no-repeat'),marks:new Map,top:0,wiped:0,chars:0,again:false,fresh:false,wait:0}});
 // ---- painting one mark. from: how many of its points are on the canvas already
 const soft=new Map,halo=(c,r)=>{const k=c+'.'+r;if(!soft.has(k)){const e=document.createElement('canvas');e.width=e.height=r*2;const x=e.getContext('2d'),g=x.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,c+'ff');g.addColorStop(.45,c+'55');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,r*2,r*2);soft.set(k,e)}return soft.get(k)};
 const pale=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.3+178).toString(16).padStart(2,'0')).join('');
 const copies=n=>n==1?[(x,y)=>[x,y],(x,y)=>[W-x,y]]:n==2?Array.from({length:6},(_,i)=>{const c=Math.cos(i*Math.PI/3),s=Math.sin(i*Math.PI/3);return(x,y)=>[W/2+(x-W/2)*c-(y-HH/2)*s,HH/2+(x-W/2)*s+(y-HH/2)*c]}):[(x,y)=>[x,y]],COPY=[0,1,2].map(copies);
 const draw=(f,m)=>{const[id,,,tl,cl,sz,pt]=m.a,p=m.p,x=f.x,from=m.n;if(from>=p.length)return;const c=PAINTS[cl][1],w=ART.SIZE[sz],CP=COPY[pt];
  const path=(i0,wd,st)=>{x.lineWidth=wd;x.strokeStyle=st;for(const q of CP){x.beginPath();for(let i=i0;i<p.length;i++){if(i==0){const a=q(...p[0]);x.moveTo(...a);x.lineTo(a[0]+.01,a[1]);continue}const a=p[i-1],b=p[i],o=i>1?p[i-2]:a,s=q((o[0]+a[0])/2,(o[1]+a[1])/2),e=q((a[0]+b[0])/2,(a[1]+b[1])/2);if(i==i0)x.moveTo(...s);x.quadraticCurveTo(...q(...a),...e)}x.stroke()}};
  if(tl==0)path(from,w,c);else if(tl==MARK.RUB)path(from,w*1.7,f.rub);
  else{const r=Math.round(w*(tl==1?1.9:1.7)),gap=tl==1?r*.2:w*.45,dot=(a,b)=>{m.k++;if(tl==1){for(const q of CP){const[u,v]=q(a,b);x.drawImage(halo(c,r),u-r,v-r)}return}for(let j=0;j<3;j++){const t=h2(m.k*3+j,m.h)*6.283,d=r*Math.sqrt(h2(m.k*3+j,m.h+1.7)),R=w*(.05+.17*h2(m.k*3+j,m.h+5.1)**2)+1;for(const q of CP){const[u,v]=q(a+Math.cos(t)*d,b+Math.sin(t)*d);x.moveTo(u+R,v);x.arc(u,v,R,0,6.3)}}};
   if(tl==1){x.globalAlpha=.1;if(f.E.dark)x.globalCompositeOperation='lighter'}else{x.fillStyle=c;x.beginPath()}
   for(let i=from;i<p.length;i++){if(i==0){dot(...p[0]);if(tl==1)for(let j=0;j<4;j++)dot(...p[0]);continue}const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let u=gap-m.rest;while(u<=l){dot(a[0]+(b[0]-a[0])*u/l,a[1]+(b[1]-a[1])*u/l);u+=gap}m.rest=l-(u-gap)}
   if(tl==1){x.globalAlpha=1;x.globalCompositeOperation='source-over';path(Math.max(0,from-5),w*.5,pale(c))}else x.fill()}
  m.n=p.length;f.fresh=true};
 const repaint=f=>{f.again=false;f.wait=.25;f.x.drawImage(backs[f.i],0,0);const L=[...f.marks.values()].filter(m=>!m.a[8]&&m.a[3]!=MARK.WIPE).sort((a,b)=>a.a[1]-b.a[1]||(a.a[0]<b.a[0]?-1:1));f.top=0;for(const m of L){m.n=0;m.k=m.rest=0;draw(f,m);f.top=m.a[1]}f.fresh=true};
 // ---- a new or longer mark, from anywhere. Says whether anything changed.
 const add=a=>{const f=F[a[2]],id=a[0],m=f.marks.get(id);if(a[1]<=f.wiped&&!(m&&m.a[3]==MARK.WIPE))return false;
  if(a[3]==MARK.WIPE){if(m)return false;f.wiped=a[1];for(const[k,o]of f.marks)if(o.a[1]<a[1])f.marks.delete(k);f.chars=0;for(const o of f.marks.values())f.chars+=o.a[7].length;f.marks.set(id,{a,p:[],n:0});f.again=true;return true}
  if(!m){if(f.marks.size>=ART.MARKS*1.4||f.chars>ART.FULL*1.4)return false;const o={a,p:points(a[7]),n:0,k:0,rest:0,h:[...id].reduce((s,c)=>(s*31+c.charCodeAt(0))%997,7)};f.marks.set(id,o);f.chars+=a[7].length;if(!a[8]){if(a[1]>=f.top&&!f.again){f.top=a[1];draw(f,o)}else f.again=true}return true}
  if(m.a[8])return false;if(a[8]){f.chars-=m.a[7].length;m.a=[...m.a.slice(0,7),'',1];m.p=[];f.again=true;return true}
  if(a[7].length<=m.a[7].length)return false;f.chars+=a[7].length-m.a[7].length;m.p.push(...points(a[7],m.a[7].length));m.a=[...m.a.slice(0,7),a[7],0];if(!f.again){if(m.a[1]>=f.top)draw(f,m);else f.again=true}return true};
 const stamp=()=>Math.max(Date.now(),...F.map(f=>Math.max(f.top,f.wiped)+1)),fresh=()=>who+(seq++).toString(36);
 // ---- sharing
 let recent=[],room=null,held=new Map,seenP=new Map,due=0,last=-1e9,keepAt=0,clock=0;const mine=new Set;
 const live=()=>{const L=recent.map(id=>F.map(f=>f.marks.get(id)).find(Boolean)?.a).filter(Boolean),d=[...L.filter(a=>!a[7]).slice(-20),...L.filter(a=>a[7]).slice(-4)];Net.set({d:d.length?d:null})};
 const own=a=>{mine.add(a[0]);recent=recent.filter(i=>i!=a[0]).concat(a[0]).slice(-24);idle=4;add(a);live();changed()};
 const changed=()=>{keepAt=keepAt||clock+3;if(!due)due=Math.max(clock+4,last+15)};
 const ranks=()=>room?room.peers().map(p=>p.peer).sort():[];
 const share=()=>{due=0;last=clock;if(!room)return;const me=room.peers().find(p=>p.isMe)?.peer,L=ranks();let s=[];for(const f of F)for(const[id,m]of f.marks){let ok=mine.has(id);if(!ok){const by=L.filter(p=>p!=me&&held.get(p)?.has(id));ok=!by.length||by.every(p=>p>me)}if(ok)s.push(m.a)}while(s.length&&JSON.stringify(s).length>380000)s=s.slice(s.length/10|0||1);room.presence({s}).catch(()=>{})};
 const meet=({peers})=>{let news=false;const on=new Set;for(const q of peers){if(q.isMe||q.sameTab)continue;on.add(q.peer);const s=q.presence?.s;if(!Array.isArray(s)||seenP.get(q.peer)===s)continue;seenP.set(q.peer,s);const ids=new Set;for(const r of s.slice(0,ART.MARKS*4)){const a=Net.mark(r);if(a){ids.add(a[0]);if(add(a))news=true}}held.set(q.peer,ids);news=true}
  for(const p of[...held.keys()])if(!on.has(p)){held.delete(p);seenP.delete(p);news=true}
  // one after the other, so that only the first one takes over what nobody looks after
  if(news){const me=peers.find(p=>p.isMe)?.peer,r=Math.max(0,ranks().indexOf(me));due=due?Math.min(due,clock+2+r*2):clock+2+r*2;keepAt=keepAt||clock+3}};
 // ---- keeping the pictures in this browser
 const here=()=>window.ONLINE?.room||'alone',shelf=()=>{try{const s=JSON.parse(localStorage.getItem(KEEP));return Array.isArray(s)?s.filter(r=>r&&typeof r.c=='string'&&Array.isArray(r.s)):[]}catch{return[]}};
 const keep=()=>{keepAt=0;if(!started)return;const s=F.flatMap(f=>[...f.marks.values()].map(m=>m.a)),L=[{c:here(),s},...shelf().filter(r=>r.c!=here())].slice(0,4);while(L.length>1&&JSON.stringify(L).length>600000)L.pop();if(!s.length)L.shift();try{localStorage.setItem(KEEP,JSON.stringify(L))}catch{}};addEventListener('pagehide',()=>{if(keepAt)keep()});
 // ---- the panel
 const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),grp=(n,L,k,v)=>`<div class="${k}" role="group" aria-label="${n}">${L.map((t,i)=>`<button type="button" data-${k}="${i}" aria-pressed="${i==v}">${esc(t)}</button>`).join('')}</div>`;
 const panel=()=>{const e=H.panel;e.hidden=now==null;if(now==null){e.replaceChildren();return}
  e.innerHTML=`<div class="bt"><b>${EASELS[now].name}</b><button type="button" data-do="undo">Undo</button><button type="button" data-do="wipe">Wipe clean</button><button type="button" data-do="save">Save picture</button><button type="button" class="go" data-do="done">Done</button></div><div class="ink" role="group" aria-label="Colour">${PAINTS.map(([n,c],i)=>`<button type="button" data-ink="${i}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${i==ink}"></button>`).join('')}</div><div class="opt">${grp('Paint',tools,'tool',tool)}${grp('Size',sizes,'size',size)}${grp('Pattern',pats,'pat',pat)}</div>`};
 const press=(k,v)=>{for(const b of H.panel.querySelectorAll(`[data-${k}]`))b.setAttribute('aria-pressed',+b.dataset[k]==v)},wipeB=t=>{const b=H.panel.querySelector('[data-do=wipe]');if(b)b.textContent=t};
 const undoable=[];// your own lines, each a list of marks
 const undo=()=>{for(let i=undoable.length-1;i>=0;i--){const u=undoable[i];if(u.f!=now)continue;undoable.splice(i,1);const L=u.ids.map(id=>F[now].marks.get(id)).filter(m=>m&&!m.a[8]);if(!L.length)continue;for(const m of L)own([...m.a.slice(0,7),'',1]);tone(300,.18,.06,'triangle');return}toast('Nothing left to undo','',1500)};
 const wipe=()=>{if(sure<=0){sure=3;wipeB('Really wipe it?');return}sure=0;wipeB('Wipe clean');end();own([fresh(),stamp(),now,MARK.WIPE,0,0,0,'',0]);noise(.5,.12,1200)};
 const picture=()=>F[now].x.canvas.toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='far-out-'+EASELS[now??0].id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);toast('Picture saved','Look in your downloads',2200)},'image/png');
 H.panel.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d||now==null)return;if(d.ink){ink=+d.ink;press('ink',ink);if(tool==MARK.RUB){tool=0;press('tool',0)}}if(d.tool){tool=+d.tool;press('tool',tool)}if(d.size){size=+d.size;press('size',size)}if(d.pat){pat=+d.pat;press('pat',pat)}if(d.do=='undo')undo();if(d.do=='wipe')wipe();if(d.do=='save')picture();if(d.do=='done')stop()});
 // ---- drawing with the mouse, a finger or a pen
 const v3=new T.Vector3,inv=new T.Matrix4,ray=new T.Raycaster,v2=new T.Vector2,hit=(X,Y)=>{v2.set(X/innerWidth*2-1,1-Y/innerHeight*2);P.cam.updateMatrixWorld();ray.setFromCamera(v2,P.cam);const f=M.boards[now].face;inv.copy(f.matrixWorld).invert();const r=ray.ray.applyMatrix4(inv);if(Math.abs(r.direction.z)<1e-4)return null;const k=-r.origin.z/r.direction.z;if(k<0)return null;return[(( r.origin.x+r.direction.x*k)/ART.w+.5)*W,(.5-(r.origin.y+r.direction.y*k)/ART.h)*HH]};
 const begin=p=>{const f=F[now];if(f.marks.size>=ART.MARKS||f.chars>ART.FULL){toast('This flower is full','Wipe it clean, or draw on another one',3200);return false}line.a=[fresh(),stamp(),now,tool,ink,size,pat,code(...p),0];line.p=p;line.u.ids.push(line.a[0]);own(line.a);return true};
 const more=p=>{const l=line;if(Math.hypot(p[0]-l.p[0],p[1]-l.p[1])<(ART.SIZE[size]<10?4:6))return;l.p=p;beat=1;l.a=[...l.a.slice(0,7),l.a[7]+code(...p),0];own(l.a);if(l.a[7].length>=ART.PIECE*4){own([...l.a.slice(0,7),l.a[7]+code(...p),0]);if(!begin(p))line=null}};
 const end=()=>{if(!line)return;const l=line;line=null;if(l.a[7].length>4)own([...l.a.slice(0,7),l.a[7]+l.a[7].slice(-4),0])};
 const stop=()=>{if(now==null)return;end();now=null;sure=0;panel();H.body().pose('');H.leave()};
 const free=i=>{const B=M.boards[i].spots;return B.find(s=>![...Net.peers.values()].some(q=>q.p[6]==7&&Math.hypot(q.p[0]-s.x,q.p[2]-s.z)<.7))||B[Math.random()*4|0]};
 // ---- the view while drawing: straight at the flower, in the part of the screen the panel leaves free
 const q0=new T.Quaternion,m4=new T.Matrix4,cx=new T.Vector3,cy=new T.Vector3,cz=new T.Vector3,to=new T.Vector3;let near=0,shy=1;
 return{get on(){return now!=null},get code(){return now!=null?[7,now]:[0,0]},get busy(){return!!line},stop,F,share,
  begin(){started=true;for(const r of shelf())if(r.c==here())for(const s of r.s){const a=Net.mark(s);if(a)add(a)}due=clock+3;
   (window.ONLINE||window.claude?.use&&window.claude)?.use('room').then(r=>r?.join('art')).then(r=>{if(!r)return;room=r;r.onPeers(meet)}).catch(()=>{})},
  near(){if(now!=null||at.y>STUDIO.DECK+1.2)return null;for(const[i,b]of M.boards.entries())if(Math.hypot(at.x-b.front[0],at.z-b.front[1])<2.7)return{text:'Draw on the '+EASELS[i].name.toLowerCase(),go(){now=i;spot=free(i);at.set(spot.x,STUDIO.DECK,spot.z);H.start(spot.face);panel()}};return null},
  key(k,e){if(now==null)return false;if(k=='escape')stop();else if(k=='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();undo()}return true},
  down(e){if(now==null)return false;if(line||e.button>0)return true;const p=hit(e.clientX,e.clientY);if(!p||p[0]<0||p[1]<0||p[0]>W||p[1]>HH)return true;line={id:e.pointerId,u:{f:now,ids:[]}};if(!begin(p)){line=null;return true}undoable.push(line.u);beat=1;try{e.target.setPointerCapture(e.pointerId)}catch{}tone(260+ink*45,.25,.05,'triangle');if(tool==2)noise(.2,.05,2400);return true},
  move(e){if(now==null)return false;if(line&&line.id==e.pointerId){const L=e.getCoalescedEvents?.();for(const o of L?.length?L:[e]){const p=line&&hit(o.clientX,o.clientY);if(p)more(p)}}return true},
  up(e){if(line&&line.id==e.pointerId)end()},
  // what a friend is drawing right now
  heard:new Map,hear(id,d,name){if(this.heard.get(id)===d)return false;this.heard.set(id,d);let n=false;for(const a of d||[])if(add(a)){n=true;if(a[3]==MARK.WIPE&&near<60&&started)toast(name+' wiped the '+EASELS[a[2]].name.toLowerCase(),'',2600)}if(n)keepAt=keepAt||clock+3;return n},
  forget(id){this.heard.delete(id)},
  // somebody standing between you and the flower would be in the way
  hides(x,z){if(now==null)return false;const b=M.boards[now];M.boards[now].face.getWorldPosition(to);const c=P.cam.position,dx=to.x-c.x,dz=to.z-c.z,l=Math.hypot(dx,dz),u=((x-c.x)*dx+(z-c.z)*dz)/l,s=Math.abs((x-c.x)*dz-(z-c.z)*dx)/l;return u>-1&&u<l-.3&&s<2.6*Math.max(0,u)/l+.35},
  step(dt){beat=Math.max(0,beat-dt*2.5);const b=H.body();/* two people who arrive together: one of them moves over */if((shy-=dt)<0){shy=1;for(const[id,q]of Net.peers)if(id<Net.self&&q.p[6]==7&&Math.hypot(q.p[0]-spot.x,q.p[2]-spot.z)<.5){spot=free(now);break}}at.set(spot.x,STUDIO.DECK,spot.z);b.pose('draw',beat);b.g.position.copy(at);b.g.rotation.set(0,spot.face,0);b.tick(dt,0)},
  view(dt){if(now==null)return false;const cam=P.cam,f=M.boards[now].face,r=H.panel.getBoundingClientRect(),iw=innerWidth,ih=innerHeight,side=r.height>ih*.6&&r.width<iw*.7;f.matrixWorld.extractBasis(cx,cy,cz);f.getWorldPosition(to);
   const x0=side?r.right+10:12,x1=iw-12,y0=side?56:62,y1=side?ih-10:r.top-10,t=Math.tan(26*Math.PI/180),D=Math.min(16,Math.max(ART.h*1.08/(2*t*Math.max(.15,(y1-y0)/ih)),ART.w*1.06/(2*t*iw/ih*Math.max(.2,(x1-x0)/iw)))),px=2*D*t/ih;
   to.addScaledVector(cz,D).addScaledVector(cx,-((x0+x1)/2-iw/2)*px).addScaledVector(cy,((y0+y1)/2-ih/2)*px);const k=1-Math.exp(-dt*7);cam.position.lerp(to,k);q0.setFromRotationMatrix(m4.makeBasis(cx,cy,cz));cam.quaternion.slerp(q0,k);if(Math.abs(cam.fov-52)>.01){cam.fov=52;cam.updateProjectionMatrix()}return true},
  away(dt){clock+=dt;if(due&&clock>due&&started)share();if(keepAt&&clock>keepAt)keep()},
  tick(dt){this.away(dt);near=Math.hypot(at.x-STUDIO.L.at[0],at.z-STUDIO.L.at[1]);if(sure>0&&(sure-=dt)<=0)wipeB('Wipe clean');if(!line&&idle>0&&(idle-=dt)<=0){recent=[];live()}
   for(const f of F){f.wait-=dt;if(near<90){if(f.again&&f.wait<=0)repaint(f);if(f.fresh){f.fresh=false;M.boards[f.i].tx.needsUpdate=true}}}}}}
