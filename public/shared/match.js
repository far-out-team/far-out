/* Finding other people and playing against them. Load after player.js.

   Match.open(game, fn)          live list of matches waiting for players: [{code, name, players, max, info}]. Returns "stop".
   Match.host(game, {max, info}) opens a match. Promise of a session. max is how many can play (default 2).
   Match.join(game, code)        joins by code. Promise of a session. Rejects with a message you can show.
   Match.quick(game, {info, signal})  joins whoever is waiting, or waits for somebody. Resolves once there are two.
   Match.invite(game, code)      a link that brings a friend straight to this match, or '' where links can't do that.
   Match.invited(game)           the code from such a link, once, or ''.
   Match.available()             promise of true if other people can be reached from here.

   A session:
     code, me (my peer label), isHost
     players()                   [{peer, id, name, me, host, state}] in joining order. Everyone sees the same order.
     onPlayers(fn)               fn(players) when somebody joins, leaves or renames
     state(obj)                  my live state, such as where I am. Send the whole thing each time, up to 60 times a second.
                                 Only the newest arrives. Keep it under 1.5 KB.
     onState(fn)                 fn(peer, state)
     send(type, data)            something that must arrive once, such as "ready". Under 500 bytes, a few a second.
     on(type, fn)                fn(data, peer). Your own sends don't come back to you.
     close()                     stop listing the match, for example once it has started
     onEnd(fn)                   fn(reason) if the connection is lost for good
     leave()                     leave the match. It also happens by itself when the page closes.
   If the host leaves, the next player in order becomes host (isHost changes, onPlayers fires).

   Everything received was written by another player's browser: check every value before using it.
   Inside Claude this uses the page's live room. On an ordinary website browsers connect to each other directly.
   Add ?net=tabs to the address to test with two tabs of one browser. */
(()=>{
 const LETTERS='BCDFGHJKLMNPQRSTVWXZ',GAMES=['animals','kitchen','space'],topSearch=(()=>{try{return window.parent.location.search}catch{return location.search}})(),enc=new TextEncoder,size=o=>enc.encode(JSON.stringify(o)).length;
 const text=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,n),code4=v=>text(v,12).toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
 // Objects handed to the planet's page are rebuilt there, since a lab is a separate document.
 const native=o=>{let J=JSON;try{if(window.parent!==window&&window.parent.claude)J=window.parent.JSON}catch{}return J.parse(JSON.stringify(o))};
 const call=(f,...a)=>{try{f(...a)}catch(e){console.error(e)}};

 // ---- three ways to reach people. join(name) gives {me, put(obj), leave()}, and calls got([{peer, id, data}]) on any change.
 async function claude(){const r=await(window.ONLINE||window.claude).use('room').catch(()=>null);if(!r)return null;
  const wrap=(room,field)=>(got,lost)=>{const off=room.onPeers(({peers})=>got(peers.filter(p=>p.kind=='viewer').map(p=>({peer:p.peer,id:p.by,self:p.sameTab,data:field?p.presence?.[field]:p.presence?.d}))),e=>lost(e.code));const F=field||'d';
   return{put:o=>room.presence(native({[F]:o})).catch(()=>{}),leave:()=>{off();if(field)room.presence(native({[field]:null})).catch(()=>{});else room.leave().catch(()=>{})}}};
  return{others:()=>r.peers().filter(p=>p.kind=='viewer'&&!p.sameTab).length,lobby:async(game,got,lost)=>wrap(r,'mm')(L=>got(L.filter(p=>p.data?.g===game)),lost),join:async(name,got,lost)=>wrap(await r.join(name),'')(got,lost)}}
 async function p2p(){if(!window.RTCPeerConnection)return null;const base=document.currentScript?.src||[...document.scripts].map(s=>s.src).find(s=>/shared\/match\.js/.test(s));
  if(!window.P2P)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('p2p.js',base).href;s.onload=ok;s.onerror=no;document.head.append(s)});
  const join=async(name,got)=>{const mine=Math.random().toString(36).slice(2,12),m=new Map,r=P2P.joinRoom({appId:(window.PLANET_ID||'far-out-v1')+'-play',...(window.PLANET_RELAYS?{relayConfig:{urls:window.PLANET_RELAYS}}:{})},name),a=r.makeAction('m');let last=null;
   const tell=()=>got([{peer:mine,id:null,self:true,data:last},...[...m.values()]]),send=t=>last&&a.send({f:mine,d:last},t?{target:t}:undefined).catch(()=>{});
   a.onMessage((d,{peerId})=>{if(!d||typeof d.f!='string')return;m.set(peerId,{peer:d.f.slice(0,16),id:null,data:d.d});tell()});r.onPeerJoin(({peerId})=>send(peerId));r.onPeerLeave(({peerId})=>{m.delete(peerId);tell()});const beat=setInterval(send,2500);
   return{put(o){last=o;send();tell()},leave(){clearInterval(beat);r.leave()}}};
  return{lobby:(g,got)=>join('lobby-'+g,got),join}}
 async function tabs(){const join=async(name,got)=>{const mine=Math.random().toString(36).slice(2,12),ch=new BroadcastChannel('far-out-'+name),m=new Map;let last=null;const tell=()=>got([{peer:mine,id:null,self:true,data:last},...m.values()]),send=()=>last&&ch.postMessage({f:mine,d:last});
   ch.onmessage=({data:q})=>{if(q.bye)m.delete(q.f);else if(q.hi){send();return}else m.set(q.f,{peer:q.f,id:null,data:q.d});tell()};ch.postMessage({f:mine,hi:1});
   return{put(o){last=JSON.parse(JSON.stringify(o));send();tell()},leave(){ch.postMessage({f:mine,bye:1});ch.close()}}};return{lobby:(g,got)=>join('lobby-'+g,got),join}}
 let net=null;const reach=()=>net||=(async()=>{try{if(/[?&]net=tabs\b/.test(topSearch))return await tabs();if(/[?&]offline\b/.test(topSearch))return null;return window.ONLINE||window.claude?.use?await claude():await p2p()}catch(e){console.warn('Can’t reach other players',e);return null}})();
 const need=async()=>{const n=await reach();if(!n)throw new Error('Other players can’t be reached from this view.');return n};

 // ---- the lobby: who is waiting
 const lobbies=new Map;
 function lobby(game){if(!GAMES.includes(game))throw new TypeError('Unknown game: '+game);let l=lobbies.get(game);if(l)return l;l={subs:new Set,list:[],ad:null,link:null};lobbies.set(game,l);
  l.start=()=>l.link||=need().then(n=>n.lobby(game,L=>{l.list=L.filter(p=>!p.self&&p.data).map(p=>({code:code4(p.data.c),name:text(p.data.n,24)||'Someone',players:Math.max(1,Math.min(99,p.data.k|0)),max:Math.max(2,Math.min(99,p.data.x|0)),quick:!!p.data.q,info:p.data.i})).filter(m=>m.code.length==4&&m.players<m.max);for(const f of[...l.subs])call(f,l.list)},()=>{l.list=[];for(const f of[...l.subs])call(f,[])}));
  // once connected this happens at once: a lab that is closing has no time to wait
  l.show=async ad=>{l.ad=ad;(l.on||await l.start()).put(l.ad?{g:game,...l.ad}:{g:''})};l.start().then(k=>{l.on=k}).catch(()=>{});return l}

 async function enter(game,code,opt){const n=await need(),t0=Date.now(),host0=!!opt.host,max=opt.max||2;let peers=[],box=[],seq=0,my={},dead=false,timer=0,lastPut=0,link=null,sig='',seenHost=false;const heard=new Map,states=new Map,on=new Map,F={players:new Set,state:new Set,end:new Set},born=Date.now()%1e9;
  const body=()=>{const now=Date.now();box=box.filter(b=>now-b.t<6000);while(box.length>1&&size(box)>2100)box.shift();return{g:game,b:born,j:host0?0:t0,n:Player.me.name||opt.name||'Guest',u:Player.me.id,s:my,o:box.map(b=>[b.i,b.k,b.d])}};
  const flush=()=>{timer=0;if(dead||!link)return;lastPut=performance.now();link.put(body())},put=()=>{if(!timer&&!dead)timer=setTimeout(flush,Math.max(0,38-(performance.now()-lastPut)))};
  const view=()=>peers.map((p,i)=>({peer:p.peer,id:p.id&&typeof p.data.u=='string'&&p.data.u.startsWith(p.id+'~')?p.data.u.slice(0,80):p.id||null,name:text(p.data.n,24)||'Guest',me:!!p.self,host:i==0,state:p.self?my:p.data.s}));
  const got=L=>{if(dead)return;peers=L.filter(p=>p.data&&p.data.g===game&&Number.isFinite(p.data.j)).sort((a,b)=>a.data.j-b.data.j||(a.peer<b.peer?-1:1)).slice(0,max);
   const s=JSON.stringify(peers.map(p=>[p.peer,p.data.n]));if(s!=sig){sig=s;const v=view();for(const f of[...F.players])call(f,v);if(ad)list()}
   for(const p of peers){if(p.self)continue;let h=heard.get(p.peer);if(!h||h.b!==p.data.b){h={b:p.data.b,i:0};heard.set(p.peer,h)}for(const e of Array.isArray(p.data.o)?p.data.o:[]){if(!Array.isArray(e)||!(e[0]>h.i))continue;h.i=e[0];for(const f of[...(on.get(e[1])||[])])call(f,e[2],p.peer)}
    if(p.data.s&&states.get(p.peer)!==p.data.s){states.set(p.peer,p.data.s);for(const f of[...F.state])call(f,p.peer,p.data.s)}}};
  let ad=null;const list=()=>lobby(game).show(ad&&{c:code,n:Player.me.name||'Guest',k:Math.max(1,peers.length),x:max,i:ad.info??null,q:ad.quick?1:0}).catch(()=>{});
  link=await n.join('m-'+game+'-'+code.toLowerCase(),got,why=>{if(dead)return;dead=true;for(const f of[...F.end])call(f,why)});flush();
  const reg=(set,f)=>{set.add(f);return()=>set.delete(f)},beat=setInterval(()=>{if(box.length)put()},700);
  const S={code,game,max,get me(){return peers.find(p=>p.self)?.peer||''},get isHost(){return!!peers[0]?.self},players:view,onPlayers:f=>{const o=reg(F.players,f);call(f,view());return o},state(o){my=o;put()},onState:f=>reg(F.state,f),
   send(type,data){box.push({i:++seq,k:String(type),d:data??null,t:Date.now()});put()},on(type,f){if(!on.has(type))on.set(type,new Set);return reg(on.get(type),f)},list(a){ad=a;return list()},close(){if(ad){ad=null;list()}},onEnd:f=>reg(F.end,f),
   leave(){if(dead)return;S.close();dead=true;clearTimeout(timer);clearInterval(beat);live.delete(S);link.leave()}};
  live.add(S);return S}
 const live=new Set;addEventListener('pagehide',()=>{for(const s of[...live])s.leave();for(const l of lobbies.values())l.on?l.on.leave():l.link?.then(k=>k.leave()).catch(()=>{})});
 const wait=(ms,signal)=>new Promise((ok,no)=>{const t=setTimeout(ok,ms);signal?.addEventListener('abort',()=>{clearTimeout(t);no(signal.reason)},{once:true})});
 const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>LETTERS[b%20]).join('');
 async function host(game,{max=2,info=null,quick=false,name}={}){lobby(game);const s=await enter(game,newCode(),{host:true,max,name});await s.list({info,quick});return s}
 async function join(game,code,{max,name}={}){code=code4(code);if(code.length!=4)throw new Error('A code has four letters.');
  // a challenge accepted in the lobby: both people are on their way, and either lab may take a while to load
  const d=duel();if(d&&d.game==game&&d.code==code){planet().DUEL=null;const s=await enter(game,code,{max:2,name,host:d.host}),t=Date.now();while(Date.now()-t<60000){if(s.players().length>1){await wait(250);return s}await wait(150)}s.leave();throw new Error((text(d.foe,24)||'The other player')+' didn’t arrive. Challenge them again from the lobby.')}
  lobby(game);max=max||lobby(game).list.find(m=>m.code==code)?.max||99;const s=await enter(game,code,{max,name}),t=Date.now();
  while(Date.now()-t<9000){const p=s.players();if(p.length>1&&!p[0].me&&p.some(x=>x.me)){await wait(250);if(s.players().some(x=>x.me))return s}await wait(150)}
  const full=s.players().length>1;s.leave();throw new Error(full?'That match is already full.':'No match with that code. '+((await reach())?.others?.()===0?window.ONLINE?'Nobody else is in your room right now.':'Nobody else is connected right now. Ask your friend to reload the page and land on the planet, then try again.':'Check it with your friend.'))}
 async function quick(game,{info=null,signal,name}={}){const l=lobby(game);await l.start();await wait(900,signal);const tried=new Set,pick=below=>l.list.find(m=>!tried.has(m.code)&&(!m.quick||!below||m.code<below));
  for(;;){let m;while((m=pick())){tried.add(m.code);try{const s=await join(game,m.code,{max:m.max,name});if(signal?.aborted){s.leave();throw signal.reason}return s}catch(e){if(signal?.aborted)throw e}}
   const s=await host(game,{max:2,info,quick:true,name});try{while(true){await wait(200,signal);if(s.players().length>1){s.close();return s}
    // somebody opened a match, or two people both started waiting: then the later code gives way to the earlier one
    if(pick(s.code)){s.leave();break}}}catch(e){s.leave();throw e}}}
 const planet=()=>{try{if(window.parent!==window&&window.parent.Match)return window.parent}catch{}return window},duel=()=>{const d=planet().DUEL;return d&&Date.now()-d.at<60000?d:null};
 const top=()=>{try{return window.parent.location}catch{return location}};
 window.Match={open(game,f){const l=lobby(game);l.subs.add(f);call(f,l.list);return()=>l.subs.delete(f)},host,join,quick,available:async()=>!!await reach()&&(!window.ONLINE||!!window.ONLINE.room),
  invite(game,code){const u=top();return window.ONLINE||window.claude?.use||!/^https?:/.test(u.protocol)?'':u.href.split('#')[0]+'#'+game+'-'+code.toLowerCase()},
  invited(game){const d=duel();if(d&&d.game==game)return d.code;try{const m=top().hash.match(/^#(animals|kitchen|space)-([a-z]{4})$/i);if(m&&m[1].toLowerCase()==game){top().hash=window.ONLINE?.room?'room-'+window.ONLINE.room:'';return m[2].toUpperCase()}}catch{}return''}};
})();
