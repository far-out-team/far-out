// World: land in every habitat, from space and from the ground, and walk there: node test/world.mjs [phone]
import{open,join,run,errs,sleep,lab,lw}from'./lib.mjs';const ph=process.argv.includes('phone'),B=['arctic','wetland','city','savanna','desert','rainforest','ocean','deep'];
run(async()=>{const a=await open('',ph?{w:390,h:800,mobile:true}:{});await join(a,'Tester',1);let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n)},at=async()=>JSON.parse(await lab(a,'JSON.stringify(__wild())')),c=s=>lab(a,`document.querySelector(${JSON.stringify(s)}).click()`);
await a.ev("__hub.goIn(LABS.find(l=>l.id=='animals'))");await a.wait("lab?.classList.contains('ready')",45000);
const press=(k,on)=>lab(a,ph?`document.querySelector('#pad [data-k=${k}]').dispatchEvent(new PointerEvent('${on?'pointerdown':'pointerup'}',{bubbles:true}))`:`document.body.dispatchEvent(new KeyboardEvent('key${on?'down':'up'}',{key:'${k}',bubbles:true}))`);
await c('[data-v=world]');await sleep(500);
for(const[i,b]of B.entries()){if(i%2==0&&!(await at()).space){await c('#spacebtn');await lw(a,'__wild().space',8000);await sleep(1800)}const from=(await at()).space?'space':'ground';await c(`#jump [data-j=${b}]`);await lw(a,`__wild().here=='${b}'&&!__wild().space&&!__wild().landing`,15000);await lw(a,'__wild().left==0&&__wild().herds>2',15000).catch(()=>{});await sleep(1300);const s=await at(),tags=await lab(a,"[...document.querySelectorAll('#tags button')].filter(b=>b.style.display!='none').length");await a.shot(`test/b-${b}${ph?'-p':''}.png`);
let far=0;for(const k of['w','s','a','d']){const p=await at();await press(k,1);await sleep(550);await press(k,0);await sleep(500);const q=await at();if(Math.hypot(q.x-p.x,q.z-p.z)>2)far++}
ok(`${b} from ${from}: ${Math.round(Math.abs(s.x-s.mid))} m from its middle, ${s.herds} kinds, ${tags} names in sight, walks ${far} of 4 ways (Lab is on ${s.lab})`,Math.abs(s.x-s.mid)<62&&s.herds>2&&tags>0&&far>=3)}
await c('[data-v=lab]');await sleep(1500);const s=await at();ok('Lab still shows its own habitat',Math.abs(s.x-(B.indexOf(s.lab)*240))<2);await a.shot('test/b-lab'+(ph?'-p':'')+'.png');
for(const v of['cage','fight']){await c(`[data-v=${v}]`);await sleep(1500);await a.shot(`test/b-${v}${ph?'-p':''}.png`)}
console.log('errors',errs(a),bad?'FAILED '+bad:'all good')},140000)
