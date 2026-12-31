// The game: walking, choosing, the time bar, the cards, saving.
(()=>{
const $=i=>document.getElementById(i),PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search);
if(touch)document.body.classList.add('touch');
let W;try{W=makeWorld($('gl'))}catch(e){$('start').innerHTML='<h1>History Lab</h1><p>This browser can’t show 3D right now. Try Chrome or Edge on a laptop, or turn on hardware acceleration in the browser settings.</p>';return}
const T=THREE,{cam,sc,R}=W;
// ---- saving
const S={e:0,max:0,ch:{},skin:0,coat:1,snd:1,wins:0,best:0};try{Object.assign(S,JSON.parse(localStorage.getItem('historylab2')||'{}'))}catch{}S.max=clamp(S.max|0,0,EVENTS.length-1);S.e=clamp(S.e|0,0,S.max);
let F=null,push=()=>{},told='';// F: playing with friends (friends.js). While you are with them your own history is left alone
const store=()=>{const o=F?.own||S;try{localStorage.setItem('historylab2',JSON.stringify(o))}catch{}push();const n={wins:(F?.own||S).wins|0,best:(F?.own||S).best|0,events:Object.keys((F?.own||S).ch).length},j=JSON.stringify(n);if(window.Player?.me.signedIn&&j!=told){told=j;Player.publish('history',n).catch(()=>told='')}},save=()=>{if(!F?.away)store()};
// ---- years
const NOW=new Date().getFullYear();
function yearOf(s){let m;if(/^today/i.test(s))return NOW;if(m=s.match(/([\d.,]+) million years ago/))return-m[1].replace(/,/g,'')*1e6;if(m=s.match(/([\d,]+) years ago/))return-m[1].replace(/,/g,'')+NOW;if(m=s.match(/([\d,]+) BCE/))return-m[1].replace(/,/g,'');if(m=s.match(/(\d{1,4})/))return+m[1];return null}
const nice=y=>{if(y<-1e6)return`${(y/-1e6).toFixed(y<-1e7?0:1)} million years ago`;if(y<-12000)return`${(Math.round(-y/1000)*1000).toLocaleString('en')} years ago`;y=Math.round(y);return y<0?`${-y} BCE`:y<1000?`${y} CE`:''+y};
const between=(a,b,k)=>{const A=NOW+400-a,B=NOW+400-b;return A>20000?NOW+400-Math.exp(Math.log(A)+(Math.log(Math.max(1,B))-Math.log(A))*k):a+(b-a)*k};
const short=s=>s.replace(/^About /,'').replace(' million years ago','M years ago').replace('000 years ago','000 years ago');
// ---- sound: a soft hum and small bells made in the browser
let AC,mg,hum;const snd=()=>{if(AC||!S.snd)return;try{AC=new(window.AudioContext||webkitAudioContext);mg=AC.createGain();mg.gain.value=.5;mg.connect(AC.destination);hum=AC.createGain();hum.gain.value=.05;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.connect(hum);hum.connect(mg);for(const q of[110,164.8,220.6,277.2]){const o=AC.createOscillator();o.type='triangle';o.frequency.value=q;o.connect(f);o.start()}}catch{AC=null}};
const tone=(f,d=.4,v=.12,type='sine',w=0,to=0)=>{if(!AC||!S.snd)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.05)};
for(const n of['pointerdown','keydown'])addEventListener(n,()=>{snd();if(AC?.state=='suspended')AC.resume()},true);
const chime=()=>[523,659,784].forEach((f,i)=>tone(f,.6,.07,'sine',i*.07)),whoosh=()=>{tone(140,.7,.1,'sawtooth',0,620);tone(880,.6,.05,'sine',.25)},grand=()=>[262,330,392,523,659,784].forEach((f,i)=>tone(f,1.3,.08,'triangle',i*.09));
// ---- the player
let me;const P={x:0,y:0,z:15,vy:0,h:PI,sp:0,air:false};const INSIDE=!!window.LAB?.inside,look0=()=>{if(INSIDE)try{const l=JSON.parse(localStorage.getItem('planet-jugaad')||'{}').look;if(l)return cleanLook(l)}catch{}return cleanLook({skin:S.skin,coat:S.coat,trim:S.coat==2?1:2,hat:2})};
const dress=()=>{if(me){sc.remove(me.g);me.dispose()}me=makeAlien(look0());me.g.traverse(o=>{if(o.isMesh)o.castShadow=true});sc.add(me.g)};
// ---- the globe above the road
const globe=makeGlobe();globe.g.traverse(o=>{if(o.material)o.material.fog=false});globe.g.scale.setScalar(.001);sc.add(globe.g);let gl={L:[],spec:null,lon:null,lat:0},gs=0,world=false,gYaw=0,gTilt=0;
// ---- the chapter: one event, three choices, four later moments
let rc=null,ev,pick=null,zones=[],stages=[],rings=[],gates=[],peds=[],bub,cur=-1,near=-1,open=null,left=false,rise=0,glide=null,portal=0,started=false,cut=1,busy=false,shown=new Set,lastCard='';
const OUT=4*SPACE+27,over=$('over'),stops=()=>pick==null?[]:ev.opts[pick].stops,scene=k=>k==0?ev.scene:stops()[k-1][3],STAGE=[[-8,-10],[0,-14],[8,-10]],dateOf=k=>k==0?ev.date:stops()[k-1][0],real=()=>pick===0;
// the real one is not always on the same stage
const order=n=>[[0,1,2],[1,0,2],[1,2,0]][(n*7+3)%3];
const el=(tag,cls,html)=>{const d=document.createElement(tag);d.className=cls;if(html!=null)d.innerHTML=html;over.append(d);return d},esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function clearLater(){for(let k=1;k<5;k++)if(zones[k]){zones[k].drop();zones[k]=null}for(const r of rings)sc.remove(r);rings=[];gates.forEach(g=>g.d.remove());gates=[];W.clearMarks();shown=new Set([0])}
function load(i,z=8,quiz=null){ev=EVENTS[i];rc=quiz;near=-1;if(!rc){S.e=i;S.max=Math.max(S.max,i);save()}pick=rc?null:S.ch[ev.n]??null;clearLater();if(zones[0])zones[0].drop();stages.forEach(s=>s.drop());peds.forEach(p=>p.remove());zones=[W.zone(0,ev.scene,[...STAGE.map(s=>[s[0],s[1],3.4]),[0,8,3.4],[-4,-3,2.6],[4,-3,2.6],[0,-4,3]])];
 const ord=rc?[0,1,2]:order(ev.n);stages=STAGE.map((s,j)=>{const o=ord[j],q=W.stage(s[0],s[1],(rc||ev.opts)[o].icon,!rc&&o==0);q.o=o;return q});
 peds=stages.map(s=>{const b=el('button','ped cut',rc?`<b>${esc(rc[s.o].title)}</b>`:`<small>${s.o==0?'What really happened':'What if'}</small><b>${esc(ev.opts[s.o].title)}</b>`);b.onclick=()=>{if(!rc)openPick(s.o)};return b});
 bub=bub||el('div','bub');Object.assign(P,{x:0,y:0,z,vy:0,h:PI});yaw=0;pitch=.2;glide=null;rise=0;left=true;cur=-1;open=null;$('pick').hidden=true;lastCard='';cut=pick==null?1:0;if(pick!=null)after();ticks();who();W.yearMark(0,short(ev.date))}
function after(){for(let k=1;k<5;k++){const g=W.ringAt(-(k-.5)*SPACE);rings.push(g);gates.push({d:el('div','gate',esc(short(dateOf(k)))),z:-(k-.5)*SPACE});W.yearMark(k,short(dateOf(k)))}rings.push(W.ringAt(-OUT,true));const n=EVENTS[S.e+1];gates.push({d:el('div','gate',n?`Next event<br>${esc(short(n.date))}`:'See your history'),z:-OUT});shown=new Set([0])}
function choose(o,all){S.ch[ev.n]=o;save();pick=o;clearLater();after();closePick();left=false;const s=stages.find(s=>s.o==o);W.burst(s.x,2,s.z);grand();me.play('cheer',2.4);toast(all?ev.opts[o].title:o==0?'You kept history as it was':'You changed history',all?'That is what most of you chose. Walk ahead':'Walk ahead to see what happens');ticks();cur=-1;lastCard='';who();ped()}
const ped=()=>peds.forEach((p,i)=>p.classList.toggle('on',stages[i].o===pick));
function openPick(o){if(world||rc||F?.watching)return;snd();open=o;const q=ev.opts[o];const d=$('pick');d.innerHTML=`<p class="hint">${o==0?'What really happened':'What if'}</p><h3>${esc(q.title)}</h3><p>${esc(q.line)}</p><button class="go">${pick===o?'Walk ahead':F?.on?'Vote for this':'Choose this'}</button>`;d.querySelector('.go').onclick=()=>{if(pick===o){closePick();step(1)}else if(F?.on){closePick();F.vote(o)}else choose(o)};d.hidden=false;tone(620,.25,.07)}
const closePick=()=>{open=null;$('pick').hidden=true};
const who=()=>{$('who').textContent=`Event ${S.e+1} of ${EVENTS.length}`};
let tt;const toast=(a,b='',ms=2300)=>{const t=$('toast');t.style.opacity=1;t.innerHTML=esc(a)+(b?`<small>${esc(b)}</small>`:'');clearTimeout(tt);tt=setTimeout(()=>t.style.opacity=0,ms)};
// ---- the card for the moment you stand in
function card(k){const key=ev.n+'/'+pick+'/'+k;if(key==lastCard)return;lastCard=key;const c=$('card');c.hidden=false;if(k==0){c.innerHTML=`<div class="when">${esc(ev.date)}<span>${esc(ev.place)}</span></div><h3>${esc(ev.title)}</h3><p>${esc(ev.intro)}</p><p class="hint">${pick==null?'What should happen? Walk up to a stage, or '+(touch?'tap':'click')+' one.':`You chose: ${esc(ev.opts[pick].title)}. You can pick another one here.`}</p>`}
 else{const s=stops()[k-1],say=/^\(/.test(s[4]||'')?s[4].slice(1,-1):'',fut=k==4;c.innerHTML=`<div class="when">${esc(s[0])}<span>${fut?'A guess about the future':real()?'Real history':'What if'}</span></div><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p>${say?`<p class="hint">${esc(say)}</p>`:''}${fut?`<div class="row"><button class="go" data-a="next">${EVENTS[S.e+1]?'Next event':'See your history'}</button><button data-a="again">Change your choice</button></div>`:''}`;const n=c.querySelector('[data-a=next]');if(n){n.onclick=()=>leave();c.querySelector('[data-a=again]').onclick=()=>again()}}c.scrollTop=0}
const again=()=>{left=true;go(0);toast('Pick another one','',1700)};
// ---- the time bar
function ticks(){const h=[ev.date,...(pick==null?['','Today','Future']:stops().map(s=>s[0]))],p=pick==null?[0,1/3,2/3,1]:[0,.25,.5,.75,1];$('ticks').innerHTML=(pick==null?[ev.date,'?','Today','Future']:h).map((d,i)=>`<span class="${i&&pick==null?'lock':''}" style="left:${p[i]*100}%">${esc(short(d))}</span>`).join('');$('scrub').disabled=false}
const scrub=$('scrub');let drag=false;scrub.oninput=()=>{drag=true;const v=+scrub.value/1000;if(pick==null){scrub.value=0;toast('Choose one first','Then time can move on',1500);drag=false;return}P.z=-v*SPACE+(v<.02?4:0);P.x*=.8;P.y=0;P.h=PI;glide=null;yaw*=.8;left=left||v>.6};scrub.onchange=()=>{drag=false;if(pick!=null)go(Math.round(+scrub.value/1000))};scrub.onpointerup=()=>{drag=false;setTimeout(()=>c.focus({preventScroll:true}))};scrub.onkeydown=e=>{if(/Arrow/.test(e.key)){e.preventDefault();e.stopPropagation();step(/Right|Up/.test(e.key)?1:-1)}};
const go=k=>{glide={z:k==0?5:-k*SPACE+4,k}};const step=d=>{snd();const k=(glide?glide.k:clamp(Math.round(-P.z/SPACE),0,4))+d;if(pick==null){if(d>0){toast('Choose one of the three','',1500);if(P.z>2)go(0)}return}if(k<0)return;if(k>4)return leave();if(d<0&&k==0)left=true;go(k)};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
// ---- going through the portal to the next event
function wipe(a,b,sub,then){if(busy)return;busy=true;const w=$('wipe'),A=yearOf(a)??NOW,B=yearOf(b)??NOW;$('wp').textContent=sub;$('wt').textContent=short(a);w.classList.add('on');whoosh();const t0=performance.now(),D=calm?600:1700;const f=t=>{const k=clamp((t-t0-500)/D,0,1);if(k>=1){$('wt').textContent=short(b);then();setTimeout(()=>{w.classList.remove('on');busy=false;chime()},650);return}if(k>0)$('wt').textContent=nice(B<A?between(B,A,1-k*k*(3-2*k)):between(A,B,k));requestAnimationFrame(f)};requestAnimationFrame(f)}
function leave(){if(busy)return;if(F?.on&&F.portal())return;const n=EVENTS[S.e+1];if(!n){P.z=-OUT+12;glide=null;return finish()}setWorld(false);wipe(dateOf(4),n.date,n.title,()=>load(S.e+1))}
const travel=i=>{setWorld(false);wipe(ev.date,EVENTS[i].date,EVENTS[i].title,()=>load(i))},jump2=i=>{sheet(false);if(F?.on)return F.jump(i);setWorld(false);wipe(dateOf(clamp(cur,0,pick==null?0:4)),EVENTS[i].date,EVENTS[i].title,()=>load(i))};
// ---- lists
function sheet(on,html){const s=$('sheet');s.hidden=!on;$('eventsb').setAttribute('aria-pressed',on&&/^<h2>(All|Your)/.test(html));if(on)s.innerHTML=html;else F?.shut()}
function rows(){return`<ol>${EVENTS.map((e,i)=>{const c=S.ch[e.n],lock=i>S.max;return`<li><button data-i="${i}" ${lock?'disabled':''} aria-pressed="${i==S.e}"><b>${esc(e.title)}</b><span>${esc(e.date)}${c!=null?`. ${c==0?'You kept it':'You changed it'}: ${esc(e.opts[c].title)}`:lock?'':'. Not chosen yet'}</span></button></li>`}).join('')}</ol>`}
const wire=()=>{$('sheet').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>jump2(+b.dataset.i));const r=$('sheet').querySelector('[data-r]');if(r)r.onclick=()=>{S.ch={};S.max=0;save();jump2(0)}};
$('eventsb').onclick=()=>{if($('eventsb').getAttribute('aria-pressed')=='true')return sheet(false);F?.shut();closePick();sheet(true,`<h2>All ${EVENTS.length} events</h2><p class="note">New events open one at a time, in order. You can go back to any you have seen. The “what if” stories and everything in the future are guesses.</p>${rows()}`);wire();$('sheet').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'})};
function finish(){const c=Object.values(S.ch),k=c.filter(v=>v).length;sheet(true,`<h2>Your history</h2><p>You changed ${k} of ${EVENTS.length} events and kept ${c.length-k} as they were.</p>${rows()}${F?.away?'':'<button class="go" data-r>Start again from the beginning</button>'}`);wire();$('sheet').scrollTop=0;grand();W.burst(P.x,4,P.z-6)}
// ---- the world map
const mapFor=k=>{for(let i=k;i>0;i--){const m=stops()[i-1]?.[5];if(m)return m}return null};
function setWorld(on){world=on;document.body.classList.toggle('globe',on);$('worldb').setAttribute('aria-pressed',on);$('legend').hidden=!on;if(on){closePick();glide=null;gTilt=0;gYaw=0}}
$('worldb').onclick=()=>{snd();setWorld(!world);tone(world?520:390,.4,.08)};
function globeFor(k){const m=k>0?mapFor(k):null;$('worldb').hidden=!m;if(!m&&world)setWorld(false);if(m!=gl.spec){const r=globe.set(m);gl={...r,spec:m}}if(m){const d=dateOf(k);$('legend').innerHTML=`<h3>The world, ${esc(d.replace(/^Today/,'today'))}</h3><ul>${gl.L.map(p=>`<li><i style="--c:${p.col}"></i>${esc(p.name)}</li>`).join('')}</ul><p>${real()&&k<4?'A rough picture of who holds sway, not exact borders.':'A guess about who would hold sway.'} Drag to turn the globe.</p>`}}
$('snd').onclick=()=>{S.snd=S.snd?0:1;save();$('snd').setAttribute('aria-pressed',!!S.snd);snd();if(mg)mg.gain.value=S.snd?.5:0};$('snd').setAttribute('aria-pressed',!!S.snd);
// ---- keys, mouse and touch
const K={};let yaw=0,pitch=.2,look=null,base=null,stick=null,sx=0,sy=0,moveKey='';
const MOVE={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
addEventListener('keydown',e=>{if(!started||e.ctrlKey||e.metaKey||e.altKey)return;if(MOVE[e.code]){if(e.target.closest?.('#scrub'))return;e.preventDefault();if(!e.repeat){K[MOVE[e.code]]=1;base=yaw;glide=null}}else if(e.code.startsWith('Shift'))K.run=1;else if(e.code=='Space'&&!e.target.closest('button')){e.preventDefault();hop()}else if(e.code=='Enter'&&open!=null&&!e.target.closest('button'))$('pick').querySelector('.go').click();else if(e.code=='Escape'){sheet(false);setWorld(false);closePick()}else if(/^Digit[123]$/.test(e.code)&&cur==0){openPick(stages[+e.code[5]-1].o)}else if(e.code=='KeyM'&&!$('worldb').hidden)$('worldb').click();else if(e.code=='KeyQ')step(-1);else if(e.code=='KeyE')step(1)});
addEventListener('keyup',e=>{if(MOVE[e.code])K[MOVE[e.code]]=0;else if(e.code.startsWith('Shift'))K.run=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
const hop=()=>{if(!P.air&&!world){P.vy=9.4;P.air=true;tone(300,.25,.06,'sine',0,620)}};
const c=$('gl'),ray=new T.Raycaster;c.addEventListener('pointerdown',e=>{if(!started||look)return;look={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};try{c.setPointerCapture(e.pointerId)}catch{}c.focus({preventScroll:true})});
c.addEventListener('pointermove',e=>{if(!look||e.pointerId!=look.id)return;const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;look.m+=Math.abs(dx)+Math.abs(dy);const k=touch?.0062:.0044;if(world){gYaw+=dx*k*1.3;gTilt=clamp(gTilt+dy*k,-1.1,1.1)}else{yaw-=dx*k;pitch=clamp(pitch+dy*k*.8,-.32,1.15)}});
const up=e=>{if(!look||e.pointerId!=look.id)return;const tap=look.m<8;look=null;if(!tap||world||cur!=0||rise<.6)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);for(const s of stages)if(ray.intersectObject(s.g,true).length)return openPick(s.o)};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>look=null);
const st=$('stick'),sm=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}sx=x;sy=y;st.firstElementChild.style.transform=`translate(${x*34}px,${y*34}px)`};
st.addEventListener('pointerdown',e=>{stick=e.pointerId;base=yaw;glide=null;st.setPointerCapture(stick);sm(e)});st.addEventListener('pointermove',e=>{if(e.pointerId==stick)sm(e)});for(const n of['pointerup','pointercancel'])st.addEventListener(n,()=>{stick=null;sx=sy=0;st.firstElementChild.style.transform=''});$('jump').addEventListener('pointerdown',e=>{e.preventDefault();hop()});addEventListener('contextmenu',e=>{if(e.target==c||st.contains(e.target))e.preventDefault()});
// ---- start screen
const sws=(id,list,key)=>{list.forEach((h,i)=>{const b=document.createElement('button');b.className='sw';b.style.setProperty('--c',h);b.setAttribute('aria-label','Colour '+(i+1));b.setAttribute('aria-pressed',S[key]==i);b.onclick=()=>{S[key]=i;save();[...$(id).children].forEach((x,j)=>x.setAttribute('aria-pressed',i==j));dress()};$(id).append(b)})};sws('skins',SKINS.slice(0,8),'skin');sws('coats',COATS.slice(0,8),'coat');
if(S.max>0||Object.keys(S.ch).length)$('go').textContent=`Carry on, event ${S.e+1}`;$('how').textContent=touch?'Left stick to walk, drag to look around, or drag the time bar at the bottom.':'W A S D or arrow keys to walk, drag to look around, Shift to run, Space to jump. Or drag the time bar at the bottom.';
const begin=()=>{if(started)return;document.body.classList.add('play');started=true;P.z=8;yaw=0;pitch=.2;snd();chime();cur=-1;c.focus({preventScroll:true})};$('go').onclick=begin;
// ---- every frame
const v=new T.Vector3,cp=new T.Vector3(0,4,22),ct=new T.Vector3,tp=new T.Vector3;let time=0,first=true;
const place=(d,x,y,z,edge)=>{v.set(x,y,z).project(cam);const ok=v.z<1&&Math.abs(v.x)<(edge?1.25:1.1)&&Math.abs(v.y)<1.3;let X=(v.x+1)/2*innerWidth,Y=(1-v.y)/2*innerHeight;if(ok&&edge){const w=d.offsetWidth/2+6;X=clamp(X,w,innerWidth-w);Y=Math.max(Y,d.offsetHeight+58)}d.style.display=ok?'':'none';if(ok)d.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;return ok};
const ground=(x,z)=>{const p=-z/SPACE,k=Math.max(0,Math.round(p)),q=zones[k];if(Math.abs(x)<2.3)return .04;if(!q||q.env.g!='sea')return 0;const zc=-k*SPACE;return Math.hypot(x,z-zc)<13.2?-.03:-.85};
function tick(dt){time+=dt;W.U.t.value=time;const seq=started&&!busy;
 // walking
 let mx=0,mz=0;if(seq&&!world&&!G.hold&&!F?.watching){mx=(K.r?1:0)-(K.l?1:0)+sx;mz=(K.d?1:0)-(K.u?1:0)+sy}let l=Math.hypot(mx,mz),want=0;
 if(l>.12){const k=Math.min(1,l),a=Math.atan2(mx/l,mz/l)+(base??yaw),wade=ground(P.x,P.z)<-.5;want=(K.run||rc?13:8.4)*k*(wade?.6:1);P.x+=Math.sin(a)*want*dt;P.z+=Math.cos(a)*want*dt;let e=a-P.h;e=Math.atan2(Math.sin(e),Math.cos(e));P.h+=e*Math.min(1,dt*12);glide=null}
 else if(glide&&seq){const dz=glide.z-P.z,s=Math.min(30,Math.abs(dz)*2.2+3)*dt;P.x+=(0-P.x)*Math.min(1,dt*2.5);if(Math.abs(P.x)>1&&zones[0]&&cur==0&&Math.abs(P.z)<30){}want=Math.min(12,Math.abs(dz)*1.4+2);let e=(dz<0?PI:0)-P.h;e=Math.atan2(Math.sin(e),Math.cos(e));P.h+=e*Math.min(1,dt*9);let y=Math.atan2(Math.sin(yaw),Math.cos(yaw));yaw=look?yaw:y*(1-Math.min(1,dt*2.5));if(Math.abs(dz)<=s){P.z=glide.z;glide=null;P.h=PI;want=0}else P.z+=Math.sign(dz)*s}
 // things you bump into
 if(!glide&&!drag&&seq){const k=clamp(Math.round(-P.z/SPACE),0,4);for(const q of zones[k]?.up>.6?zones[k].solid:[]){const dx=P.x-q.x,dz=P.z-q.z,r=q.r+.45,d=Math.hypot(dx,dz);if(d<r&&d>.001&&P.y<2.4){P.x+=dx/d*(r-d);P.z+=dz/d*(r-d)}}if(k==0&&rise>.5)for(const s of stages){const dx=P.x-s.x,dz=P.z-s.z,d=Math.hypot(dx,dz);if(d<3.7&&d>.001){P.x+=dx/d*(3.7-d);P.z+=dz/d*(3.7-d)}}}
 P.x=clamp(P.x,-26,26);P.z=Math.min(P.z,24);if(pick==null&&P.z<-17.6){P.z=-17.6;if(want&&!rc&&Math.random()<dt*2)toast('Choose one of the three first','',1500)}if(pick!=null&&P.z<-OUT){if(seq&&Math.abs(P.x)<4.6&&!glide&&!drag){leave()}P.z=-OUT-.01+.02}
 const gy=ground(P.x,P.z);if(P.air){P.vy-=24*dt;P.y+=P.vy*dt;if(P.y<=gy){P.y=gy;P.air=false;P.vy=0}}else P.y+=(gy-P.y)*Math.min(1,dt*14);{const e=F?.eye;if(e){P.x=e.x;P.y=e.y;P.z=e.z;P.h=e.h;want=e.sp}}P.sp=want;me.g.position.set(P.x,P.y,P.z);me.g.rotation.y=P.h;me.tick(dt,want,P.air);
 // where in time you are
 const p=clamp(-P.z/SPACE,0,4),a=Math.min(3,Math.floor(p)),f=clamp((p-a-.32)/.36,0,1),k=f*f*(3-2*f),n=pick==null?0:Math.round(p);if(p>.6)left=true;
 const ea=W.env0(scene(pick==null?0:a)),eb=W.env0(scene(pick==null?0:a+1));W.look(ea,eb,pick==null?0:k,P.x,P.z,dt);W.waves(time,P.z);
 if(pick!=null)for(let i=1;i<5;i++)if(!zones[i]&&Math.abs(p-i)<1.35)zones[i]=W.zone(i,scene(i));
 for(const q of zones)if(q){q.build(q.k==n||first?3:1);q.tick(calm?dt*9:dt,time,Math.abs(p-q.k)<(q.up>.5?.8:.66)||(q.k==0&&pick==null),P.x,P.z)}
 // stages, curtain, rings
 const showS=pick==null||left;rise+=((showS&&p<.7?1:0)-rise)*Math.min(1,dt*3);for(const[i,s]of stages.entries()){s.g.visible=rise>.02;s.g.position.y=(rise-1)*4.5;s.g.scale.setScalar(Math.max(.01,Math.min(1,rise*1.05))*1.6);s.d.rotation.y=time*.55+i;const hot=open===s.o;s.d.position.y=.7+(hot?.12+Math.sin(time*4)*.06:0);const vis=seq&&rise>.7&&p<.45&&!world&&place(peds[i],s.x,4.7,s.z,1);if(!vis)peds[i].style.display='none'}
 const Q=peds.filter(b=>b.style.display!='none');if(Q.length==3&&!world){const w=Q.map(b=>b.offsetWidth),x=Q.map(b=>+b.style.transform.match(/\((-?[\d.]+)/)[1]),y=Q.map(b=>+b.style.transform.match(/, ?(-?[\d.]+)/)[1]),I=[0,1,2].sort((a,b)=>x[a]-x[b]),[l,m,r]=I,g=5,X=clamp(x[m],w[l]+w[m]/2+g*2,innerWidth-w[r]-w[m]/2-g*2);if(Math.abs(y[l]-y[m])<70)x[l]=Math.min(x[l],X-(w[m]+w[l])/2-g),x[r]=Math.max(x[r],X+(w[m]+w[r])/2+g),x[m]=X,I.forEach(i=>Q[i].style.transform=`translate(${x[i].toFixed(1)}px,${y[i].toFixed(1)}px)`)}
 cut+=((pick==null?1:0)-cut)*Math.min(1,dt*2.2);W.curtain.visible=cut>.02;W.curtain.material.uniforms.o.value=cut;W.curtain.position.y=8*cut;
 for(const g of gates){const d=P.z-g.z,o=d>1&&d<35&&seq&&!world&&d>-2;if(o)o&&place(g.d,0,g.z==-OUT?3.4:3.6,g.z);else g.d.style.display='none'}
 W.sparks(dt);
 // stage in reach
 if(seq&&rise>.7&&n==0&&!world&&$('sheet').hidden){let b=-1,bd=5.6;stages.forEach((s,i)=>{const d=Math.hypot(P.x-s.x,P.z-s.z);if(d<bd){bd=d;b=i}});if(rc){if(b>=0&&bd<4.4)F.touch(stages[b].o)}else if(b!=near){if(near>=0&&open===stages[near].o)closePick();near=b;if(b>=0&&want)openPick(stages[b].o)}}else if(n>0&&open!=null)closePick();
 // a new moment
 if(seq&&!rc&&n!=cur&&(pick==null||Math.abs(p-n)<.44)){const was=cur;cur=n;card(n);globeFor(n);ped();if(was>=0||n){if(innerWidth>innerHeight)toast(short(dateOf(n)),'',1100);n>was?whoosh():chime()};const s=n&&stops()[n-1];bub.textContent=n&&s[4]&&!/^\(/.test(s[4])?s[4]:'';if(n&&!shown.has(n)&&!drag){shown.add(n);W.burst(P.x,1.5,P.z-9)}}
 if(cur==0&&!rc)card(0);
 const z=zones[cur],fp=z?.first||(z?.ready&&z.live.find(i=>!i.air)),show=seq&&cur>0&&bub.textContent&&fp&&z.up>.85&&!world&&Math.hypot(P.x-fp.x,P.z-z.z-fp.z)<24;if(!(show&&place(bub,fp.x,fp.y+Math.min(fp.h*fp.o.scale.y,5)+.35,z.z+fp.z,1)))bub.style.display='none';
 // time bar
 if(!drag)scrub.value=p*1000;$('fill').style.width=(pick==null?0:p/4*100)+'%';if(started){let y;if(pick==null||Math.abs(p-n)<.1)y=dateOf(n);else{const A=yearOf(dateOf(a)),B=yearOf(dateOf(a+1));y=nice(between(A,B,clamp((p-a-.1)/.8,0,1)))}y=short(y);if($('year').textContent!=y){$('year').textContent=y;[...$('ticks').children].forEach((t,i)=>t.classList.toggle('on',i==n))}}
 // globe
 const gm=cur>0&&gl.spec;gs+=((gm?1:0)-gs)*Math.min(1,dt*2.5);globe.g.visible=gs>.02;const gz=-Math.max(1,cur)*SPACE;tp.set(0,16.6,gz-37);if(gs<.05)globe.g.position.copy(tp);else globe.g.position.lerp(tp,Math.min(1,dt*2));globe.g.scale.setScalar(Math.max(.001,gs*5));globe.tick(dt);if(!world)gYaw=0;const ty=(gl.lon!=null?-gl.lon:-1.9)+gYaw+(world?0:Math.sin(time*.12)*.5);let ge=ty-globe.g.rotation.y;ge=world&&look?ge:Math.atan2(Math.sin(ge),Math.cos(ge));globe.g.rotation.y+=ge*Math.min(1,dt*(world&&look?20:3));globe.g.rotation.x+=((world?clamp(gl.lat*.6,-.6,.6)+gTilt:.12)-globe.g.rotation.x)*Math.min(1,dt*5);globe.g.rotation.order='XYZ';
 F?.tick(dt);
 // camera
 if(!started){const a=Math.sin(time*.12)*.28,m=innerWidth<innerHeight;P.x=0;P.z=8;P.h=.25;ct.set(m?0:-1.5,m?-2.2:1.7,6);tp.set(Math.sin(a)*7+(m?0:-1),m?1.5:2.6,8+Math.cos(a)*(m?8:6.4));cp.lerp(tp,first?1:dt*2);cam.position.copy(cp);cam.lookAt(ct)}
 else if(world){v.set(0,0,1);tp.copy(globe.g.position).add(v.set(innerWidth<innerHeight?0:-2,0,innerWidth<innerHeight?26:16));cp.lerp(tp,Math.min(1,dt*4));ct.lerp(v.copy(globe.g.position).add(tp.set(innerWidth<innerHeight?0:-2,innerWidth<innerHeight?-1:0,0)),Math.min(1,dt*4));cam.position.copy(cp);cam.lookAt(ct)}
 else{const m=innerWidth<innerHeight;let D=m?9.5:8.2;const kz=clamp(Math.round(-P.z/SPACE),0,4),cx=Math.cos(pitch);for(let d=3;d<=D;d+=.8){const x=P.x+Math.sin(yaw)*cx*d,zz=P.z+Math.cos(yaw)*cx*d;if((zones[kz]?.up>.6?zones[kz].solid:[]).some(q=>q.r>2.4&&Math.hypot(q.x-x,q.z-zz)<q.r+.5)){D=Math.max(2.6,d-.8);break}}camD+=(D-camD)*Math.min(1,dt*7);tp.set(P.x+Math.sin(yaw)*cx*camD,Math.max(.7,P.y+2.3+Math.sin(pitch)*camD),P.z+Math.cos(yaw)*cx*camD);v.set(P.x,P.y+2.3+(m?.9:.35),P.z);const q=Math.min(1,dt*(look?22:12));cp.lerp(tp,busy||first||cp.distanceTo(tp)>60?1:q);ct.lerp(v,busy||cp.distanceTo(tp)>60||ct.distanceTo(v)>60?1:Math.min(1,dt*18));cam.position.copy(cp);cam.lookAt(ct)}
 first=false}
let camD=8.2,last=0,slow=0,fast=0,frames=0;
function size(){W.size()}addEventListener('resize',size);
R.shadowMap.enabled=!touch;W.sun.castShadow=!touch;W.setRatio(Math.min(devicePixelRatio||1,touch?1.5:1.75));
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016),raw=t-last;last=t;if(document.hidden)return;tick(dt);R.render(sc,cam);
 // draw less if this computer is slow
 if(frames++>90&&raw<400){if(raw>30)slow++;else slow=Math.max(0,slow-.7);if(slow>70){slow=0;frames=0;if(W.ratio>1)W.setRatio(Math.max(1,W.ratio-.35));else if(R.shadowMap.enabled){W.sun.castShadow=false}else if(W.ratio>.7)W.setRatio(W.ratio-.15);if(!W.sun.castShadow)R.shadowMap.enabled=false}}}
dress();load(S.e);
// ---- saved with your name, so it is there on another computer too
const merge=d=>{if(!d||typeof d!='object')return;if(d.ch&&typeof d.ch=='object')for(const e of EVENTS){const v=d.ch[e.n];if((v===0||v===1||v===2)&&S.ch[e.n]==null)S.ch[e.n]=v}S.max=Math.max(S.max,clamp(d.max|0,0,EVENTS.length-1));S.wins=Math.max(S.wins|0,d.wins|0);S.best=Math.max(S.best|0,d.best|0)};
const G={$,esc,W,P,S,toast,place,tone,short,load,choose,travel,setWorld,sheet,store,grand,close:closePick,look:look0,OUT,hold:0,get me(){return me},get stages(){return stages},get peds(){return peds},get pick(){return pick},get busy(){return busy}};F=makeFriends(G);
if(window.Player?.sync&&INSIDE){push=Player.sync('history',{read(){const o=F?.own||S;return{e:o.e,max:o.max,ch:o.ch,wins:o.wins,best:o.best}},apply(d,replace){if(F.away)return;const fresh=!Object.keys(S.ch).length&&!S.max;if(replace)Object.assign(S,{e:0,max:0,ch:{},wins:0,best:0});merge(d);if(d&&(fresh||replace))S.e=clamp(d.e|0,0,S.max);store();if(replace||fresh||pick==null&&S.ch[ev.n]!=null)load(S.e)}});Player.onChange(m=>{if(m.signedIn)store()})}
if(INSIDE){document.documentElement.classList.add('planet');begin();$('worldb').hidden=true}tick(.016);R.render(sc,cam);window.LAB?.ready();F.invited();
window.HLG={F,G,P,S,get pick(){return pick},tick,load,choose,go,step,setWorld,render:()=>R.render(sc,cam),get zones(){return zones},get cur(){return cur},get info(){return R.info},set yaw(v){yaw=v},set pitch(v){pitch=v},scene:sc};
if(!/[?&]hold/.test(location.search))requestAnimationFrame(loop);
})();
