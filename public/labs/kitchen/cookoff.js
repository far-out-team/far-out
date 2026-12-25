/* The cook-off: three timed rounds against friends or computer chefs, judged by Chef Blink.
   rules.js decides the rounds and the marks. shared/match.js finds the people. kitchen.js does the cooking.
   Every chef sends their moves, and every browser judges them again. The host only says when a round starts and ends. */
(()=>{
 const $=i=>document.getElementById(i),K=window.KITCHEN,C=COOKOFF,el=K.make,now=()=>performance.now()/1000,INTRO=5.2,EACH=5.4,PAUSE=4.6;
 const btn=(t,f,c)=>{const b=el('button',c,t);b.type='button';b.onclick=f;return b},put=(p,...k)=>{p.replaceChildren(...k.filter(Boolean));return p},num=(v,a,b)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):a;
 let bar=null,eye='',plate='';let D=null,ses=null,offs=[],wait=null,stop=null,err='',view='home';
 const BOTLOOK={'Chef Crumble':{skin:2,coat:3,eyes:2,hat:1},'Granny Zorp':{skin:3,coat:5,eyes:4,hat:5},Bubbles:{skin:5,coat:2,eyes:1,hat:4},'Captain Sizzle':{skin:4,coat:6,eyes:3,hat:3},'Sir Simmer':{skin:1,coat:4,eyes:2,hat:3},Mixy:{skin:0,coat:1,eyes:3,hat:2}};
 const myLook=()=>{try{return JSON.parse(localStorage.getItem('planet-jugaad')).look}catch{}},lookOf=c=>{if(c.bot!=null&&BOTLOOK[c.name])return BOTLOOK[c.name];const mine=c.me&&myLook();if(mine)return mine;let h=7;for(const x of String(c.name))h=h*31+x.charCodeAt(0)>>>0;return{skin:h%7,coat:(h>>>3)%6,eyes:1+(h>>>6)%4,hat:(h>>>9)%3}};
 const faces=new Map,face=(c,size=96,where='')=>{const k=where+c.name+size+(c.me?1:0);if(!faces.has(k))faces.set(k,K.face(lookOf(c),size));return faces.get(k)};
 const guest='Guest '+(10+Math.random()*90|0),myName=()=>window.Player?.me.name||guest;
 // ---------- one battle. D: {m: match id, seed, r: round, ph: 'cook'|'taste'|'end', t0, chefs}
 const mine=()=>D.chefs.find(c=>c.me),isHost=()=>!ses||ses.isHost,left=()=>D.rd.secs-(now()-D.t0);
 const mark=(c,r)=>{const s=c.subs[r];if(!s)return r<D.r||D.ph!='cook'?C.judge('',C.round(D.seed,r)):null;return s.j||=C.judge(s.ops,C.round(D.seed,r),s.left)},total=(c,upto=D.r)=>{let t=0;for(let i=0;i<=upto;i++)t+=mark(c,i)?.total||0;return t};
 function start(m,seed,chefs){K.unlock();D={m,seed,r:0,ph:'',t0:0,chefs:chefs.map(c=>({...c,subs:[],now:''})),got:null,ops:''};$('lobby').close();document.body.classList.add('duel');$('hud').hidden=$('hleave').hidden=false;K.duel=hook;cook(0)}
 const hook={locked:true,gloom:0,allows:k=>!D?.rd.allowed||D.rd.allowed.includes(k),op(kind,v){if(!D)return;D.ops+=kind=='add'||kind=='act'||kind=='back'?C.tok[kind](v):C.tok[kind];
   // starting over with nothing set aside: the earlier moves no longer matter
   if(kind=='clear'&&!/K\./.test(D.ops))D.ops='';if(D.ops.length>=C.MAX*2){K.talk('That is enough cooking. Serve it!');serve()}else share()},serve(){serve()}};
 function cook(r){D.r=r;D.ph='cook';D.rd=C.round(D.seed,r);D.t0=now()+INTRO;D.got=null;D.ops='';D.done=false;D.shown=-1;D.beep=99;plate='';if(bar)D.done=true;hook.locked=true;hook.gloom=0;K.zoom=1;document.body.classList.remove('tasting');$('marks').hidden=true;K.fresh();K.show([]);
  for(const c of D.chefs){c.now=c.ops='';if(c.bot!=null){const b=C.bot(D.rd,c.bot);c.plan=b}}
  for(const b of $('ings').children){b.hidden=!hook.allows(b.dataset.k);b.classList.toggle('star',(D.rd.box||[D.rd.hero]).includes(b.dataset.k))}$('ings').scrollLeft=0;$('card').dataset.r=r;
  $('hround').textContent=`Round ${r+1} of ${C.ROUNDS}: ${D.rd.title}`;$('hline').textContent=D.rd.line+(D.rd.box?' They have a star.':'');$('hsteps').hidden=!D.rd.steps;$('hsteps').open=innerWidth>900;put($('hsl'),...(D.rd.steps||[]).map(s=>el('li','',s)));
  const box=el('div','box');for(const k of D.rd.box||(D.rd.dish?[D.rd.dish]:[D.rd.hero])){const d=el('div'),c=el('canvas');d.append(c,(ING[k]||[DISH[k]?.n])[0]);K.icon([{k,t:[]}],c);box.append(d)}
  const vs=el('div','vs');if(!r)for(const c of D.chefs){const d=el('div');d.append(face(c,160,'vs'),el('b','',c.me?'You':c.name));vs.append(d)}
  put($('cardin'),el('p','rn',`Round ${r+1} of ${C.ROUNDS}`),el('h2','',D.rd.title),el('p','',D.rd.line),box,r?null:vs,el('div','n',''));$('card').hidden=false;[196,262,330].forEach((f,i)=>K.tone(f,.6,.09,'triangle',i*.12));share();hud()}
 function serve(){if(!D||D.done||D.ph!='cook')return;D.done=true;hook.locked=true;K.halt();const s={ops:C.clean(D.ops),left:Math.round(Math.max(0,Math.min(D.rd.secs,left()))*10)/10};mine().subs[D.r]=s;share();K.tone(784,.5,.09);K.tone(1046,.5,.07,'sine',.1);K.talk(D.chefs.length>1&&left()>0?'Plated. Hands off! Waiting for the others.':'Hands off!','wave');hud()}
 function taste(got){D.ph='taste';D.got=got;D.t1=now();D.shown=-1;hook.locked=true;hook.gloom=.85;K.zoom=.74;document.body.classList.add('tasting');$('card').hidden=true;$('name').textContent='Time to taste';$('note').textContent='';K.show([]);K.tone(98,1.2,.12,'triangle');share()}
 function reveal(i){const c=D.chefs[i];if(!D.got.includes(c.id))c.subs[D.r]={ops:'',left:0};const j=mark(c,D.r);K.show(j.items);K.burst(0,1.2,.55,j.total>24?['#e6f564','#ffc94d','#ff9c78','#6fd8c0']:['#ffeadb','#b48cf0'],j.total>24?46:14);$('name').textContent=j.name;$('note').textContent=c.me?'Your plate':`${c.name}’s plate`;
  const cells=[['Taste',j.taste,10],['Skill',j.skill,10],['Brief',j.brief,10],['Speed',j.speed,5]].map(([n,v,m])=>{const d=el('div');d.append(el('b','',String(v)),`${n} /${m}`);return d}),t=el('div','t');t.append(el('b','',String(j.total)),'/35');const g=el('div','g');g.append(...cells,t);
  const all=[...cells,t];if(!matchMedia('(prefers-reduced-motion:reduce)').matches)all.forEach((d,n)=>{d.style.opacity=0;setTimeout(()=>{d.style.opacity=1;K.tone(300+n*90,.14,.07,'triangle')},700+n*380)});else for(const d of all)d.style.opacity=1;put($('marks'),el('p','',j.say),g,el('p','tip',j.tip));$('marks').hidden=false;K.talk('',j.total>24?'cheer':'think')}
 const ranked=()=>[...D.chefs].sort((a,b)=>(a.gone?1:0)-(b.gone?1:0)||total(b)-total(a));
 function board(title,line,...more){$('marks').hidden=true;const L=ranked(),ol=el('ol');for(const c of L){const li=el('li');li.append(el('i','',String(L.indexOf(c)+1)),face(c,96,'board'),el('span','',c.me?(c.name=='You'?'You':`${c.name} (you)`):c.name+(c.gone?' (left)':'')),el('span','',String(total(c))));ol.append(li)}$('card').dataset.r='b';put($('cardin'),el('h2','',title),el('p','',line),ol,...more);$('card').hidden=false}
 function end(){if(bar){D.ph='end';const L=ranked(),on=L.filter(c=>!c.gone),tie=on.length>1&&total(on[0])==total(on[1]);board(tie?'It’s a tie':`${(on[0]||L[0]).name} wins`,'They may cook again. Stay here to watch the next one.');seats();return}
  D.ph='end';const L=ranked(),top=total(L[0]),me=mine(),on=L.filter(c=>!c.gone),tie=on.filter(c=>total(c)==top).length>1,win=total(me)==top||on.length==1;const d=K.S.duels=Object.assign({played:0,wins:0,best:0,cplayed:0,cwins:0},K.S.duels);if(!D.counted){D.counted=1;d[ses?'played':'cplayed']++;if(win&&!tie)d[ses?'wins':'cwins']++;d.best=Math.max(d.best,total(me));K.save();publish()}
  const again=ses?(isHost()?btn('Cook again',begin,'go'):el('p','','Waiting for the host to start another.')):btn('Cook again',()=>solo(D.chefs.length-1,D.lvl),'go'),r=el('div','r');r.append(again,btn('Leave',quit));
  board(tie&&win?'It’s a tie':win?'You win!':`${L[0].name} wins`,win?'Chef Blink hands you the golden ladle.':`You finished with ${total(me)} points. The next one is yours.`,r);(win?[523,659,784,1046,1318]:[392,330,294]).forEach((f,i)=>K.tone(f,.6,.1,'triangle',i*.13));if(win)for(let i=0;i<4;i++)setTimeout(()=>K.burst((i%2?1:-1)*2,2.4,.5,['#e6f564','#ff9c78','#6fd8c0','#ffeadb'],34),i*260);share()}
 const publish=()=>{if(window.Player?.me.signedIn)Player.publish('kitchen',{cooked:K.S.found.length,wins:K.S.duels?.wins|0}).catch(()=>{})};
 // ---------- the clock
 function hud(){if(!D)return;const s=Math.max(0,Math.ceil(Math.min(D.rd.secs,left()))),t=$('clock');t.textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;t.classList.toggle('hot',s<=15);
  put($('hchefs'),...D.chefs.map(c=>{const sub=c.subs[D.r],li=el('li',(sub?'in':'')+(bar&&c.id===eye?' on':''));li.append(face(c,96,'hud'),el('b','',c.name),el('i','',D.r?String(total(c,D.r-1)):''),el('span','',c.gone?'Left the kitchen':sub?'Plated':c.me?nameOf(K.bowl):c.now||'Empty bowl'));return li}));
  if(bar&&D.ph=='cook'&&now()>=D.t0){const c=D.chefs.find(c=>c.id===eye);if(c){const ops=c.subs[D.r]?.ops??c.ops??'',k=c.id+ops;if(k!==plate){plate=k;const r=C.replay(ops,D.rd.allowed);K.show(r.items);$('name').textContent=r.name;$('note').textContent=`${c.name}’s bowl`}}}}
 // ---------- the audience: sees the bowl of the chef they picked, then the tasting like everybody else
 function seats(){if(!bar||!ses)return;const P=ses.players();if(P.length<2){bar.set({text:'The match is over'});return}if(!D||D.ph=='end'){bar.set({text:`Watching ${P.map(p=>p.name).join(' and ')}`});return}if(!D.chefs.some(c=>c.id===eye))eye=D.chefs[0]?.id;bar.set({text:'Watching',picks:D.chefs.map(c=>({name:c.name,on:c.id===eye,pick(){eye=c.id;plate='';seats();hud()}}))})}
 const spectate=async code=>{bar=Match.stand();bar.set({text:'Finding the match'});try{const s=await Match.watch('kitchen',code);ses=s;offs=[s.onPlayers(L=>{people(L);seats()}),s.onState(heard),s.onEnd(()=>bar.set({text:'The connection was lost'}))];for(const p of s.players())heard(p.peer,p.state);if(!D)K.talk('They are about to start. Take a seat!','wave')}catch(e){bar.set({text:e?.message||'That match can’t be watched right now.'})}};
 function tick(){if(!D||D.ph=='end')return;const L=left();
  if(D.ph=='cook'){const pre=D.t0-now(),n=$('cardin').querySelector('.n');
   if(pre>0){const k=Math.ceil(pre);if(k<=3&&n&&n.textContent!=k){n.textContent=k;K.tone(440,.15,.1,'square')}}
   else if(!$('card').hidden){$('card').hidden=true;hook.locked=D.done;K.tone(880,.4,.1,'square');K.talk('Cook!','cheer')}
   if(pre<=0)for(const c of D.chefs)if(c.bot!=null&&!c.subs[D.r]){const u=Math.min(1,(now()-D.t0)/c.plan.at);if(u>=1){c.subs[D.r]={ops:c.plan.ops,left:D.rd.secs-c.plan.at};if(!D.done)K.talk(`${c.name} has plated!`)}else c.now=C.replay(c.plan.ops.slice(0,Math.floor(c.plan.ops.length/2*u)*2)).name}
   const s=Math.ceil(L);if(s<=10&&s>0&&s<D.beep&&!D.done){D.beep=s;K.tone(s<4?990:660,.09,.08,'square')}
   if(L<=0&&!D.done){K.talk('Time! Hands off!','work');serve()}hud();
   if(isHost()&&D.done){const on=D.chefs.filter(c=>!c.gone);if(on.every(c=>c.subs[D.r])||L<-4)taste(D.chefs.filter(c=>c.subs[D.r]).map(c=>c.id))}}
  else if(D.ph=='taste'){const u=now()-D.t1-1.6,i=Math.floor(u/EACH);if(u<0)return;
   if(i<D.chefs.length){const c=D.chefs[i];// a plate that counted but has not arrived yet: hold for a moment
    if(i!=D.shown&&(c.subs[D.r]||!D.got.includes(c.id)||u-i*EACH>2.5)){D.shown=i;reveal(i)}}
   else if(D.shown!=99){D.shown=99;if(D.r+1<C.ROUNDS)board('The scores',`${C.ROUNDS-D.r-1} ${C.ROUNDS-D.r-1==1?'round':'rounds'} to go.`);else if(isHost())end()}
   else if(isHost()&&u>D.chefs.length*EACH+PAUSE)cook(D.r+1)}}
 setInterval(tick,120);
 // ---------- other people
 function share(){if(!ses||!D||bar)return;const me=mine(),s=me?.subs[D.r],o={v:1,m:D.m,r:D.r,b:nameOf(K.bowl).slice(0,40),s:s?[D.r,s.ops,s.left]:null,
   // for people watching: my moves so far, my earlier plates, and how long this part has been going
   o:D.ph=='cook'?D.ops:'',a:(me?.subs||[]).map(x=>x?[x.ops,x.left]:0),e:Math.round((now()-(D.ph=='cook'?D.t0:D.t1||now()))*10)/10};if(ses.isHost)Object.assign(o,{h:D.ph,seed:D.seed,w:D.chefs.filter(c=>!c.bot).map(c=>c.id),g:D.got});ses.state(o)}
 function heard(peer,s){if(!s||typeof s!='object'||s.v!==1)return;const host=ses.players()[0];
  if(host?.peer===peer&&!ses.isHost&&typeof s.m=='string'&&Array.isArray(s.w)){
   if(bar&&s.m!==D?.m&&(s.h=='cook'||s.h=='taste')){const P=ses.players(),L=s.w.slice(0,6).map(id=>P.find(p=>p.peer===id)).filter(Boolean);if(L.length>1){start(s.m,num(s.seed,0,2**31),L.map(chef));seats();for(const p of P)if(p.peer!==peer)heard(p.peer,p.state)}}
   else if(!bar&&s.m!==D?.m&&s.h=='cook'&&(s.r|0)==0){if(s.w.includes(ses.me)){const P=ses.players(),L=s.w.map(id=>P.find(p=>p.peer==id)).filter(Boolean);if(L.length>1)start(s.m,num(s.seed,0,2**31),L.map(chef))}else{err='A battle is already running. You’ll be in the next one.';room()}}
   if(D&&s.m===D.m){const r=num(s.r,0,C.ROUNDS-1)|0,at={cook:0,taste:1,end:2};if(Array.isArray(s.g))D.hostGot=s.g;
    if(s.h in at&&(r>D.r||r==D.r&&at[s.h]>(at[D.ph]??-1))){if(s.h=='cook')cook(r);else if(s.h=='taste'){if(r!=D.r)cook(r);if(!D.done)serve();taste((s.g||[]).map(String))}else{D.r=r;if(!D.got)D.got=(s.g||[]).map(String);end()}}
    if(bar&&s.h===D.ph&&r==D.r&&Number.isFinite(s.e)){const at=now()-num(s.e,-9,999),k=D.ph=='cook'?'t0':D.ph=='taste'?'t1':'';if(k&&Math.abs(D[k]-at)>.6)D[k]=at}}}
  if(!D||s.m!==D.m)return;const c=D.chefs.find(c=>c.id===peer);if(!c||c.me)return;if(num(s.r,0,9)==D.r){c.now=String(s.b||'').slice(0,40);if(bar)c.ops=C.clean(s.o)}
  if(bar&&Array.isArray(s.a))s.a.slice(0,C.ROUNDS).forEach((x,r)=>{if(Array.isArray(x)&&!c.subs[r])c.subs[r]={ops:C.clean(x[0]),left:num(x[1],0,C.round(D.seed,r).secs)}});
  if(Array.isArray(s.s)){const r=num(s.s[0],0,C.ROUNDS-1)|0;if(!c.subs[r])c.subs[r]={ops:C.clean(s.s[1]),left:num(s.s[2],0,C.round(D.seed,r).secs)}}}
 const chef=p=>({id:p.peer,name:p.name,me:p.me});
 function people(L){if(D&&D.ph!='end'){for(const c of D.chefs)if(!c.me){const was=c.gone;c.gone=!L.some(p=>p.peer===c.id);if(c.gone&&!was)K.talk(`${c.name} left the kitchen.`)}share();if(D.chefs.every(c=>c.me||c.gone)&&D.chefs.length>1&&D.ph=='cook'&&!D.alone&&!bar){D.alone=1;K.talk('Everyone else left. Finish your plates and the ladle is yours.')}}else if(D)share();room()}
 function attach(s){ses=s;err='';offs=[s.onPlayers(L=>people(L)),s.onState(heard),s.onCrowd(()=>share()),s.onEnd(()=>{err='The connection was lost.';quit();open()})];view='room';room();
  for(const p of s.players())if(!p.me&&p.state)heard(p.peer,p.state)}
 function begin(){const P=ses.players();if(!ses.isHost)return;if(P.length<2){if(D){quit();err='The other chefs have left. Open a new kitchen or find somebody else.';open()}return}ses.close();start(Math.random().toString(36).slice(2,10),Math.random()*2**31|0,P.map(chef));share()}
 function solo(n,lvl){const names=[...C.BOTS].sort(()=>Math.random()-.5);start('solo',Math.random()*2**31|0,[{id:'me',name:window.Player?.me.name||'You',me:true},...names.slice(0,n).map((name,i)=>({id:'bot'+i,name,bot:lvl}))]);D.lvl=lvl}
 function quit(){for(const f of offs)f();offs=[];ses?.leave();ses=null;wait?.abort();wait=null;if(D){D=null;K.duel=null;K.zoom=1;document.body.classList.remove('duel','tasting');$('hud').hidden=$('hleave').hidden=$('card').hidden=$('marks').hidden=true;for(const b of $('ings').children){b.hidden=false;b.classList.remove('star')}K.fresh();K.orders()}view='home'}
 $('hleave').onclick=()=>{quit();K.talk('Your apron is on the hook whenever you want it.','wave')};
 // ---------- the way in
 const errp=()=>{const p=el('p','err',err);p.setAttribute('role','alert');return p};
 const attempt=async f=>{err='';try{attach(await f())}catch(e){if(e?.name!='AbortError'){err=e?.message||'That didn’t work. Try again.'}view='home';room()}};
 let lvl=1,foes=1,games=[],best=[],reach=null;
 function room(){if(!$('lobby').open)return;const box=$('lobin');
  if(view=='wait'){put(box,el('p','','Looking for another chef. Keep this open: as soon as somebody else looks, you’ll be matched.'),btn('Stop looking',()=>{wait?.abort();wait=null;view='home';room()}));return}
  if(view=='room'&&ses){const P=ses.players(),ul=el('ul');for(const p of P){const li=el('li');li.append(face(p,96,'room'),el('span','',p.name+(p.me?' (you)':'')+(p.host?', host':'')));ul.append(li)}const link=Match.invite('kitchen',ses.code),r=el('div','r');if(ses.isHost)r.append(Object.assign(btn(P.length<2?'Waiting for a friend':`Start with ${P.length} chefs`,begin,'go'),{disabled:P.length<2}));r.append(btn('Leave',()=>{quit();room()}));
   put(box,el('p','','Friends join with this code:'),el('div','code',ses.code),link?btn('Copy invite link',async e=>{try{await navigator.clipboard.writeText(link);e.target.textContent='Copied'}catch{e.target.replaceWith(el('p','',link))}}):el('p','','They open the game, walk into this kitchen, tap Cook-off and type it in.'),ul,errp(),ses.isHost?null:el('p','','The host starts the battle.'),r);return}
  const s1=el('section'),s2=el('section'),r1=el('div','r'),r2=el('div','r'),r3=el('div','r'),r4=el('div','r'),code=box.querySelector('input')||Object.assign(el('input'),{type:'text',maxLength:4,id:'joincode',autocomplete:'off',placeholder:'CODE'});code.setAttribute('aria-label','Four-letter code');const typing=document.activeElement==code;code.onkeydown=e=>{if(e.key=='Enter')join()};const join=()=>attempt(()=>Match.join('kitchen',code.value,{name:myName()}));
  s1.append(el('h3','','Cook against people'));
  if(reach===false||!window.Match)s1.append(el('p','',window.ONLINE?'You’re playing alone right now. To cook against a friend, press Back outside, open the Lobby and create a room. You can still practise below.':'Other players can’t be reached from this view. You can still practise below.'));
  else{r1.append(btn('Find an opponent',()=>{wait=new AbortController;const sig=wait.signal;view='wait';room();attempt(()=>Match.quick('kitchen',{signal:sig,name:myName()}).then(s=>{wait=null;setTimeout(()=>{if(ses===s&&s.isHost&&!D)begin()},1500);return s}))},'go'),btn('Open a kitchen for friends',()=>attempt(()=>Match.host('kitchen',{max:4,name:myName()}))));r2.append(code,btn('Join',join));s1.append(r1,r2);
   if(games.length){const ul=el('ul');for(const g of games.slice(0,6)){const li=el('li','',g.quick?`${g.name} is looking for an opponent`:`${g.name}’s kitchen, ${g.players} of ${g.max}`);li.append(btn('Join',()=>attempt(()=>Match.join('kitchen',g.code,{max:g.max,name:myName()}))));ul.append(li)}s1.append(ul)}
   if(window.Player&&!Player.me.signedIn){const p=el('div','r');p.append(el('span','','You’re playing as a guest.'),btn('Sign in to keep your wins',()=>Player.signIn()));s1.append(p)}}
  s2.append(el('h3','','Practise against computer chefs'));for(const n of[1,2,3]){const b=btn(n==1?'1 rival':n+' rivals',()=>{foes=n;room()});b.setAttribute('aria-pressed',foes==n);r3.append(b)}C.LEVELS.forEach((n,i)=>{const b=btn(n,()=>{lvl=i;room()});b.setAttribute('aria-pressed',lvl==i);r4.append(b)});s2.append(r3,r4,btn('Start cooking',()=>solo(foes,lvl),'go'));
  const d=K.S.duels,s3=best.length?el('section'):null;if(s3){s3.append(el('h3','','Most cook-offs won'));const ul=el('ul');for(const b of best){const li=el('li','',b.name+(b.me?' (you)':''));li.append(el('span','',String(b.w)));ul.append(li)}s3.append(ul)}
  const line=el('div','line');for(const n of C.BOTS)line.append(face({name:n,bot:1},160,'line'));
  put(box,line,el('p','','Three rounds: a mystery box, a pressure test and one final plate. Chef Blink marks taste, skill, following the brief and speed. Harder recipes earn more skill, and speed only counts when the dish is good.'),d?.played||d?.cplayed?el('p','',`You have won ${d.wins|0} of ${d.played|0} against people and ${d.cwins|0} of ${d.cplayed|0} against computer chefs. Your best score is ${+d.best||0} out of 105.`):null,errp(),s1,s2,s3,btn('Close',()=>$('lobby').close()));if(typing)code.focus()}
 function open(){if(!$('lobby').open)$('lobby').showModal();room();if(!stop&&window.Match){stop=Match.open('kitchen',L=>{games=L;if(view=='home')room()});Match.available().then(v=>{reach=v;room()}).catch(()=>{reach=false;room()})}}
 $('lobby').addEventListener('close',()=>{if(view=='wait'){wait?.abort();wait=null;view='home'}if(view=='room'&&!D)quit()});
 $('duelb').onclick=open;
 if(window.Player){Player.onChange(()=>room());Player.board(L=>{best=L.map(p=>({name:p.name,me:p.me,w:num(p.g?.kitchen?.wins,0,1e6)|0})).filter(p=>p.w>0).sort((a,b)=>b.w-a.w).slice(0,5);room()})}
 const w0=window.Match?.watched?.('kitchen'),inv=!w0&&window.Match?.invited('kitchen');if(w0)spectate(w0);else if(inv){open();attempt(()=>Match.join('kitchen',inv,{name:myName()}))}
 window.__duel={get D(){return D},get ses(){return ses},solo,open,C};
})();
