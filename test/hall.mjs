// The museum hall: node test/hall.mjs [phone]. Walks in, meets the lion, changes it, goes back, checks saves. Pictures in test/h-*.png
import{open,join,run,errs,sleep,lab,lw}from'./lib.mjs';const ph=process.argv.includes('phone'),pre='test/h-'+(ph?'p-':'');
run(async()=>{const a=await open('',ph?{w:390,h:800,mobile:true}:{});await join(a,'Tester',1);await a.ev("__hub.goIn(LABS.find(l=>l.id=='animals'))");await a.wait("lab.classList.contains('ready')",45000);
await sleep(2500);await a.shot(pre+'in.png');await sleep(6000);await a.shot(pre+'in2.png');
console.log(await lab(a,"JSON.stringify({view:document.querySelector('[aria-current]')?.textContent,tour:document.getElementById('tour').innerText,q:document.getElementById('gfxb').textContent})"));
await lab(a,"document.querySelector('[data-go=step]').click()");await lw(a,"!document.getElementById('near').hidden",12000);await sleep(1200);await a.shot(pre+'lion.png');
await lab(a,"document.querySelector('#near .go').click()");await sleep(2500);await a.shot(pre+'change0.png');
await lab(a,"document.querySelector('[data-t=neck]').click();document.querySelector('[data-o=long]').click()");await sleep(2500);await a.shot(pre+'change1.png');console.log(await lab(a,"document.getElementById('report').innerText"));
await lab(a,"document.querySelector('[data-v=hall]').click()");await sleep(800);await a.shot(pre+'back.png');console.log(await lab(a,"document.getElementById('tour').innerText"));
await lab(a,"document.querySelector('[data-go=step]').click()");await sleep(1500);await a.shot(pre+'build.png');console.log(await lab(a,"document.getElementById('report').innerText"));
console.log('errors',errs(a))})
