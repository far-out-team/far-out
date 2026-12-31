/* Who you are, everywhere in the game. One sign-in covers the planet and every lab.

   Player.ready                  promise, resolves once we know whether signing in is possible here
   Player.me                     {id, name, email, signedIn, canSignIn, suggest}. suggest is a name to offer before sign-in
   One account can hold several players (two friends sharing a Claude account, say). Each has its own id, name,
   progress, scores and shelf. The start screen and the account window let people pick; labs need do nothing except
   honour `replace` in sync's apply().
   Player.people()               the players on this account: [{id, name, me}]
   Player.enter(name, who)       play as somebody: who is an id from people(), or 'new'. Left out, it means the current player.

   Player.onChange(fn)           called with Player.me now and after every sign-in, sign-out or rename. Returns "stop".
   Player.signIn()               opens the sign-in / account window
   Player.sync(game, {read, apply})  saved progress. Returns save(): call it after every change.
        read()                   gives the object to save (plain JSON, under 200 KB)
        apply(saved, replace)    called after sign-in with what the account holds, or null if nothing.
                                 Merge it into your own state and redraw. If replace is true, the progress in this
                                 browser belongs to somebody else: start fresh, then use saved.
   Player.publish(game, stats)   small public facts about me in one game, such as {wins: 3}
   Player.board(fn)              live list of every player: [{id, name, me, g: {game: stats}, ...}]. Returns "stop".
   Player.share(game, obj)       my public shelf for one game (animals, dishes...). Replaces the whole shelf, under 200 KB.
   Player.shelves(game, fn)      live list of everyone's shelf: [{id, name, me, data}]. Returns "stop".

   Anything from board() or shelves() was written by other people: check it and never put it in HTML unescaped.
   On the website (window.ONLINE) people only type a name, and players live in this browser.
   Player.old()                  players from the Claude version that can still be brought here. Pass 'old:'+name to enter().
   Without a sign-in the calls still work; progress then stays in this browser only. */
(()=>{
 let up=null;try{if(window.parent!==window&&window.parent.Player?.sync)up=window.parent.Player}catch{}
 if(up){// a lab inside the planet shares the planet's sign-in, and lets go of it when the lab closes
  const stops=new Set,hold=f=>{stops.add(f);return()=>{stops.delete(f);f()}};addEventListener('pagehide',()=>{for(const f of stops)f();stops.clear()});
  window.Player={get ready(){return up.ready},get me(){return up.me},signIn:()=>up.signIn(),publish:(g,o)=>up.publish(g,o),patch:o=>up.patch(o),people:()=>up.people(),old:()=>up.old(),enter:(n,w)=>up.enter(n,w),signOut:()=>up.signOut(),share:(g,o)=>up.share(g,o),get record(){return up.record},
   onChange:f=>hold(up.onChange(f)),board:f=>hold(up.board(f)),shelves:(g,f)=>hold(up.shelves(g,f)),sync(g,o){const s=up.sync(g,o);hold(s.stop);return s}};return}

 const GAMES=['planet','animals','kitchen','space','history','plants'],text=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
 const plain=o=>JSON.parse(JSON.stringify(o)),ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
 const key=g=>{if(!GAMES.includes(g))throw new TypeError('Unknown game: '+g);return g};
 // An account holds one main player and up to seven more. slot says which one is playing here: '' is the main one, null is not chosen yet.
 const SLOT=/^p_([a-z0-9]{4})$/,MAX=8;let back=null,raw=null,record=null,known=false,out=ls.get('player-out')=='1',slot=ls.get('player-slot'),docs=[],saved=0,trouble='';if(slot!=null&&slot!==''&&!/^[a-z0-9]{4}$/.test(slot))slot=null;
 const subs=new Set,boards=new Set,syncs=new Set,signedIn=()=>!!(back&&record&&!out),pid=k=>k?back.id+'~'+k:back.id;
 const person=(id,d)=>{const name=text(d?.name,24);if(!name)return null;const p={};for(const k in d)if(!SLOT.test(k))p[k]=d[k];return{...p,id,name,me:signedIn()&&id===pid(slot),g:d.g&&typeof d.g=='object'&&!Array.isArray(d.g)?d.g:{}}};
 const crowd=(id,d)=>{const L=[person(id,d)];let n=1;for(const k of Object.keys(d||{}).sort()){const m=k.match(SLOT);if(m&&!back?.solo&&n<MAX&&d[k]&&typeof d[k]=='object'){n++;L.push(person(id+'~'+m[1],d[k]))}}return L.filter(Boolean)};
 const home=()=>back&&raw?crowd(back.id,raw):[],roster=()=>docs.flatMap(([id,d])=>id===back?.id?home():crowd(id,d)),part=k=>k==null||!raw?null:k?raw['p_'+k]:raw;
 const settle=()=>{record=back&&slot!=null?person(pid(slot),part(slot)):null;if(back&&known&&slot&&!record&&!raw?.['p_'+slot])slot=null};
 const me=()=>({id:signedIn()?record.id:null,name:signedIn()?record.name:'',email:back?.email||'',signedIn:signedIn(),canSignIn:!!back,solo:!!back?.solo,suggest:record?.name||(raw?.name?'':text(back?.name,18))});
 const call=(f,...a)=>{try{f(...a)}catch(e){console.error(e)}};
 const tell=()=>{const m=me();for(const f of[...subs])call(f,m);for(const s of[...syncs])s.wake();const L=roster();for(const f of[...boards])call(f,L);draw()};
 // One write at a time, in order.
 let line=Promise.resolve();const queue=f=>{const p=line.then(f,f);line=p.catch(()=>{});return p};

 // ---- where accounts live. Each backend: id, name, email, watch(fn), players(fn), setRecord, getSave, setSave, setShelf, shelves
 async function claude(){
  if(!window.claude?.use)return null;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return null;
  const m=await user.me();if(!m?.id)return null;const uid=m.id,mine=g=>db.doc('data/users/'+uid+'/save-'+g);
  return{id:uid,name:m.name||'',email:m.email||'',how:'claude',
   watch:f=>db.doc('players/'+uid).onSnapshot(s=>f(s.exists?s.data():null,s.metadata?.fromCache),()=>f(null,false)),
   players:f=>db.collection('players').limit(500).onSnapshot(s=>f(s.docs.map(d=>[String(d.id),d.data()])),()=>{}),
   // Several devices can share one account, so only the fields that changed are written.
   setRecord:async(d,exists)=>{const r=db.doc('players/'+uid);return exists?r.update(d):r.set(d)},
   getSave:async(g,k)=>{const s=await mine(g+(k?'-'+k:'')).get();return s.exists?s.data():null},setSave:(g,k,d)=>mine(g+(k?'-'+k:'')).set(d),
   setShelf:async(g,k,d)=>{const r=db.doc('shelf-'+g+'/'+uid),s=await r.get(),o=k?{['p_'+k]:d}:{...d,v:null};return s.exists?r.update(o):r.set(o)},
   shelves:(g,f)=>db.collection('shelf-'+g).limit(500).onSnapshot(s=>f(s.docs.map(d=>[String(d.id),d.data()])),()=>{})}}

 const ready=(async()=>{try{back=window.PLAYER_BACKEND?await window.PLAYER_BACKEND():await claude()}catch(e){console.warn('Sign-in is not available here',e)}
  if(back?.solo){slot='';out=false}
  if(back){await new Promise(ok=>{const t=setTimeout(ok,10000);back.watch((d,cached)=>{if(d||!cached){
     // keep my own newer change if this answer is older than it
     const mine=part(slot);raw=d;const now=part(slot);if(mine&&now&&mine.at>now.at)put(slot,mine);known=true;settle();clearTimeout(t);ok();tell()}})});
   back.players(L=>{docs=L;const all=roster();for(const f of[...boards])call(f,all)})}
  tell();return me()})();
 // Only this player's fields are touched. put changes our copy, write sends it.
 const put=(k,d)=>{raw=k?{...raw,['p_'+k]:{...raw?.['p_'+k],...d}}:{...raw,...d}},write=(k,d)=>{const exists=!!raw;put(k,d);settle();return queue(()=>back.setRecord(k?{['p_'+k]:part(k)}:d,exists))};
 const patch=o=>{if(!signedIn())return Promise.reject(new Error('Not signed in'));const{id,me:_,...d}=plain(o);const p=write(slot,{...d,at:Date.now()});tell();return p};
 const flush=()=>Promise.race([Promise.all([...syncs].map(s=>s.flush())),new Promise(r=>setTimeout(()=>r([false]),8000))]).then(L=>L.every(Boolean));
 async function enter(name,who){// who: an id from people(), 'new', or nothing for the current player
  await ready;if(!back)throw new Error('Signing in isn’t available in this view.');if(!known)throw new Error('Your account couldn’t be reached. Try again in a moment.');
  const L=home();let k=slot,fresh=false,from='';if(typeof who=='string'&&who.startsWith('old:')&&back.bring){from=who.slice(4);if(!old().includes(from))throw new Error('That player is already here.');name=from;who='new'}if(who=='new'){fresh=true;if(!L.length)k='';else{if(L.length>=MAX)throw new Error('This account already has '+MAX+' players.');do k=Math.random().toString(36).slice(2,6);while(k.length<4||raw['p_'+k])}}
  else if(who!=null){if(!L.some(p=>p.id===who))throw new Error('That player is no longer on this account.');k=who===back.id?'':who.slice(back.id.length+1)}else if(k==null){if(L.length)throw new Error('Choose who’s playing first.');k=''}
  const cur=part(k);name=text(name||(fresh?'':cur?.name),24);if(name.length<2)throw new Error('Use at least 2 letters for your name.');
  if(!back.solo&&!back.local&&roster().some(p=>p.id!==pid(k)&&p.name.toLowerCase()==name.toLowerCase())||home().some(p=>p.id!==pid(k)&&p.name.toLowerCase()==name.toLowerCase()))throw new Error('Another player already uses that name.');
  if(signedIn()&&k!==slot&&!await flush())throw new Error('The last changes of '+record.name+' aren’t saved yet. Try again in a moment.');
  if(cur?.name!==name){const before=raw;try{const extra=from?await back.bring(from,k):{};await write(k,{...extra,name,at:Date.now()})}catch(e){raw=before;settle();throw new Error(back.local?'This browser is blocking saved data. Allow it for this page and try again.':back.solo?'Your account couldn’t be saved. Check your connection and try again.':'Your account couldn’t be saved. If someone shared this page with you, ask them to make you a Contributor.')}}
  slot=k;out=false;ls.set('player-slot',k);ls.set('player-out',null);settle();tell();return me()}

 function sync(game,o){key(game);let loaded='',timer=0,dirty=false,gone=false,busy=null;const own='player-owner-'+game;
  // busy is the work in progress. If the player changed while it ran, wake() starts again for the new one.
  const work=f=>{busy=f().finally(()=>{busy=null;if(!gone&&me().id&&me().id!==loaded)wake()});return busy};
  const push=()=>{clearTimeout(timer);timer=0;if(!dirty||busy||!loaded||loaded!==me().id)return busy||Promise.resolve();dirty=false;const d=plain(o.read()),k=slot;let again=false;
   return work(async()=>{try{await queue(()=>back.setSave(game,k,{v:d,at:Date.now()}));saved=Date.now();trouble='';again=dirty}catch{dirty=true;trouble=back.local?'Your last change couldn’t be saved. This browser may be out of space.':'Your last change couldn’t be saved to your account. It’s still in this browser.';if(!gone)timer=setTimeout(push,20000)}draw()}).then(()=>{if(again)return push()})};
  const wake=()=>{const id=me().id,k=slot;if(!id||busy)return;if(loaded===id){push();return}
   work(async()=>{let s;try{s=await back.getSave(game,k)}catch{await new Promise(r=>setTimeout(r,10000));return}if(gone||me().id!==id)return;
    const was=ls.get(own);call(o.apply,s?.v?plain(s.v):null,!!was&&was!==id);ls.set(own,id);loaded=id;dirty=true}).then(()=>{if(loaded===id)push()})};
  const save=()=>{if(loaded&&loaded===me().id)ls.set(own,loaded);dirty=true;if(!timer)timer=setTimeout(push,1500)};save.stop=()=>{push();gone=true;syncs.delete(h)};
  const h={wake,push,async flush(){for(let i=0;i<4&&(busy||dirty)&&loaded===me().id;i++)await(busy||push());return!dirty||loaded!==me().id}};syncs.add(h);wake();return save}
 addEventListener('pagehide',()=>{for(const s of syncs)s.push()});document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const s of syncs)s.push()});

 // ---- the account window
 let box=null;const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
 function open(){if(!box){document.head.append(el('style',{textContent:`#player-box{border:0;outline:0!important;margin:auto;padding:26px;width:min(420px,calc(100vw - 24px));max-height:88dvh;overflow:auto;background:#ffeadb;color:#260a1c;font:16px/1.5 Figtree,system-ui,sans-serif;--k:20px;clip-path:polygon(var(--k) 0,100% 0,100% calc(100% - var(--k)),calc(100% - var(--k)) 100%,0 100%,0 var(--k))}#player-box::backdrop{background:#1c0718b3}#player-box>div{display:grid;gap:13px}#player-box h2{font:700 27px/1.1 "Chakra Petch",Figtree,sans-serif;margin:0}#player-box p{margin:0}#player-box .q{font-size:14.5px;color:#6b3044}#player-box label{display:grid;gap:5px;font-weight:600;font-size:15px}#player-box input{min-height:46px;width:100%;border:2px solid #b98a7c;background:#fff8f2;color:#260a1c;padding:8px 13px;font:inherit;font-size:16px;border-radius:0}#player-box form{display:grid;gap:13px;margin:0}#player-box .r{display:flex;flex-wrap:wrap;gap:7px}#player-box button{cursor:pointer;border:0;border-radius:0;min-height:44px;padding:9px 16px;font:700 16px/1.2 "Chakra Petch",Figtree,sans-serif;background:#f6d3ba;color:#260a1c;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}#player-box button.go{background:#c8432b;color:#fff}#player-box button:disabled{opacity:.5}#player-box :focus-visible{outline:3px solid #e4553a;outline-offset:-3px}#player-box .e{color:#a32410;font-weight:600}#player-box .e:empty{display:none}`}));
   box=el('dialog',{id:'player-box'});box.setAttribute('aria-label','Your account');box.addEventListener('keydown',e=>e.stopPropagation());document.body.append(box)}
  box.view='';if(!box.open)box.showModal();draw(true)}
 function draw(force,want){if(!box?.open)return;const L=home(),others=L.filter(p=>!p.me),view=want||(!known&&back?'wait':!back?'none':signedIn()?'in':L.length?'who':'out');const line=box.querySelector('[data-save]');if(!force&&(box.view===view||box.view=='add')){if(line)line.textContent=status();return}box.view=view;
  const err=el('p',{className:'e'}),close=el('button',{type:'button',textContent:view=='in'?'Close':'Not now',onclick:()=>box.close()});err.setAttribute('role','alert');const B=el('div');
  const doing=async(b,f)=>{b.disabled=true;err.textContent='';try{await f();box.close()}catch(x){err.textContent=x.message}b.disabled=false};
  const pick=p=>{const b=el('button',{type:'button',textContent:'Play as '+p.name});b.onclick=()=>doing(b,()=>enter('',p.id));return b},add=()=>el('button',{type:'button',textContent:'Add another player',onclick:()=>draw(true,'add')});
  const account=()=>back.local?'People in your room see this name. Your progress is kept in this browser.':back.solo?'Everyone in the lobby sees this name. Your progress is kept for this browser.':(back.email?`${view=='in'?'Signed in as':'You’ll be signed in as'} ${back.email}. `:back.how=='claude'?'This uses the Claude account you opened the page with. ':'')+'Other players see your player name, never your email.';
  if(view=='wait')B.append(el('h2',{textContent:'Finding your account'}),el('p',{textContent:'This takes a moment.'}),el('div',{className:'r'},close));
  else if(view=='none'&&window.ONLINE)B.append(el('h2',{textContent:'The lobby can’t be reached'}),el('p',{textContent:'Check your connection and reload the page. Your progress is kept in this browser.'}),el('div',{className:'r'},close));
  else if(view=='none'){B.append(el('h2',{textContent:'You’re playing as a guest'}),el('p',{textContent:'Signing in isn’t available in this view, so your progress is kept in this browser only.'}),el('div',{className:'r'},close));ready.then(()=>{if(back)draw()})}
  else if(view=='who')B.append(el('h2',{textContent:'Who’s playing?'}),el('p',{className:'q',textContent:(back.local?'Each player here has their own progress. ':'Everyone on this account has their own progress. ')+account()}),el('div',{className:'r'},...L.map(pick),...(L.length<MAX?[add()]:[])),err,el('div',{className:'r'},close));
  else{const adding=view=='add',inp=el('input',{type:'text',maxLength:24,autocomplete:'nickname',value:adding?'':record?.name||text(back.name,24)}),go=el('button',{className:'go',textContent:view=='in'?'Save name':adding?'Start playing':back.solo||back.local?'Save':'Sign in'}),f=el('form',{},el('label',{textContent:'Player name'},inp),err,el('div',{className:'r'},go,...(view=='in'&&!back.solo&&!back.local?[el('button',{type:'button',textContent:'Sign out',onclick:leave})]:[]),close));
   f.onsubmit=e=>{e.preventDefault();doing(go,()=>enter(inp.value,adding?'new':undefined))};
   B.append(el('h2',{textContent:view=='in'?record.name:adding?'New player':back.solo||back.local?'Your name':'Sign in'}),el('p',{className:'q',textContent:adding?'A new player starts from the beginning, with their own animals, recipes and scores.':account()}));
   if(view=='in'){const s=el('p',{className:'q',textContent:status()});s.dataset.save='';B.append(s)}B.append(f);
   if(view=='in'&&!back.solo)B.append(el('p',{className:'q',textContent:back.local?'Sharing this computer? Each person can have their own player.':'Sharing this account? Each person can have their own player.'}),el('div',{className:'r'},...others.map(pick),...(L.length<MAX?[add()]:[])));
   if(adding)setTimeout(()=>inp.focus(),0)}
  box.replaceChildren(B)}
 const old=()=>{const L=back?.old?.()||[],have=new Set(home().map(p=>p.name.toLowerCase()));return L.filter(n=>!have.has(n.toLowerCase()))};
 const status=()=>trouble||(saved?'Your progress is saved.':'Your progress saves as you play.');
 function leave(){for(const s of syncs)s.push();out=true;ls.set('player-out','1');box?.close();back?.leave?.();tell()}

 window.Player={ready,get me(){return me()},get record(){return signedIn()?record:null},people:()=>home().map(({id,name,me})=>({id,name,me})),old,onChange(f){subs.add(f);call(f,me());return()=>subs.delete(f)},signIn:open,enter,signOut:leave,sync,patch,
  publish:(g,s)=>patch({g:{...(record?.g||{}),[key(g)]:plain(s)}}),
  board(f){boards.add(f);call(f,roster());return()=>boards.delete(f)},
  share(g,o){key(g);if(!signedIn())return Promise.reject(new Error('Not signed in'));const k=slot,j=JSON.stringify(o);return queue(()=>back.setShelf(g,k,{j,at:Date.now()}))},
  shelves(g,f){key(g);let off=null,dead=false,last=[];const read=x=>{try{return typeof x?.j=='string'?JSON.parse(x.j):x?.v||null}catch{return null}};
   const send=()=>{const names=new Map(roster().map(p=>[p.id,p.name])),mine=me().id;call(f,last.flatMap(([id,d])=>[[id,read(d)],...Object.keys(d||{}).filter(k=>SLOT.test(k)).slice(0,MAX).map(k=>[id+'~'+k.slice(2),read(d[k])])]).filter(x=>x[1]).map(([id,data])=>({id,name:names.get(id)||'A player',me:id===mine,data})))},b=()=>send();
   ready.then(()=>{if(dead)return;if(!back){send();return}off=back.shelves(g,L=>{last=L;send()});boards.add(b)});return()=>{dead=true;off?.();boards.delete(b)}}};
})();
