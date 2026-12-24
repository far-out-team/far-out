// A room from start to finish: node test/room.mjs.
import{open,join,run,errs,sleep,H,click,lab,lw}from'./lib.mjs';run(async()=>{
const a=await open();console.log('START',(await a.ev("start.innerText")).replace(/\n+/g,' | ').slice(0,420));await a.shot('test/s-start.png');await join(a,'old:pri');const link=await a.ev("rlink.value");console.log('link',link);await a.shot('test/s-room.png');
const c=await open(link.slice(H.length),{w:390,h:800,mobile:true});console.log('FRIEND',(await c.ev("start.innerText")).replace(/\n+/g,' | ').slice(0,300));await c.shot('test/s-friend.png');const T=Date.now();await join(c,'Sam');
await Promise.all([a.wait("[...Net.peers.values()].some(p=>p.n=='Sam')",30000),c.wait("[...Net.peers.values()].some(p=>p.n=='pri')",30000)]);console.log('see each other after',Date.now()-T,'ms');
const t=Date.now();await a.ev("msg.value='hello';chat.requestSubmit()");await c.wait("log.innerText.includes('hello')",9000);console.log('chat',Date.now()-t,'ms');
await c.ev("window.__n=0;Player.shelves('animals',L=>{__n=L.find(s=>s.name=='pri')?.data.list.length||0});1");await c.wait("__n==8",9000);console.log('Sam can see pri’s 8 animals');
await c.ev("document.querySelector('[data-sheet=people]').click()");await sleep(300);await c.ev("document.querySelector('[data-tab=scores]').click()");await sleep(500);console.log('SCORES',(await c.ev("sheet.innerText")).replace(/\s+/g,' '));
const who=await a.ev("({look:__hub.S.look,shards:__hub.S.shards.length,name:Player.me.name})");console.log('pri',JSON.stringify(who));
await a.ev("__hub.goIn(LABS.find(l=>l.id=='animals'))");await a.wait("lab.classList.contains('ready')",40000);await a.ev("1");await lab(a,"document.querySelector('[data-v=zoo],[data-view=zoo]')?.click()");await sleep(2500);await lab(a,"[...document.querySelectorAll('[data-i]')].find(b=>/nrag/.test(b.closest('div,li,article')?.innerText||b.textContent))?.click()");await sleep(900);await a.shot('test/s-nrag.png');await lab(a,"document.getElementById('dlg').close()");console.log('gallery',(await lab(a,"document.body.innerText")).replace(/\s+/g,' ').slice(0,700));await a.shot('test/s-zoo.png');
console.log(errs(a),errs(c))});
