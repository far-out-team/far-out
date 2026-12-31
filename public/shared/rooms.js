/* Private rooms and saved progress for the website. There are no accounts and no database.

   A room is a secret code in the link (#room-xxxxxxxxxx). Everyone with the same code is connected through server.mjs,
   which passes messages along and stores nothing. If the line drops, it reconnects by itself.
   Progress stays in this browser. Friends' names, scores and animals are kept too, so they still show when a friend is away.

   ONLINE.room            the code, or '' while playing alone
   ONLINE.open(code)      joins a room. ONLINE.newCode() makes one. ONLINE.link() is the link to share.
   ONLINE.use('room')     the lobby: presence, peers, onPeers, onConnection, join(name), leave. Same calls as Claude's room.
   ONLINE.creatures       animals saved in the Claude version, from carried.js
   window.PLAYER_BACKEND  what player.js uses to keep players, saves and shelves */
(()=>{
 const ABC='abcdefghijkmnpqrstuvwxyz23456789',make=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>ABC[b%32]).join(''),HASH=/^#room-([a-z0-9]{10})$/i,inLink=()=>(location.hash.match(HASH)?.[1]||'').toLowerCase();
 const plain=o=>JSON.parse(JSON.stringify(o)),call=(f,...a)=>{try{f(...a)}catch(e){console.error(e)}};
 const ls={get(k){try{return JSON.parse(localStorage.getItem('far-out-'+k))}catch{return null}},set(k,v){localStorage.setItem('far-out-'+k,JSON.stringify(v))}};
 let mine=ls.get('id');if(typeof mine!='string'||!/^[a-z0-9]{12}$/.test(mine)){mine=make(12);try{ls.set('id',mine)}catch{}}

 // ---- one connection carries every room inside the room: the lobby and each match
 let code='',net=null,say=null,card=null,problem='',ws=null,tries=0,opened=false,closing=false;const far=new Map,here=new Set,lines=new Set;
 const roomsOf=id=>{let r=far.get(id);if(!r)far.set(id,r={at:Date.now(),rooms:new Map});return r},changed=n=>{for(const r of here)if(!n||r.name===n)r.tell()};
 function sub(name,gap){const peer=make(14),hs=new Set;let my={},gone=false,timer=0,big=0,last=0,due=0,sent='';
  // Something big, such as a full drawing, goes out once for everybody who just arrived. A copy for each of them could be more than the server allows.
  const send=to=>{if(gone||!say)return;const now=JSON.stringify(my);if(to&&now.length>20000){big=big||setTimeout(()=>{big=0;sent='';send()},1200);return}if(!to){if(now===sent)return;sent=now}say({r:name,p:peer,d:my},to)},flush=()=>{timer=0;last=performance.now();send()},soon=()=>{if(!timer&&!gone)timer=setTimeout(flush,Math.max(0,gap-(performance.now()-last)))};
  const list=()=>{const L=[{peer,by:mine,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:my}];for(const r of far.values())for(const[p,s]of r.rooms)if(s.r===name)L.push({peer:p,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:s.d});return L};
  const tell=()=>{if(due||gone)return;due=setTimeout(()=>{due=0;if(gone)return;const peers=list();for(const h of[...hs])call(h,{peers,joined:[],left:[],updated:[]})},0)};
  const R={name,again(){sent='';send()},peers:list,connected:()=>!!net,tell,send,async presence(p){if(gone)return;const n={...my};for(const k in p)p[k]===null?delete n[k]:n[k]=p[k];my=plain(n);soon();tell()},
   onPeers(h){hs.add(h);tell();return()=>hs.delete(h)},onConnection(f){lines.add(f);setTimeout(()=>call(f,!!net),0);return()=>lines.delete(f)},
   async leave(){if(gone)return;say?.({r:name,p:peer,d:null});gone=true;clearTimeout(timer);clearTimeout(big);here.delete(R)}};
  here.add(R);return R}
 const secret=make(20),line=on=>{net=on;problem=on?'':'connecting';for(const f of[...lines])call(f,on);changed()};
 function connect(){const w=ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/room',['far-out','r-'+code]);const slow=setTimeout(()=>w.close(),75000);
  w.onopen=()=>w.send('join|'+code+'|'+secret);
  w.onmessage=e=>{if(w!==ws||typeof e.data!='string')return;const m=e.data,a=m.indexOf('|'),b=m.indexOf('|',a+1),from=m.slice(0,a),k=m.slice(a+1,b);let o;try{o=JSON.parse(m.slice(b+1))}catch{return}
   if(from){const w=roomsOf(from);if(k=='card'){keep(o);return}if(k!='s'||!o||typeof o.r!='string'||typeof o.p!='string'||o.r.length>48||o.p.length>20)return;if(o.d&&typeof o.d=='object'){if(!w.rooms.has(o.p)&&w.rooms.size>=12)w.rooms.delete(w.rooms.keys().next().value);w.rooms.set(o.p,{r:o.r,d:o.d})}else w.rooms.delete(o.p);changed(o.r);return}
   if(k=='hi'){clearTimeout(slow);tries=0;for(const id of far.keys())if(!o.peers.includes(id))far.delete(id);say=(x,to)=>{if(w.readyState==1)w.send((to||'')+'|s|'+JSON.stringify(x))};card=to=>{const c=myCard();if(c&&w.readyState==1)w.send((to||'')+'|card|'+JSON.stringify(c))};line(true);for(const s of here)s.again();card()}
   else if(k=='join'){roomsOf(o);for(const s of here)s.send(o);card?.(o)}
   else if(k=='leave'){far.delete(o);changed()}
   else if(k=='full')problem='full'};
  w.onclose=()=>{clearTimeout(slow);if(w!==ws||closing)return;const full=problem=='full';say=card=null;line(false);if(full){problem='full';changed();setTimeout(connect,20000);return}setTimeout(connect,Math.min(6000,400*2**tries++)+Math.random()*300)}}
 async function open(c){c=String(c).toLowerCase();if(!/^[a-z0-9]{10}$/.test(c))throw new Error('That room link isn’t complete. Ask for it again.');if(opened)return;opened=true;code=c;history.replaceState(null,'','#room-'+c);problem='connecting';connect();setInterval(()=>{if(ws?.readyState==1)ws.send('|p|')},30000);
  for(const f of[...lines])call(f,!!net)}
 const main=sub('lobby',90);main.join=async n=>{if(!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(n))throw new TypeError('Bad room name');return sub(n,36)};
 addEventListener('hashchange',()=>{const c=inLink();if(c&&c!==code)location.reload()});addEventListener('pagehide',()=>{closing=true;try{ws?.close(1000)}catch{}});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

 // Progress brought from the old address (see old-site.html): #bring-<base64 of {key: text}>. Nothing already here is replaced.
 function arrive(){const m=location.hash.match(/^#bring-([A-Za-z0-9_-]+)(?:\.([a-z0-9]{10}))?$/);if(!m)return;history.replaceState(null,'',location.pathname+(m[2]?'#room-'+m[2]:''));
  try{const D=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))),got=k=>{try{return JSON.parse(D['far-out-'+k])}catch{return null}},theirs=got('players'),id=got('id');if(!theirs?.name||typeof id!='string')return;
   const done=ls.get('brought')||[];if(done.includes(id))return;const here=ls.get('players')||{},names=()=>[here.name,...Object.keys(here).filter(k=>/^p_/.test(k)).map(k=>here[k]?.name)].filter(Boolean).map(n=>n.toLowerCase());
   for(const k of['',...Object.keys(theirs).filter(k=>/^p_[a-z0-9]{4}$/.test(k)).map(k=>k.slice(2))]){const src=k?theirs['p_'+k]:Object.fromEntries(Object.entries(theirs).filter(([q])=>!/^p_/.test(q)));if(typeof src?.name!='string')continue;let to='';if(here.name)do to=make(4);while(here['p_'+to]);let name=src.name.slice(0,24),n=2;while(names().includes(name.toLowerCase()))name=src.name.slice(0,21)+' '+n++;
    for(const g of['planet','animals','kitchen','space','history','plants']){const s=got('save-'+g+'-'+k);if(s)ls.set('save-'+g+'-'+to,s);const h=got('shelf-'+g),mine=k?h?.['p_'+k]:h?.j?{j:h.j,at:h.at}:null;if(mine){const x=ls.get('shelf-'+g)||{};ls.set('shelf-'+g,to?{...x,['p_'+to]:mine}:{...x,...mine})}}
    if(to)here['p_'+to]={...src,name};else Object.assign(here,src,{name})}
   ls.set('players',here);ls.set('brought',[...done,id]);const slot=D['player-slot'];if(localStorage.getItem('player-slot')==null&&(slot===''||/^[a-z0-9]{4}$/.test(slot||''))&&(slot===''||here['p_'+slot]))localStorage.setItem('player-slot',slot)}catch(e){console.warn('Couldn’t bring your progress over',e)}}
 // ---- players on this browser, and what friends have shown us
 arrive();let raw=ls.get('players'),friends=new Map,stale=0;friends=new Map((ls.get('friends')||[]).filter(f=>f?.id).map(f=>[f.id,f]));const seers=new Set,shelfers=new Set,GAMES=['animals','kitchen','space','history','plants'];
 const shelfOf=(g,k)=>{const s=ls.get('shelf-'+g);return k?s?.['p_'+k]:s?.j?{j:s.j,at:s.at}:null};
 function myCard(){const m=window.Player?.me;if(!m?.signedIn)return null;const k=m.id.split('~')[1]||'',rec={},src=k?raw?.['p_'+k]:raw;for(const q in src||{})if(!/^p_/.test(q))rec[q]=src[q];const shelves={};for(const g of GAMES){const s=shelfOf(g,k);if(s)shelves[g]=s}return plain({id:m.id,rec,shelves})}
 const shout=()=>{clearTimeout(stale);stale=setTimeout(()=>card?.(),700)};
 function keep(o){if(!o||typeof o!='object'||typeof o.id!='string'||!/^[a-z0-9]{12}(~[a-z0-9]{4})?$/.test(o.id)||o.id.startsWith(mine)||typeof o.rec?.name!='string'||JSON.stringify(o).length>400000)return;
  const shelves={};for(const g of GAMES){const s=o.shelves?.[g];if(typeof s?.j=='string')shelves[g]={j:s.j,at:+s.at||0}}friends.delete(o.id);friends.set(o.id,{id:o.id,rec:o.rec,shelves});while(friends.size>30)friends.delete(friends.keys().next().value);
  try{ls.set('friends',[...friends.values()])}catch{}everyone()}
 const everyone=()=>{for(const f of[...seers])f();for(const f of[...shelfers])f()},store=()=>{ls.set('players',raw);everyone();shout()};
 const OLD=window.CARRIED||{players:[],creatures:[]};
 window.PLAYER_BACKEND=async()=>({id:mine,name:'',email:'',how:'browser',local:true,
  watch(f){f(raw&&plain(raw),false);window.Player?.onChange?.(shout)},
  players(f){const g=()=>f([...(raw?[[mine,plain(raw)]]:[]),...[...friends.values()].map(x=>[x.id,plain(x.rec)])]);seers.add(g);g()},
  async setRecord(d){raw={...raw,...plain(d)};store()},
  async getSave(g,k){return ls.get('save-'+g+'-'+k)},async setSave(g,k,d){ls.set('save-'+g+'-'+k,d)},
  async setShelf(g,k,d){const s=ls.get('shelf-'+g)||{};ls.set('shelf-'+g,k?{...s,['p_'+k]:d}:{...s,...d});everyone();shout()},
  shelves(g,f){const h=()=>{const s=ls.get('shelf-'+g);f([...(s?[[mine,s]]:[]),...[...friends.values()].filter(x=>x.shelves?.[g]).map(x=>[x.id,x.shelves[g]])])};shelfers.add(h);h();return()=>shelfers.delete(h)},
  // Players from the Claude version. bring() copies one into a new player here; the original stays as it was.
  old:()=>OLD.players.map(p=>p.name),
  async bring(name,k){const p=OLD.players.find(p=>p.name===name);if(!p)return{};for(const g in p.saves)await this.setSave(g,k,plain(p.saves[g]));for(const g in p.shelves)await this.setShelf(g,k,plain(p.shelves[g]));return plain(p.record)}});
 window.ONLINE={get room(){return code},get problem(){return problem},get signedIn(){return true},get linked(){return inLink()},get up(){return!!net},newCode:()=>make(10),open,link:()=>location.origin+location.pathname+(code?'#room-'+code:''),use:async n=>n=='room'?main:null,creatures:OLD.creatures};
})();
