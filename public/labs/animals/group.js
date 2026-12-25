/* Battles for more than two people: a tournament (3 to 8 players) and two against two. Opened from friends.js.
   G is the game's own state and helpers, F what friends.js lends: slim, pick, pickList, setPick, setup, back.

   Everybody is in one match session (shared/match.js) and shares one object:
     K 'cup' or 'team', q the newest table I have seen
     an, r, tm      my animal, ready, my team. Before the start.
     b, m           which fight this is about and where I steer
     b, ...snap()   the whole fight, from whoever runs it: the first of the two in a tournament, the host in two against two
     R [b, side]    how the fight I ran ended
     T              the table, only from the host: who plays, what is decided, what happens now. The highest n wins.
   When the host leaves, the next player carries on from their own copy of the table. Losing your connection for longer than a few
   seconds counts as leaving. In a tournament the other animal then moves on; in two against two the partner fights on alone. */
const CUP=8,CUPTIME=150;
// All fights of a tournament, in playing order. A side is a seat number, or ['W', i] or ['L', i]: the winner or loser of fight i.
function cupPlan(n){const M=[],add=(r,a,b)=>M.push({r,a,b})-1,W=i=>['W',i],L=i=>['L',i];if(n==3){add('s',0,1);add('f',W(0),2);return M}
 const q=n-4,e=[];for(let i=0;i<q;i++)e[[0,2,1,3][i]]=W(add('q',i*2,i*2+1));let s=q*2;for(let i=0;i<4;i++)e[i]??=s++;const x=add('s',e[0],e[1]),y=add('s',e[2],e[3]);add('t',L(x),L(y));add('f',W(x),W(y));return M}
// The seat behind a side, or -1 while it isn't decided. res[i]: 0 or 1 for the side that won, +2 if nobody had to fight.
const cupSeat=(M,res,s)=>{while(Array.isArray(s)){const v=res[s[1]];if(v==null)return-1;const w=v&1;s=M[s[1]][(s[0]=='W')==!w?'a':'b']}return s};
const ROUND={q:'First round',s:'Semi-final',t:'Third place',f:'Final'};

function makeGroup(G,F){
 const{$,esc,D}=G;let S=null,eye=null,bar=null,kind='cup',T=null,ready=false,tm=-1,R=null,stops=[],timer=0,pets=new Map,seenN=-1,seenAt=0,shown='',fight=null,raw=null,lastSnap=0,html='',staged='',sure=0,listed=false,told='',msg='',counted='',castOf='',game=0;
 const N=(v,a,b,d=a)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.round(+v))):d,sess=()=>S||eye,on=()=>!!S||!!eye;
 // ---- the table, checked: it may come from another browser
 const table=t=>{if(!t||typeof t!='object'||!['lobby','next','fight','done'].includes(t.ph)||!Array.isArray(t.P)||t.P.length>CUP)return null;const P=t.P.map(p=>String(p).slice(0,20)),team=kind=='team';if(t.ph!='lobby'&&(team?P.length!=4:P.length<3))return null;
  const n=team?1:t.ph=='lobby'?0:cupPlan(P.length).length;return{n:N(t.n,0,1e9),g:N(t.g,0,9999),ph:t.ph,cur:N(t.cur,0,Math.max(0,n-1)),P,names:P.map((_,i)=>String(t.names?.[i]??'').slice(0,24)||'Guest'),out:(Array.isArray(t.out)?t.out:[]).slice(0,CUP).map(x=>N(x,0,7)),res:Array.from({length:n},(_,i)=>t.res?.[i]==null?null:N(t.res[i],0,3)),ar:BIOMES[t.ar]?t.ar:'',ev:t.ev?1:0}};
 const fresh=()=>({n:1,g:1,ph:'lobby',cur:0,P:[],names:[],out:[],res:[],ar:'',ev:1});
 const players=()=>sess()?.players()||[],outs=()=>new Set((T?.ph=='lobby'?[]:T?.out||[]).map(i=>T.P[i])),host=()=>{const o=outs();return players().find(p=>!o.has(p.peer))},boss=()=>!!S&&!!host()?.me;
 const seat=()=>S&&T?T.P.indexOf(S.me):-1,gone=i=>T.out.includes(i),nameAt=i=>i<0?'?':T.names[i],plan=()=>cupPlan(T.P.length),fid=()=>T.g*16+T.cur;
 const sides=m=>[cupSeat(plan(),T.res,m.a),cupSeat(plan(),T.res,m.b)];
 // who fights now, as seats: [red, blue] or [red, blue, red, blue]
 const cast=()=>kind=='team'?[0,1,2,3]:sides(plan()[T.cur]),runner=()=>kind=='team'?T.P.indexOf(host()?.peer):cast()[0];
 const change=f=>{T={...T,out:[...T.out],res:[...T.res]};f(T);T.n++;sync()};
 const share=()=>{if(!S)return;const o={K:kind,q:T?.n||0};if(R)o.R=R;if(boss())o.T=T;const c=F.pick();if(!fight||fight.role=='watch'){o.an=c?F.slim(c):null;o.r=ready?1:0;o.tm=tm}S.state(o)};

 // Teams before the start: whoever chose one stays there, the rest fill the emptier team in the order they joined.
 const teams=()=>{const L=players(),m=new Map,c=[0,0],put=(p,t)=>{m.set(p.peer,t);c[t]++};for(const p of L){const t=p.me?tm:p.state?.tm;if(t===0||t===1)put(p,t)}for(const p of L)if(!m.has(p.peer))put(p,c[1]<c[0]?1:0);return m};

 // ---- what the host decides
 function rule(){if(!T)T=fresh();
  if(T.ph=='lobby'){const L=players();if(!listed||L.length!=listed){listed=L.length;S.list({info:{k:kind,a:kind=='cup'?'Tournament':'2 v 2'}})}return}
  if(listed){listed=false;S.close()}
  const here=new Set(players().map(p=>p.peer)),left=T.P.map((_,i)=>i).filter(i=>!here.has(T.P[i])&&!gone(i));if(left.length){change(t=>t.out.push(...left));return}
  if(T.ph=='done')return;
  const wait=performance.now()-seenAt;
  if(kind=='team'){if(T.ph=='next'){if(wait>5000)change(t=>{t.ph='fight'});return}const w=result();if(w!=null)change(t=>{t.res=[w];t.ph='done'});return}
  // tournament
  const M=plan();if(T.res[T.cur]==null){const[a,b]=sides(M[T.cur]);if(gone(a)||gone(b)){won(gone(a)&&!gone(b)?3:2);return}if(T.ph=='next'){if(wait>(T.cur?8000:10000))change(t=>{t.ph='fight'});return}
   const w=result();if(w!=null)won(w);else if(performance.now()-Math.max(lastSnap,seenAt)>25000)won(3)/* the browser running the fight went quiet */}}
 const result=()=>{const p=players().find(p=>p.peer==T.P[runner()]),r=p?.me?R:p?.state?.R;return Array.isArray(r)&&r[0]===fid()?r[1]?1:0:null};
 const won=v=>change(t=>{t.res[t.cur]=v;if(t.cur+1<t.res.length){t.cur++;t.ph='next'}else t.ph='done'});
 function start(){const Q=teams(),L=players().map(p=>({p,st:p.me?{r:1}:p.state||{}})).filter(x=>x.st.r&&(x.p.me||pets.has(x.p.peer)));let P;
  if(kind=='team'){const t=[0,1].map(i=>L.filter(x=>Q.get(x.p.peer)==i));if(t.some(x=>x.length!=2))return;P=[t[0][0],t[1][0],t[0][1],t[1][1]]}else{if(L.length<3)return;P=L.sort(()=>Math.random()-.5).slice(0,CUP)}
  pets.set(S.me,clean(F.slim(F.pick())));change(t=>{t.P=P.map(x=>x.p.peer);t.names=P.map(x=>x.p.name.slice(0,24));t.out=[];t.res=Array(kind=='team'?1:cupPlan(P.length).length).fill(null);t.cur=0;t.ph='next';t.ar=arena()})}
 const homes=()=>[...new Set([F.pick()?.home,...players().filter(p=>!p.me).map(p=>pets.get(p.peer)?.home)].filter(Boolean))],arena=()=>{const h=homes();return h.includes(T.ar)?T.ar:h[0]||'savanna'};

 // ---- everybody follows the table
 function sync(){const s=sess();if(!s)return;
  for(const p of players()){if(p.me||!p.state)continue;const st=p.state;if(st.K!=kind)continue;if(st.an&&(!T||T.ph=='lobby'||T.ph=='done'||!pets.has(p.peer))){const c=clean(st.an);if(c)pets.set(p.peer,c)}if(st.T&&(!T||st.T.n>T.n)){const t=table(st.T);if(t)T=t}}
  if(!T&&!boss())return ui();if(T&&T.n!==seenN){const k=T.g+T.ph+T.cur;if(k!==shown){shown=k;seenAt=performance.now();enter()}seenN=T.n}
  if(boss())rule();if(!T||!on())return;
  const f=T.ph=='fight'?fid():0;if(f&&(!fight||fight.id!=f||fight.run!=runner()))open(f);
  if(fight&&!f)close();
  if(fight?.role=='run')for(const i of T.out){const k=fight.who.indexOf(i);if(k>=0)G.bt()?.drop(k)}
  if(!fight||fight.role=='watch')share();ui();stand()}
 function enter(){sure=0;msg='';if(T.ph=='lobby'){if(game&&game!=T.g)ready=false;game=T.g;R=null;staged='';told=''}if(T.ph=='next'&&S&&seat()>=0&&!pets.has(S.me))pets.set(S.me,clean(F.slim(F.pick())));
  if(T.ph=='next'){G.chime?.();const k=T.g+'';if(boss()&&castOf!=k){castOf=k;S.cast({K:kind,p:T.P.map(p=>[p,pets.get(p)?F.slim(pets.get(p)):null])})}}
  if(T.ph=='next'||T.ph=='done')staged=''}

 // ---- a fight
 function open(id){const who=cast(),list=who.map((i,k)=>{const c=pets.get(T.P[i])||(T.P[i]==S?.me?F.pick():null);return c&&{...c,id:'g'+k,name:`${c.name} (${nameAt(i)})`}});if(list.some(c=>!c))return;
  const me=who.indexOf(seat()),run=runner(),role=me<0?'watch':who[me]==run?'run':'steer',again=fight?.id==id,home=T.ar||list[0].home;fight={id,who,run,role,me,held:again?0:3,acts:[],over:0,list};lastSnap=performance.now();if(D.open)D.close();
  G.start({me:list[Math.max(0,me)],foe:list[me%2?0:1],pair:list,home,mine:role=='steer'?me%2:0,who:me,...F.setup(list,home,!!T.ev)});if(again&&raw){G.bt().load(raw);G.banner('Carrying on without '+(nameAt(T.out.at(-1)??-1)))}else G.banner(headline(who),me<0?title():'Get ready');raw=null;
  document.body.classList.toggle('resting',me<0)}
 const title=()=>kind=='team'?'Two against two':ROUND[plan()[T.cur].r],headline=w=>kind=='team'?`${nameAt(w[0])} and ${nameAt(w[2])} against ${nameAt(w[1])} and ${nameAt(w[3])}`:`${nameAt(w[0])} against ${nameAt(w[1])}`;
 function close(){fight=null;document.body.classList.remove('resting');html='';G.end();stage()}
 const steer=st=>{const x=N((+st?.m?.[0]||0)*100,-100,100)/100,z=N((+st?.m?.[1]||0)*100,-100,100)/100,l=Math.max(1,Math.hypot(x,z));return{x:x/l,z:z/l}};
 function heard(peer,st){if(!st||!fight||peer!=T.P[fight.run])return;if(st.b===fight.id&&Array.isArray(st.f)){lastSnap=performance.now();raw=st;if(fight.role!='run')G.bt()?.follow(st)}}
 function frame(dt,input){const bt=G.bt();if(!bt||!fight)return;const f=fight,o={x:0,z:0},live=f.held<=0;if(!live){f.held-=dt;input=o}
  if(f.role=='run'){lastSnap=performance.now();const P=players(),dirs=f.who.map((i,k)=>{if(k==f.me)return input;const st=P.find(p=>p.peer==T.P[i])?.state;return live&&st?.b===f.id?steer(st):o});
   if(live){for(const[k,t]of f.acts.splice(0))bt.act(t,k);bt.team?bt.step(dt,dirs):bt.step(dt,dirs[0],dirs[1])}else{f.acts=[];bt.F.forEach(q=>q.c.tick(dt,0));bt.team?bt.step(1e-5,[]):bt.step(1e-5,o,o)}
   if(kind=='cup'&&!bt.over){f.clock=(f.clock||0)+(live?dt:0);if(!f.warned&&f.clock>CUPTIME-30){f.warned=1;G.banner('30 seconds left','Then the healthier animal wins')}if(f.clock>CUPTIME)bt.drop(bt.F[0].hp>bt.F[1].hp||bt.F[0].hp==bt.F[1].hp&&bt.F[0].st>=bt.F[1].st?1:0)}}
  else bt.drift(dt);
  if(bt.over&&!bt.t1)bt.t1=bt.t;
  if(bt.over&&!f.over&&bt.t-bt.t1>.7){f.over=1;const w=bt.win?0:1;G.banner(kind=='team'?`${TEAMS[w][0]} wins`:`${nameAt(f.who[w])} wins`);if(f.me>=0&&counted!=f.id){counted=f.id;G.count(f.me%2==w)}}
  if(f.role=='run'&&bt.over&&bt.t-bt.t1>2.6&&R?.[0]!==f.id)R=[f.id,bt.win?0:1];
  if(!bt.over&&f.role!='run'&&performance.now()-lastSnap>4000)G.banner(`Waiting for ${nameAt(f.run)}`);
  if(!S||f.role=='watch')return;const s={K:kind,q:T.n};if(R)s.R=R;if(boss())s.T=T;s.b=f.id;
  if(f.role=='run')Object.assign(s,bt.snap());else{const c=v=>Math.round(v*100)/100;s.m=[c(bt.mine?-input.x:input.x),c(input.z)]}S.state(s)}
 function act(t){const bt=G.bt(),f=fight;if(!bt||!f||f.me<0||f.held>0||bt.over)return;if(f.role=='run')bt.act(t,f.me);else S?.send('act',{b:f.id,t})}

 // ---- the panel
 const row=(p,right,note)=>`<li style="grid-template-columns:minmax(0,1fr) auto"><div><b>${p}</b>${note?`<div class="small mute">${note}</div>`:''}</div><span class="small">${right}</span></li>`;
 function lobbyUI(){const L=players(),me=boss(),st=p=>p.me?{r:ready}:p.state||{},Q=teams(),pet=p=>p.me?F.pick():pets.get(p.peer),line=p=>row(esc(p.name)+(p.me?' (you)':''),p.peer==host()?.peer?'Host':st(p).r?'Ready':'Choosing',pet(p)?esc(pet(p).name):''),nR=L.filter(p=>p.me?me||ready:st(p).r).length,inT=i=>L.filter(p=>Q.get(p.peer)==i);let h=`<h2>${kind=='cup'?'Tournament':'Two against two'}</h2>`;
  h+=`<p>${kind=='cup'?'One fight at a time, and the others watch. Winners move on. The final decides 1st and 2nd, and one more fight decides 3rd.':'You and a partner fight two others at the same time. The last team standing wins.'}</p>`;
  if(L.length<(kind=='cup'?CUP:4))h+=`<p class="small">Friends join from <b>Battle</b>, then <b>Friends</b>, with this code or from the list there:</p><div class="row" style="align-items:center"><span style="font:700 40px/1 var(--head);letter-spacing:.12em" aria-label="Code ${[...S.code].join(' ')}">${S.code}</span><button data-pal="copy">Copy</button></div>`;
  h+=kind=='cup'?`<h3>${L.length} of up to ${CUP} players</h3><ol class="lb">${L.map(line).join('')}</ol>`:[0,1].map(i=>`<div><h3 style="color:${TEAMS[i][1]}">${TEAMS[i][0]}</h3><ol class="lb">${inT(i).map(line).join('')}${inT(i).length<2?`<li style="display:block" class="small mute">${inT(i).length?'One place free':'Two places free'}</li>`:''}</ol></div>`).join('');
  h+=`<label class="small">Your animal<select id="ppick" ${ready?'disabled':''}>${F.pickList()}</select></label>`;if(kind=='team')h+=`<div><button data-pal="swap" ${ready?'disabled':''}>Join the ${TEAMS[1-(Q.get(S.me)??0)][0].toLowerCase()}</button></div>`;
  if(me){const H=homes(),ar=arena();if(H.length>1)h+=`<label class="small">Fight at<select id="parena">${H.map(k=>`<option value="${k}" ${k==ar?'selected':''}>${BIOMES[k].name}</option>`).join('')}</select></label>`;h+=`<button data-pal="even" aria-pressed="${!!T?.ev}">Even fight: ${T?.ev?'on':'off'}</button><p class="small mute">An even fight gives all animals the same total strength, so skill decides.</p>`}
  else if(T)h+=`<p class="small mute">${esc(host()?.name||'The host')} starts it${T.ev?'. It’s an even fight, so skill decides':'. Animals fight at their real strength'}.</p>`;
  let why='';if(me){const slow=L.filter(p=>!p.me&&!st(p).r).map(p=>p.name),ok=kind=='cup'?nR>=3:[0,1].every(i=>inT(i).filter(p=>p.me||st(p).r).length==2);why=kind=='cup'?L.length<3?'You need at least 3 players.':nR<3?'At least 3 players have to be ready.':slow.length?`${slow.join(', ')} ${slow.length>1?'aren’t':'isn’t'} ready yet and would only watch.`:'Everybody is ready.':L.length<4?`You need ${4-L.length} more ${L.length==3?'player':'players'}.`:[0,1].some(i=>inT(i).length!=2)?'Each team needs two players.':slow.length?`Waiting for ${slow.join(', ')}.`:'Everybody is ready.';h+=`<div class="row"><button class="go" data-pal="gstart" ${ok?'':'disabled'}>Start</button><button data-pal="stop">Leave</button></div>`}
  else h+=`<div class="row"><button class="go" data-pal="ready">${ready?'Wait, not ready':'I’m ready'}</button><button data-pal="stop">Leave</button></div>`;return h+`<p id="palmsg" class="small" role="status">${esc(msg||why)}</p>`}
 function places(){const M=plan(),e=M.length-1,f=sides(M[e]),t=M.findIndex(m=>m.r=='t'),w=T.res[e]&1,p=[f[w],f[1-w],t>=0?sides(M[t])[T.res[t]&1]:cupSeat(M,T.res,['L',0])];return p.map((i,k)=>gone(i)&&(k==0||T.P.length>3&&k==2)?null:i)}
 function bracket(){const M=plan();let h='',r='';M.forEach((m,i)=>{if(m.r!=r){h+=`${r?'</ol></div>':''}<div><h3>${{q:'First round',s:M.filter(x=>x.r=='s').length>1?'Semi-finals':'Semi-final',t:'Fight for 3rd place',f:'Final'}[m.r]}</h3><ol class="lb">`;r=m.r}const v=T.res[i],s=sides(m),nm=(k,x)=>{const o=s[k]<0?`<span class="mute">${x[0]=='W'?'Winner':'Loser'} of ${esc(sidesText(M[x[1]]))}</span>`:esc(nameAt(s[k]));return v!=null&&(v&1)==k?`<b style="color:var(--acid)">${o}</b>`:v!=null?`<span class="mute">${o}</span>`:o};
   h+=`<li style="display:block${i==T.cur&&T.ph!='done'?';background:var(--chip);padding-inline:8px;margin-inline:-8px':''}">${nm(0,m.a)} <span class="mute small">v</span> ${nm(1,m.b)}${v>1?'<div class="small mute">No fight, somebody left</div>':''}</li>`});return h+'</ol></div>'}
 const sidesText=m=>{const s=sides(m);return s.every(x=>x>=0)?s.map(nameAt).join(' v '):'the semi-final'};
 function nextFor(){const me=seat();if(me<0)return'You’re watching this one.';const w=cast();if(kind=='team')return`You’re in the ${TEAMS[me%2][0].toLowerCase()} with ${nameAt((me+2)%4)}.`;if(w.includes(me))return'You’re up. Get ready.';const M=plan(),nx=M[T.cur+1];if(nx&&sides(nx).includes(me))return'You watch this one. You fight next.';for(let i=T.cur+1;i<M.length;i++)if(T.res[i]==null&&[M[i].a,M[i].b].some(s=>{const q=x=>Array.isArray(x)?T.res[x[1]]==null?[M[x[1]].a,M[x[1]].b].some(q):cupSeat(M,T.res,x)==me:x==me;return q(s)}))return i==T.cur+1?'You watch this one. You could be next.':'You watch this one. Your turn comes later.';return'You’re out, but you can watch the rest.'}
 function runUI(){let h='';if(T.ph=='done'){if(kind=='team'){const w=T.res[0]&1;h=`<h2>${TEAMS[w][0]} wins</h2><p>${esc(nameAt(w))} and ${esc(nameAt(w+2))} beat ${esc(nameAt(1-w))} and ${esc(nameAt(3-w))}.</p>`}else{const p=places();h=`<h2>${p[0]==null?'The tournament is over':p[0]==seat()?'You won the tournament':esc(nameAt(p[0]))+' won the tournament'}</h2><ol class="lb">${p.map((i,k)=>i==null||i<0?'':`<li style="grid-template-columns:52px minmax(0,1fr)"><span class="big" style="color:${['#ffd257','#d5dbe4','#e0a070'][k]}">${['1st','2nd','3rd'][k]}</span><div><b>${esc(nameAt(i))}</b><div class="small mute">${esc(pets.get(T.P[i])?.name||'')}</div></div></li>`).join('')}</ol>`}
   h+=`<div class="row">${boss()?'<button class="go" data-pal="again">Play again</button>':''}<button data-pal="stop">Leave</button></div>${boss()?'<p class="small mute">You can change animals, and more friends can join.</p>':`<p class="small mute">${esc(host()?.name||'The host')} can start another one.</p>`}`;return h+(kind=='cup'?bracket():'')}
  const w=cast();h=`<h2>${title()}</h2><p class="big">${esc(headline(w))}</p><p>${esc(nextFor())}</p><p id="gwait" class="small mute" role="status"></p>`;return h+(kind=='cup'?bracket():'')+`<div><button data-pal="stop">${sure?'Yes, leave':'Leave'}</button></div><p id="palmsg" class="small" role="status">${esc(msg)}</p>`}
 function ui(force){const E=$('pals');if(!E||E.hidden||eye||!S||fight)return;const a=document.activeElement,inside=E.contains(a),h=!T||T.ph=='lobby'?lobbyUI():runUI();if(h!==html||force||!E.childElementCount){if(!force&&inside&&a.tagName=='SELECT'&&(!T||T.ph=='lobby')&&html)return;/* don't shut a list somebody is choosing from */html=h;const keep=inside?a.id?'#'+a.id:a.dataset.pal?`[data-pal=${a.dataset.pal}]`:'':'';E.innerHTML=h;if(keep)E.querySelector(keep)?.focus();const s=$('ppick'),q=$('parena');if(s)s.onchange=()=>{F.setPick(s.value);s.blur();staged='';share();ui(1);stage()};if(q)q.onchange=()=>{q.blur();change(t=>{t.ar=q.value})}}
  const w=$('gwait');if(w&&T.ph=='next'){const s=Math.max(0,Math.ceil(((kind=='team'?5000:T.cur?8000:10000)-(performance.now()-seenAt))/1000));w.textContent=s?`Starts in ${s}`:'Starting'}stage()}
 // the next two animals wait in the arena behind the panel
 function stage(){if(fight||G.run()||eye&&!T)return;let a,b;if(!T||T.ph=='lobby'){a=S?F.pick():pets.get(players()[0]?.peer);const p=players().find(p=>!p.me&&pets.has(p.peer)&&pets.get(p.peer)!=a);b=p&&pets.get(p.peer)}else{const w=T.ph=='done'&&kind=='cup'?places().slice(0,2).map(i=>i??0):cast();a=pets.get(T.P[w[0]]);b=pets.get(T.P[w[1]])}if(!a)return;b||=REAL.find(r=>r.home==a.home&&r.name!=a.name)||REAL[0];const k=a.name+a.home+b.name+b.home+(T?.ph||'');if(k==staged)return;staged=k;G.stage({...a,id:'g0'},{...b,id:'g1'})}
 function stand(){if(!bar||!T)return;const o=kind=='team'?null:places,t=T.ph=='lobby'?'The players are choosing their animals':T.ph=='next'?`${title()} next: ${headline(cast())}`:T.ph=='fight'?`${title()}: ${headline(cast())}`:kind=='team'?`${TEAMS[T.res[0]&1][0]} won`:o().map((i,k)=>i==null||i<0?'':`${['1st','2nd','3rd'][k]} ${nameAt(i)}`).filter(Boolean).join(', ');if(t!=told){told=t;bar.set({text:t})}if(!fight)stage()}

 // ---- coming and going
 function reset(){for(const f of stops)f?.();stops=[];clearInterval(timer);S?.leave();S=eye=bar=T=R=fight=raw=null;ready=false;tm=-1;pets=new Map;seenN=-1;shown=html=staged=told=castOf=counted=msg='';sure=game=0;listed=false;document.body.classList.remove('resting')}
 function wire(s){stops=[s.onPlayers(()=>{if(sess()!==s)return;sync()}),s.onState((peer,st)=>{if(sess()!==s||!st)return;heard(peer,st);if(!fight||st.T&&st.T.n>T.n||st.R)sync()}),
   s.on('act',(d,peer)=>{if(fight?.role!='run'||d?.b!==fight.id||!['bite','heavy','dodge','sp'].includes(d.t))return;const k=fight.who.findIndex(i=>T.P[i]==peer);if(k>=0&&k!=fight.me)fight.acts.push([k,d.t])}),s.onEnd(()=>{if(sess()===s&&S)quit('The connection was lost.')})];timer=setInterval(sync,250);sync()}
 function quit(why=''){const f=!!fight||!!G.run();reset();if(f)G.end();F.back(why)}
 return{get on(){return on()},ui:()=>ui(1),frame,act,reset,
  begin(s,k){reset();kind=k=='team'?'team':'cup';S=s;if(s.isHost)T=fresh();wire(s)},
  watch(s,b){reset();eye=s;bar=b;kind=players().some(p=>p.state?.K=='team')?'team':'cup';stops=[];wire(s);stops.push(s.onCast(c=>{if(!Array.isArray(c?.p))return;for(const x of c.p.slice(0,CUP)){const a=clean(x?.[1]);if(a)pets.set(String(x[0]).slice(0,20),a)}sync()}))},
  click(k){if(!S)return;if(k=='ready'){if(!F.pick())return;ready=!ready;msg='';share();ui(1)}else if(k=='swap'){tm=1-(teams().get(S.me)??0);share();sync();ui(1)}else if(k=='even'&&boss())change(t=>{t.ev=t.ev?0:1});else if(k=='gstart'&&boss()&&T.ph=='lobby'){ready=true;start()}else if(k=='again'&&boss()&&T.ph=='done')change(t=>{t.ph='lobby';t.g++;t.P=[];t.names=[];t.out=[];t.res=[];t.cur=0});
   else if(k=='copy')navigator.clipboard.writeText(S.code).then(()=>{msg='Copied. Send it to your friends.';ui(1)},()=>{});
   else if(k=='stop'){const still=T&&['next','fight'].includes(T.ph)&&seat()>=0&&!gone(seat());if(still&&!sure){sure=1;const t=kind=='cup'?'If you leave now, you’re out of the tournament. Press Leave again to go.':'If you leave now, your partner fights alone. Press Leave again to go.';if(fight)G.banner(t);else{msg=t;ui(1)}setTimeout(()=>{sure=0;msg='';ui(1)},6000);return}quit()}},
  hurry(){seenAt=-1e6}/* for the test */,state:()=>({T,S,fight,pets,kind,R,boss:boss()})}}
