// Changing an animal you already made: node test/edit.mjs [phone]
import{quiet,ok,sleep}from'./quiet.mjs';const ph=process.argv.includes('phone'),p=await quiet(ph?{w:390,h:800,mobile:true}:{});try{
const mem=()=>p.ev("JSON.parse(localStorage.getItem('unnatural-selection-1'))"),shown=s=>p.ev(`!!document.querySelector(${JSON.stringify(s)})?.getClientRects().length`),type=t=>p.ev(`(()=>{ename.value=${JSON.stringify(t)};ename.dispatchEvent(new Event('input',{bubbles:true}))})()`),shot=async f=>{await p.ev("__draw=true;__step(3);1");await p.shot('test/'+f+(ph?'-p':'')+'.png');await p.ev("__draw=false;1")};
// one animal that survives, one from an older version that doesn't, and a half-finished build on the bench
await p.ev(`(()=>{const w=REAL.map(c=>({c,a:clean({name:c.name,home:c.home,a:c.a}).a})).find(x=>assess(x.a,x.c.home,true).ok&&x.a.skin=='fur'),b={...blank(),musc:'strong',color:3};window.__id=1;localStorage.setItem('unnatural-selection-1',JSON.stringify({view:'lab',tab:'bone',g:{biome:'savanna',a:b,base:blank(),gen:2,test:false,bonus:0,phase:'play',last:null},wins:{'good|1':3},mine:[{id:'good',name:'Old friend',home:w.c.home,a:w.a,at:1000},{id:'weak',name:'Weakling',home:'savanna',a:{...blank(),skin:'moist',limbs:'legs'},at:900}]}))})()`);await p.again();
ok('the lab offers it',await shown('#epick')&&!await shown('#erow'));await p.click('#epick');ok('gallery shows my animals with Edit',await p.ev("zlist.querySelectorAll('[data-ed]').length")==2);
await p.click('[data-ed=good]');await p.ev('__step(5)');await sleep(100);let m=await mem();ok('the bench build is set aside',m.g.edit.id=='good'&&m.bench.a.musc=='strong'&&m.bench.gen==2);
ok('save is off until something changes',await p.ev('esave.disabled')&&await shown('#erow')&&!await shown('#release'));
// break it
await p.click('#tabs [data-t=skin]');const bad=await p.ev(`(()=>{const g=JSON.parse(localStorage.getItem('unnatural-selection-1')).g;for(const o of Object.keys(SLOTS.skin[1]))if(!assess({...g.a,skin:o},g.biome,true).ok)return o})()`);await p.click(`#opts [data-o=${bad}]`);ok('a change it can’t survive is explained and can’t be saved ('+bad+')',await p.ev("esave.disabled&&/survive like this/.test(report.innerText)&&report.querySelectorAll('.probs li').length>0"));await shot('e-bad');
await p.click('#undo');ok('Undo all goes back',await p.ev("esave.disabled&&!/survive like this/.test(report.innerText)"));
// looks, name, a trait, then save
await p.click('#tabs [data-t=color]');await p.click('#opts [data-c="5"]');await p.click('#opts [data-pt=stripes]');await type('New <b>friend');ok('name and colour can be saved',!await p.ev('esave.disabled'));await p.click('#tabs [data-t=eyes]');ok('typing survives other changes',await p.ev("ename.value=='New <b>friend'"));await p.ev('__step(20)');await sleep(150);await shot('e-edit');
await p.again();await p.ev("document.querySelector('[data-v=lab]').click()");ok('an unfinished edit survives a reload',await p.ev("ename.value=='New <b>friend'&&!esave.disabled"));
await p.click('#esave');await sleep(200);m=await mem();const g=m.mine.find(x=>x.id=='good');ok('saved in place: same animal, new look, nothing doubled',m.mine.length==2&&g.name=='New <b>friend'&&g.a.color==5&&g.a.pat=='stripes'&&g.at>1000&&m.wins['good|1']==3);
ok('my build is back on the bench',!m.g.edit&&!m.bench&&m.g.a.musc=='strong'&&m.g.gen==2);ok('the name is shown safely',await p.ev("!dlg.querySelector('h2 b')&&/New <b>friend is updated/.test(dlg.innerText)"));
await p.click('#dlg [data-bat=good]');await p.ev('__step(5)');ok('and it can fight straight away',await p.ev("b1.value=='good'&&__fight().bt.F[0].d.a.pat=='stripes'"));
// from the battle page, as a copy
await p.click('#bcard [data-ed=good]');await p.click('#ecopy');m=await mem();ok('save as a new animal keeps the old one',m.mine.length==3&&m.mine[0].name=='New <b>friend 2'&&m.mine.some(x=>x.id=='good'));await p.click('#dlg [data-act=close]');
// an animal that never passed only has to be no worse
await p.press({ed:'weak'});await p.click('#tabs [data-t=color]');await p.click('#opts [data-c="2"]');ok('an old weak animal can still change its looks',!await p.ev('esave.disabled'));
await p.press({ed:'good'});ok('switching with unsaved changes asks first',await p.ev("/haven’t saved/.test(dlg.innerText)"));await p.click('#dlg [data-drop]');ok('then switches',(await mem()).g.edit.id=='good'&&(await mem()).bench.a.musc=='strong');
const home=await p.ev("[...biomes.children].find(b=>b.getAttribute('aria-pressed')=='false').dataset.b");await p.click(`[data-b=${home}]`);m=await mem();ok('trying another habitat keeps the animal',m.g.biome==home&&m.g.edit.id=='good'&&m.g.a.pat=='stripes');
await p.click('#edrop');m=await mem();ok('Cancel changes nothing',!m.g.edit&&m.g.a.musc=='strong'&&m.mine.find(x=>x.id=='good').home!=home);
await p.press({ed:'weak'});await p.press({del:'weak',sure:1});m=await mem();ok('removing the animal being edited brings the bench back',!m.g.edit&&m.g.a.musc=='strong'&&!m.mine.some(x=>x.id=='weak'));
await p.press({ed:'wild-Lion'});ok('real species can’t be edited',!(await mem()).g.edit);
console.log(p.errs.filter(e=>!/X3595|WebGL|GPU/.test(e)))}catch(e){ok(e.message,false);console.log(p.errs.slice(0,4))}await p.b.close();process.exit();
