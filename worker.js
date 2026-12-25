/* The same room server as server.mjs, for Cloudflare Workers. The game's files in public/ are handed out by Cloudflare itself;
   this only passes messages between people in the same room. One Room object per room code. Nothing is stored.
   See server.mjs for the message format. The room code arrives in the WebSocket protocol list, so it stays out of addresses and logs. */
import{DurableObject}from'cloudflare:workers';
const MAX=12,GRACE=7000,BIG=420000;
// Phones only play a video, and players can only skip in it, if they can ask for a part of the file.
const FILM='/trailer/far-out-trailer.mp4',film=async(q,env)=>{const h=new Headers(q.headers),want=/^bytes=(\d*)-(\d*)$/.exec(h.get('range')||'');h.delete('range');if(want)h.delete('if-none-match');const r=await env.ASSETS.fetch(new Request(q.url,{method:want?'GET':q.method,headers:h})),H=new Headers(r.headers);H.set('accept-ranges','bytes');
 if(!want||r.status!=200||!want[1]&&!want[2])return new Response(r.body,{status:r.status,headers:H});
 const b=await r.arrayBuffer(),n=b.byteLength,from=want[1]?+want[1]:Math.max(0,n-want[2]),to=want[1]&&want[2]?Math.min(+want[2],n-1):n-1;if(from>to){H.set('content-range','bytes */'+n);H.delete('content-length');return new Response(null,{status:416,headers:H})}
 H.set('content-range',`bytes ${from}-${to}/${n}`);H.set('content-length',String(to-from+1));return new Response(q.method=='HEAD'?null:b.slice(from,to+1),{status:206,headers:H})};
export default{async fetch(q,env){const u=new URL(q.url);if(u.pathname=='/healthz')return new Response('ok');if(u.pathname==FILM)return film(q,env);if(u.pathname!='/room')return new Response('Not found',{status:404});
 if(q.headers.get('upgrade')!='websocket')return new Response('This address is for the game.',{status:426});
 let host='';try{host=new URL(q.headers.get('origin')).host}catch{}if(host!==u.host)return new Response('No',{status:403});
 const code=(q.headers.get('sec-websocket-protocol')||'').split(',').map(s=>s.trim()).find(s=>/^r-[a-z0-9]{10}$/.test(s));if(!code)return new Response('No room',{status:400});
 return env.ROOMS.get(env.ROOMS.idFromName(code.slice(2))).fetch(q)}};
export class Room extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.away=new Map;this.rate=new Map;ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('|p|','|p|0'))}
 fetch(){const[a,b]=Object.values(new WebSocketPair);this.ctx.acceptWebSocket(b);setTimeout(()=>{if(b.readyState==1&&!b.deserializeAttachment())this.end(b,1008,'no join')},15000);return new Response(null,{status:101,webSocket:a,headers:{'sec-websocket-protocol':'far-out'}})}
 end(ws,c,why){try{ws.close(c,why)}catch{}}
 put(ws,m){try{ws.send(m)}catch{}}
 // everyone connected, as [socket, {id, s}]
 here(){return this.ctx.getWebSockets().filter(w=>w.readyState==1).map(w=>[w,w.deserializeAttachment()]).filter(p=>p[1]&&!p[1].out)}
 tell(m,not){for(const[w]of this.here())if(w!==not)this.put(w,m)}
 webSocketMessage(ws,m){if(typeof m!='string'||m.length>BIG)return this.end(ws,1009,'too big');
  const now=Date.now(),r=this.rate.get(ws)||{t:600000,n:300,at:now};this.rate.set(ws,r);r.t=Math.min(900000,r.t+(now-r.at)*200)-m.length;r.n=Math.min(400,r.n+(now-r.at)*.15)-1;r.at=now;if(r.t<0||r.n<0)return this.end(ws,1008,'too much');
  const a=m.indexOf('|'),b=m.indexOf('|',a+1);if(a<0||b<0)return;let me=ws.deserializeAttachment();
  if(me?.out)return;
  if(!me){const s=m.slice(b+1);if(m.slice(0,a)!='join'||!/^[a-z0-9]{20}$/.test(s))return this.end(ws,1008,'bad join');
   const all=this.here(),old=all.find(p=>p[1].s===s),gone=this.away.get(s);
   if(!old&&!gone&&all.length+this.away.size>=MAX){this.put(ws,'|full|{}');return this.end(ws,1013,'full')}
   if(gone){clearTimeout(gone.timer);this.away.delete(s)}if(old){old[0].serializeAttachment({...old[1],out:1});this.end(old[0],4001,'opened again')}
   me={id:old?.[1].id||gone?.id||[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(16).padStart(2,'0')).join(''),s};ws.serializeAttachment(me);
   const peers=[...this.here().filter(p=>p[0]!==ws).map(p=>p[1].id),...[...this.away.values()].map(p=>p.id)];this.put(ws,'|hi|'+JSON.stringify({id:me.id,peers}));this.tell('|join|'+JSON.stringify(me.id),ws);return}
  const to=m.slice(0,a),k=m.slice(a+1,b);if(k!='s'&&k!='card')return;const o=me.id+'|'+k+'|'+m.slice(b+1);if(to){for(const[w,p]of this.here())if(p.id===to)this.put(w,o)}else this.tell(o,ws)}
 left(ws,now){this.rate.delete(ws);let me=null;try{me=ws.deserializeAttachment()}catch{}if(!me||me.out)return;try{ws.serializeAttachment({...me,out:1})}catch{}
  const go=()=>{this.away.delete(me.s);this.tell('|leave|'+JSON.stringify(me.id),ws)};if(now)go();else this.away.set(me.s,{id:me.id,timer:setTimeout(go,GRACE)})}
 webSocketClose(ws,c){this.left(ws,c==1000||c==1001||c==1008||c==1009);this.end(ws,1000,'')}
 webSocketError(ws){this.left(ws,false)}}
