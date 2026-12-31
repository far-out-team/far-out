// Who else is here. Inside Claude it uses the page's live room; anywhere else, browsers connect to each other
// directly (no server to run). If neither works the planet still plays, just without other people.
// Every player shares one small object: {n:name,l:look,p:[x,y,z,turn,speed,air,pose,ride],t:[instrument,[[note + 20 for each octave step + 100 when it is let go + 200 with sustain + 400 when a loop plays it,when,instrument,number,loudness of the loop unless it is 100],...]] and j:[beats per minute,when beat 0 was,when that was decided,by whom,now,[[player,how late their messages are],...]] (hub/music.js),h:[whose hand,0 no / 1 asking / 2 holding,when] (hub/starstruck.js),w:lab they are in,m:[game, code] of the match they are playing,c:[chat,when],e:[emote,when],v and r: see hub/lobby.js,
// z: when they last turned gravity off (hub/zero.js),d: the last marks they drew (hub/art.js),g:[mini game, round, score, 1 playing or 2 finished],b: the football, from whoever touched it (hub/games.js),
// s: the last snowballs they threw, [[when, x, y, z, speed x, y, z, 1 without gravity],...],k: [who knocked them out, when] (hub/snow.js)}
const Net=(()=>{
 let me={},room=null,self='',warned=false,mode='off',send=()=>{},peers=new Map,dirty=false,last=0,status=()=>{};const seen=new Map;
 const S=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,n),N=(v,d=0,m=400)=>Number.isFinite(+v)?Math.max(-m,Math.min(m,+v)):d;
 const tune=m=>{if(!Array.isArray(m)||!Array.isArray(m[1]))return null;const L=m[1].slice(-96).filter(x=>Array.isArray(x)).map(x=>[Math.max(0,N(x[0],0,799)|0),N(x[1],0,1e15),Math.max(0,N(x[2]??m[0],0,4)|0),Math.max(0,N(x[3],0,1e9)|0),...(x[4]==null?[]:[Math.max(0,N(x[4],0,150)|0)])]);return L.length?[Math.max(0,N(m[0],0,4)|0),L]:null};
 const jam=m=>Array.isArray(m)&&Array.isArray(m[5])&&+m[0]>=40&&+m[0]<=220?[Math.round(+m[0]),N(m[1],0,1e15),N(m[2],0,1e15),S(m[3],40),N(m[4],0,1e15),m[5].slice(0,12).filter(x=>Array.isArray(x)).map(x=>[S(x[0],40),N(x[1],0,1e15)])]:null;
 // one mark of a drawing, as hub/art.js describes it
 const mark=a=>{if(!Array.isArray(a)||!/^[a-z0-9]{6,14}$/.test(a[0])||!(a[1]>0&&a[1]<Date.now()+864e5))return null;const i=(v,m)=>Math.max(0,N(v,0,m)|0),w=a[8]?'':String(a[7]??'').slice(0,400);if(w.length%4||!/^[\w-]*$/.test(w)||!w&&!a[8]&&a[3]!=4)return null;return[a[0],Math.round(a[1]),i(a[2],2),i(a[3],4),i(a[4],11),i(a[5],2),i(a[6],2),w,a[8]?1:0]};
 // Nothing another browser sends is trusted: every field is cut to size and type here.
 const clean=d=>{if(!d||typeof d!='object')return null;const p=Array.isArray(d.p)?d.p:[];return{n:S(d.n,18)||'Visitor',l:cleanLook(d.l),p:[N(p[0]),N(p[1]),N(p[2]),N(p[3],0,9),N(p[4],0,20),p[5]?1:0,Math.max(0,N(p[6],0,11)|0),Math.max(0,N(p[7],0,99)|0)],t:tune(d.t),j:jam(d.j),w:S(d.w,20),z:N(d.z,0,1e15),d:Array.isArray(d.d)?d.d.slice(0,24).map(mark).filter(Boolean):null,m:Array.isArray(d.m)&&/^[A-Z]{4}$/.test(d.m[1])?[S(d.m[0],12),d.m[1]]:null,c:Array.isArray(d.c)?[S(d.c[0],120),N(d.c[1],0,1e15)]:null,e:Array.isArray(d.e)?[S(d.e[0],8),N(d.e[1],0,1e15)]:null,
  s:Array.isArray(d.s)?d.s.slice(-3).filter(x=>Array.isArray(x)&&x[0]>0).map(x=>[N(x[0],0,1e15),N(x[1]),N(x[2]),N(x[3]),N(x[4],0,60),N(x[5],0,60),N(x[6],0,60),x[7]?1:0]):null,k:Array.isArray(d.k)?[S(d.k[0],40),N(d.k[1],0,1e15)]:null,
  h:Array.isArray(d.h)?[S(d.h[0],40),Math.max(0,N(d.h[1],0,2)|0),N(d.h[2],0,1e15)]:null,
  v:Array.isArray(d.v)?[S(d.v[0],40),S(d.v[1],12),S(d.v[2],4),N(d.v[3],0,1e15)]:null,r:Array.isArray(d.r)?[S(d.r[0],40),S(d.r[1],4),d.r[2]?1:0,N(d.r[3],0,1e15)]:null,
  g:Array.isArray(d.g)&&/^(hoops|stars|bop)$/.test(d.g[0])?[d.g[0],N(d.g[1],1,2e9)|0,N(d.g[2],0,999),d.g[3]==2?2:1]:null,b:Array.isArray(d.b)?[N(d.b[0],0,20),N(d.b[1],1,30),N(d.b[2],0,20),N(d.b[3],0,40),N(d.b[4],0,40),N(d.b[5],0,40),Math.abs(N(d.b[6],0,1e9))|0,Math.abs(N(d.b[7],0,5))|0,Math.abs(N(d.b[8],0,5))|0]:null}};
 const put=(id,d)=>{const c=clean(d);if(c&&(peers.has(id)||peers.size<40)){c.at=Date.now();peers.set(id,c);seen.set(id,performance.now())}};
 const code=()=>{const h=(/^#(animals|kitchen|space|history|plants)-[a-z]{4}$/i.test(location.hash)?'':location.hash).replace('#','').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,24);return h||'plaza'};
 async function start(first,onStatus){status=onStatus;me=first;
  if(window.ONLINE||window.claude?.use){const r=await(window.ONLINE||window.claude).use('room').catch(()=>null);if(!r){status('alone');return}
   room=r;mode='room';send=()=>r.presence({n:me.n,l:me.l,p:me.p,w:me.w||'',c:me.c||null,e:me.e||null,v:me.v||null,r:me.r||null,m:me.m||null,t:me.t||null,j:me.j?[...me.j.slice(0,4),Date.now(),me.j[5]]:null,h:me.h||null,g:me.g||null,b:me.b||null,z:me.z||null,d:me.d||null,s:me.s||null,k:me.k||null}).catch(e=>{if(!warned){warned=true;console.warn('Couldn’t send to other players',e)}});
   r.onPeers(({peers:P})=>{const on=new Set;for(const q of P){if(q.sameTab)self=q.peer;if(q.sameTab||q.kind!='viewer'||!q.presence?.n)continue;on.add(q.peer);put(q.peer,q.presence)}for(const k of peers.keys())if(!on.has(k))peers.delete(k)},()=>status('alone'));
   r.onConnection(c=>status(c?'live':'alone'));send();return}
  if(!window.RTCPeerConnection||location.search.includes('offline')){status('alone');return}
  status('looking');
  try{if(!window.P2P)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='shared/p2p.js';s.onload=ok;s.onerror=no;document.head.append(s)});
   const cfg={appId:window.PLANET_ID||'far-out-v1',...(window.PLANET_RELAYS?{relayConfig:{urls:window.PLANET_RELAYS}}:{})};
   const r=P2P.joinRoom(cfg,code()),a=r.makeAction('state');mode='p2p';send=t=>a.send(me,t?{target:t}:undefined).catch(()=>{});
   a.onMessage((d,{peerId})=>put(peerId,d));r.onPeerJoin(({peerId})=>{status('live');send(peerId)});r.onPeerLeave(({peerId})=>peers.delete(peerId));r.onError?.(()=>{});send()}catch(e){console.warn('No live connection',e);status('alone')}}
 return{start,peers,code,mark,get mode(){return mode},get self(){return self},set(p){Object.assign(me,p);dirty=true},
  tick(t){const w=mode=='room'?90:120;if(mode=='off')return;if((dirty&&t-last>w)||t-last>2500){last=t;dirty=false;send()}if(mode=='p2p')for(const[k,v]of seen)if(t-v>9000){peers.delete(k);seen.delete(k)}}}
})();
