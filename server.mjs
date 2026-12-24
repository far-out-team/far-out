/* The whole website: hands out the game (public/) and passes messages between people in the same room.
   Nothing is stored. A room exists only while somebody is in it, and there is no list of rooms.

   Messages are text. A browser first sends  join|<room code>|<its own secret>.  After that:
     from a browser   <to or empty>|<kind>|<json>          to everyone in the room, or to one person
     to a browser     <from>|<kind>|<json>
     also to it       |hi|{"id","peers"}   |join|"id"   |leave|"id"   |full|{}
     |p|              a sign of life from the browser, not passed on
   Somebody whose line drops keeps their place for a few seconds, so a match survives a short break. */
import http from'node:http';import fs from'node:fs';import path from'node:path';import zlib from'node:zlib';import{createHash,randomBytes}from'node:crypto';import{fileURLToPath}from'node:url';import{WebSocketServer}from'ws';
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),'public'),PORT=+process.env.PORT||10000,MAX=12,ROOMS=300,GRACE=+process.env.GRACE||7000;
const TYPE={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.md':'text/plain;charset=utf-8'},files=new Map;
for(const f of fs.readdirSync(ROOT,{recursive:true})){const p=path.join(ROOT,f);if(!fs.statSync(p).isFile())continue;const raw=fs.readFileSync(p);files.set('/'+f.split(path.sep).join('/'),{raw,gz:zlib.gzipSync(raw,{level:9}),tag:'"'+createHash('sha1').update(raw).digest('hex').slice(0,16)+'"',type:TYPE[path.extname(f)]||'text/plain;charset=utf-8'})}
const web=http.createServer((q,r)=>{let u;try{u=decodeURIComponent(q.url.split('?')[0])}catch{u='?'}if(u=='/healthz'){r.writeHead(200).end('ok');return}if(q.method!='GET'&&q.method!='HEAD'){r.writeHead(405).end();return}if(u.endsWith('/'))u+='index.html';const f=files.get(u);if(!f){r.writeHead(404,{'content-type':'text/plain'}).end('Not found');return}
 const h={'content-type':f.type,etag:f.tag,'cache-control':'no-cache',vary:'accept-encoding','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};if(q.headers['if-none-match']===f.tag){r.writeHead(304,h).end();return}const z=/\bgzip\b/.test(q.headers['accept-encoding']||''),b=z?f.gz:f.raw;if(z)h['content-encoding']='gzip';h['content-length']=b.length;r.writeHead(200,h).end(q.method=='HEAD'?undefined:b)});
const same=q=>{try{return new URL(q.headers.origin).host===q.headers.host}catch{return false}};
const wss=new WebSocketServer({server:web,path:'/room',maxPayload:420000,verifyClient:({req})=>same(req),perMessageDeflate:{threshold:100,zlibDeflateOptions:{level:4,memLevel:7},concurrencyLimit:4}});
const rooms=new Map;let out=0;// room code -> Map(secret -> {id, ws, timer})
const put=(ws,m)=>{if(ws?.readyState!==1)return;if(ws.bufferedAmount>1500000){ws.terminate();return}out+=m.length;ws.send(m)};
const tell=(room,m,not)=>{for(const p of room.values())if(p!==not)put(p.ws,m)};
wss.on('connection',ws=>{let room=null,me=null,code='',tokens=600000,msgs=300,at=Date.now();ws.alive=true;const late=setTimeout(()=>{if(!room)ws.terminate()},15000);ws.on('pong',()=>{ws.alive=true});ws.on('error',()=>{});
 ws.on('message',(d,bin)=>{ws.alive=true;const now=Date.now();tokens=Math.min(900000,tokens+(now-at)*200);msgs=Math.min(400,msgs+(now-at)*.15);at=now;tokens-=d.length;msgs--;if(bin||tokens<0||msgs<0){ws.close(1008,'too much');return}const m=d.toString(),a=m.indexOf('|'),b=m.indexOf('|',a+1);if(a<0||b<0)return;
  if(!room){const s=m.slice(b+1);code=m.slice(a+1,b);if(m.slice(0,a)!='join'||!/^[a-z0-9]{10}$/.test(code)||!/^[a-z0-9]{20}$/.test(s)){ws.close(1008,'bad join');return}
   let r=rooms.get(code);if(!r){if(rooms.size>=ROOMS){put(ws,'|full|{}');ws.close(1013);return}rooms.set(code,r=new Map)}me=r.get(s);if(me){clearTimeout(me.timer);me.timer=0;const old=me.ws;me.ws=ws;if(old&&old!==ws)old.terminate()}else{if(r.size>=MAX){put(ws,'|full|{}');ws.close(1013);return}r.set(s,me={id:randomBytes(6).toString('hex'),ws,timer:0,s})}
   room=r;clearTimeout(late);put(ws,'|hi|'+JSON.stringify({id:me.id,peers:[...r.values()].filter(p=>p!==me).map(p=>p.id)}));tell(r,'|join|'+JSON.stringify(me.id),me);return}
  const to=m.slice(0,a),k=m.slice(a+1,b);if(k!='s'&&k!='card')return;const o=me.id+'|'+k+'|'+m.slice(b+1);if(to){for(const p of room.values())if(p.id===to)put(p.ws,o)}else tell(room,o,me)});
 ws.on('close',c=>{clearTimeout(late);if(!room||me.ws!==ws)return;me.ws=null;const go=()=>{room.delete(me.s);tell(room,'|leave|'+JSON.stringify(me.id));if(!room.size&&rooms.get(code)===room)rooms.delete(code)};if(c==1000||c==1001||c==1008)go();else me.timer=setTimeout(go,GRACE)})});
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue}ws.alive=false;ws.ping()}},20000).unref();
if(process.env.SHOW_TRAFFIC)setInterval(()=>console.log('sent',out,'rooms',rooms.size,'people',wss.clients.size),5000).unref();
web.listen(PORT,'0.0.0.0',()=>console.log('Far Out is on port '+PORT));process.on('SIGTERM',()=>{for(const ws of wss.clients)ws.close(1012);web.close();setTimeout(()=>process.exit(0),1500)});
