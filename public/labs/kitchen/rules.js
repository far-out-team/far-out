/* Cook-off rules: the rounds, the judge and the computer chefs. No pictures and no network, so it can be tested on its own.
   A cook is a string of two-letter moves. Every browser replays the moves of every chef and works out the same score,
   so nobody can simply claim a dish or a mark. */
if(typeof require!='undefined'&&typeof ING=='undefined')Object.assign(globalThis,require('./food.js'));
const COOKOFF=(()=>{
 const IK=Object.keys(ING),AK=Object.keys(ACT),CH='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',MAX=200;
 const tok={add:k=>'i'+CH[IK.indexOf(k)],act:a=>'a'+CH[AK.indexOf(a)],undo:'U.',clear:'C.',keep:'K.',back:i=>'B'+i,/* the step just done went on too long: it is charcoal now */burn:'X.'};
 // ---- replaying a cook
 const fresh=()=>({b:newBowl(),used:[],acts:[],hist:[]});
 function replay(ops,allowed,max=MAX){let c=fresh(),shelf=[];const snap=()=>c.hist.push({items:c.b.items.map(copy),used:[...c.used],acts:[...c.acts]});
  if(typeof ops!='string')ops='';for(let i=0;i+1<ops.length&&i<max*2;i+=2){const o=ops[i],v=ops[i+1],n=CH.indexOf(v);
   if(o=='i'){const k=IK[n];if(!k||allowed&&!allowed.includes(k))continue;if(addIng(c.b,k)){if(!c.used.includes(k))c.used.push(k);snap()}}
   else if(o=='a'){const a=AK[n];if(!a)continue;const r=doAct(c.b,a);if(r&&!r.no){c.acts.push(a);c.odd=!!r.odd;c.note=r.dish?.note;snap()}}
   else if(o=='X'){const h=c.hist[c.hist.length-2];if(c.hist.length&&c.acts.length){const w=(h||c.hist[c.hist.length-1]).items;c.hist.pop();c.b.items=burnt({items:[],log:[]},c.acts[c.acts.length-1],w).items;c.odd=false;snap()}}
   else if(o=='U'){c.hist.pop();const h=c.hist[c.hist.length-1];c.b.items=h?h.items.map(copy):[];c.used=h?[...h.used]:[];c.acts=h?[...h.acts]:[]}
   else if(o=='C')c=fresh();
   else if(o=='K'){if(c.b.items.length&&shelf.length<4){shelf.push(c);c=fresh()}}
   else if(o=='B'){const s=shelf[+v];if(s&&c.b.items.length<8){shelf.splice(+v,1);c.b.items.push(...s.b.items);c.used=[...new Set([...c.used,...s.used])];c.acts=[...c.acts,...s.acts];snap()}}}
  return{items:c.b.items,name:nameOf(c.b),used:c.used,acts:c.acts,odd:c.odd,note:c.note}}
 // ---- the shortest way to cook a dish from raw ingredients, as moves
 const cache=new Map;
 function plan(id,allowed,seen=[]){const key=id+'|'+(allowed?allowed.join():'*');if(!seen.length&&cache.has(key))return cache.get(key);let best=null;
  for(const d of DISHES){if(d.id!=id)continue;const parts=[],raw=[],have=[];let ok=true;for(const q of d.need){if(q.opt)continue;let p=null;
    for(const k of q.any){let x=null;if(have.includes(k))continue;if(ING[k]&&(!allowed||allowed.includes(k)))x={ops:tok.add(k),raw:1,k};else if(DISH[k]&&!ING[k]&&!seen.includes(k)&&seen.length<6){const o=plan(k,allowed,[...seen,id]);if(o)x={ops:o}}if(!x)continue;
     for(const o of q.done){const a=o[0];if(a=='boil'){if(allowed&&!allowed.includes('water')){x=null;break}x.ops+=tok.add('water')}x.ops+=tok.act(a);x.raw=0}
     if(x&&d.act[0]=='mix'&&x.raw&&whole({k,t:[]})){x.ops+=tok.act('cut');x.raw=0}
     if(x&&(!p||x.ops.length<p.ops.length)){p=x;p.id=k}}
    if(!p){ok=false;break}have.push(p.id);(p.raw?raw:parts).push(p.ops)}
   if(!ok)continue;const act=d.act[0];if(needsWet(d)){if(allowed&&!allowed.includes('water'))continue;raw.push(tok.add('water'))}
   parts.sort((a,b)=>b.length-a.length);let ops=parts.length>1?parts.map(p=>p+tok.keep).join('')+parts.map(()=>tok.back(0)).join(''):parts.join('');ops+=raw.join('')+tok.act(act);
   if(replay(ops,allowed).items[0]?.k!=id)continue;if(!best||ops.length<best.length)best=ops}
  if(!seen.length)cache.set(key,best);return best}
 const effort=ops=>ops?(ops.match(/a./g)||[]).length+(ops.match(/K\./g)||[]).length*.5+(ops.match(/i./g)||[]).length*.35:0;
 // the same moves in words, for the pressure test card
 function words(ops){const out=[];let c=newBowl(),adds=[],shelf=[],had=false;const flush=()=>{const a=listOf(adds);adds=[];return a};for(let i=0;i<ops.length;i+=2){const o=ops[i],n=CH.indexOf(ops[i+1]);if(o=='i'){addIng(c,IK[n]);adds.push(low(ING[IK[n]][0]))}else if(o=='a'){const a=AK[n],r=doAct(c,a);const v=low(ACT[a][0]).replace(/ or .*/,'').replace('put together','assemble');out.push(`${adds.length?had?`add ${flush()}, then ${v}`:`${v} ${flush()}`:`${v} it`}${r?.dish?` for ${low(r.dish.n)}`:''}`);had=true}else if(o=='K'){shelf.push(c);out.push('set it aside');c=newBowl();had=false}else if(o=='B'){const s=shelf.splice(+ops[i+1],1)[0];adds.push('the '+low(nameOf(s)));c.items.push(...s.items)}}return out.map(cap)}
 // ---- rounds. The seed comes from the host, so every kitchen gets the same box
 const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=(R,l)=>l[R()*l.length|0];
 const BASICS=['water','salt','sugar','spice','butter','flour'],finished=id=>!/^raw-|stuffed-roti|batter|^dough$|beaten|^ice$|sour-milk|^butter$|^curd$|^boiled-|^cooked-rice$|^caramel$/.test(id);
 const POOL=Object.keys(DISH).filter(finished),facts={};for(const id of POOL){const p=plan(id),r=p&&replay(p);if(p)facts[id]={ops:p,e:effort(p),used:r.used,acts:r.acts}}
 const HERO=['potato','paneer','chicken','egg','rice','milk','tomato','mango','chocolate','curd','lentils','cheese'],TOOL={deep:'deep fryer',bake:'oven',grill:'grill',fry:'frying pan',boil:'boiling pot',freeze:'freezer',blend:'blender'};
 function round(seed,n){const R=rng(seed+n*7919);
  if(n==0){const ids=Object.keys(facts).filter(k=>facts[k].e>=3&&facts[k].e<=9&&facts[k].used.filter(x=>!BASICS.includes(x)).length>1),box=[];for(let g=0;g<60&&box.length<7;g++)for(const k of facts[pick(R,ids)].used)if(!BASICS.includes(k)&&!box.includes(k)&&box.length<8)box.push(k);
   return{n,title:'Mystery box',secs:100,box,allowed:[...box,...BASICS],line:'Cook anything you like. Use at least three things from the box.'}}
  if(n==1){const ids=Object.keys(facts).filter(k=>{const a=(facts[k].ops.match(/a./g)||[]).length;return a>=3&&a<=5&&facts[k].ops.length<=30}),k=pick(R,ids);return{n,title:'Pressure test',secs:90,dish:k,allowed:null,line:`Everyone cooks the same dish: ${low(DISH[k].n)}.`,steps:words(facts[k].ops)}}
  let hero,tool;for(let g=0;g<200;g++){hero=pick(R,HERO);tool=pick(R,Object.keys(TOOL));if(Object.values(facts).filter(f=>f.used.includes(hero)&&f.acts.includes(tool)&&f.e>=3).length>=3)break}
  return{n,title:'The final plate',secs:120,hero,tool,allowed:null,line:`Make ${low(ING[hero][0])} the star, and use the ${TOOL[tool]}.`}}
 // ---- the judge. Three marks out of ten, and up to five for speed
 const judge=(ops,rd,left=0)=>marks(replay(ops,rd.allowed),rd,left);
 // cooking for yourself: the brief is whatever is on the order rail, and the clock is a gentle one. secs: how long it took
 const free=(ops,asked,secs)=>{const r=replay(ops,null,1e5),n=Math.max(3,(r.acts.length+r.used.length)),par=15+n*4;return marks(r,{free:1,asked,secs:par*2},Math.max(0,Math.min(par*2,par*3-secs)))},stars=j=>j.taste<1?j.taste>0?1:0:Math.max(1,j.total>=27?5:j.total>=23?4:j.total>=16?3:j.total>=8?2:1);
 function marks(r,rd,left){const it=r.items,top=it.length==1?it[0]:null,d=top&&!top.made&&!ING[top.k]?DISH[top.k]:null,M=it.length?mixture(it):null;
  if(!it.length)return{...r,taste:0,skill:0,brief:0,speed:0,total:0,say:'An empty plate. Bold, but no.',tip:'Nothing on the plate means no marks.'};
  const rawMeat=it.some(i=>ING[i.k]&&!i.made&&/m/.test(info(i).tags)&&!i.t.some(x=>['boil','steam','fry','deep','bake','grill'].includes(x)))||top?.made&&!top.made.cooked&&M.meat.length;let taste,say;
  if(top?.made?.burn){taste=0;say='That is not food. That is evidence.'}else if(rawMeat){taste=0;say='It is raw. I am not allowed to eat this.'}
  else if(d&&finished(d.id)){taste=8;say='A proper dish. I would order this.'}else if(d){taste=3;say='It is halfway to being something.'}
  else if(r.odd){taste=2;say='My third eye is watering.'}
  else if(top?.made){taste=top.made.cooked||top.made.form=='liquid'||top.made.shape=='scoops'?6.5:4;say=taste>6?'You made this up, and it works.':'Interesting. It wanted more cooking.'}
  else if(top){taste=top.t.length?3.5:1;say=top.t.length?'Simple. Honest. A little lonely.':'You gave me groceries.'}else{taste=1.5;say='This is a pile of ingredients.'}
  const sweet=M&&(M.fruit.length||r.used.includes('sugar')||r.used.includes('chocolate')),seasoned=sweet?r.used.includes('sugar')||M.fruit.length:r.used.some(k=>['spice','salt','chilli','garlic','ginger','lemon'].includes(k));if(taste>=6&&seasoned){taste=Math.min(10,taste+2);if(d)say='Beautifully seasoned. More, please.'}else if(d&&taste==8)say='Good dish. It wanted a pinch of something.';
  // skill counts the work the dish really needs, so extra stirring earns nothing
  const f=d&&facts[d.id],e=f?f.e+(top.t.length?-.5:0):Math.min(5,new Set(r.acts).size+r.used.length*.3),skill=taste<1?0:Math.min(10,Math.round((1.5+e*1.15)*2)/2);
  let brief=0;if(rd.free)brief=d&&rd.asked?.includes(d.id)?10:d&&finished(d.id)||top?.made?.cooked?5:2;else if(rd.n==0){const n=r.used.filter(k=>rd.box.includes(k)).length;brief=[0,4,7,10][Math.min(3,n)]}else if(rd.n==1){brief=d?.id==rd.dish?10:r.used.filter(k=>facts[rd.dish].used.includes(k)).length>1?3:0;if(d?.id==rd.dish)say='Exactly what I asked for.';else if(taste)say='Nice, but it is not what I asked for.'}else{brief=(r.used.includes(rd.hero)?5:0)+(r.acts.includes(rd.tool)?5:0);if(brief<10&&taste>=3)say=r.used.includes(rd.hero)?`Where is the ${TOOL[rd.tool]}?`:`Where is the ${low(ING[rd.hero][0])}?`}
  if(taste<1)brief=0;const speed=taste>=5&&brief>=5?Math.round(Math.max(0,Math.min(1,left/rd.secs))*10)/2:0;
  // one line about the mark that lost the most, so a score is never a mystery
  const lose=[['taste',10-taste],['skill',10-skill],['brief',(10-brief)*(rd.free?.6:1.1)],['speed',(5-speed)*1.2]].sort((a,b)=>b[1]-a[1])[0],S3=d&&!seasoned,tip=taste<1?top?.made?.burn?'Burnt food gets nothing. Stop it sooner next time.':rawMeat?'Raw meat gets nothing at all. Cook it first.':'Do something to it first. Cooking is what earns the marks.':lose[1]<1?'Full marks nearly everywhere. There is little left to teach you.':lose[0]=='taste'?S3?`A pinch of ${sweet?'sugar':'salt or spice'} is worth 2 more for taste.`:d&&finished(d.id)||top?.made?.cooked?'Dishes from the recipe book taste better than inventions.':'Finish a real dish and taste goes up to 8.':lose[0]=='skill'?`Harder recipes earn more skill. ${f?`This one takes only ${Math.max(1,(f.ops.match(/a./g)||[]).length)} ${(f.ops.match(/a./g)||[]).length>1?'steps':'step'}.`:'Try one with more steps.'}`:lose[0]=='brief'?rd.free?'Cook one of the orders and the brief is worth 10.':rd.n==0?'Use three starred things from the box for a full brief.':rd.n==1?'Only the dish on the card gets the full brief.':'The brief gives 5 for the ingredient and 5 for the machine.':taste<5||brief<5?'Speed only counts when the dish is good and fits the brief.':'The sooner you serve it, the more speed you get.';
  return{...r,taste,skill,brief,speed,tip,total:Math.round((taste+skill+brief+speed)*2)/2,say}}
 // ---- computer chefs. They cook with the same moves and get no favours from the judge
 const BOTS=['Chef Crumble','Granny Zorp','Bubbles','Captain Sizzle','Sir Simmer','Mixy'],LEVELS=['Easy','Normal','Hard'];
 function bot(rd,level,rnd=Math.random){const L=Object.keys(facts).map(id=>({id,ops:rd.allowed?plan(id,rd.allowed):facts[id].ops})).filter(x=>x.ops).map(x=>({...x,j:judge(x.ops,rd,0)})).sort((a,b)=>b.j.total-a.j.total);
  let c;if(rd.n==1&&rnd()<[.6,.85,.97][level])c=L.find(x=>x.id==rd.dish);if(!c){const from=[.25,.07,0][level],to=[.7,.3,.06][level];c=L[Math.min(L.length-1,L.length*(from+(to-from)*rnd())|0)]||L[0]}
  if(!c)return{ops:tok.add('potato')+tok.add('water')+tok.act('boil'),at:20};let ops=c.ops;if(level>0||rnd()<.4){const sw=c.j.used.some(k=>isFruit(k)||['sugar','chocolate'].includes(k)),last=ops.slice(-2),t=ops.slice(0,-2)+tok.add(sw?'sugar':'salt')+last;if(judge(t,rd,0).total>c.j.total)ops=t}
  const n=ops.length/2,at=Math.min(rd.secs*.96,6+n*[5.6,4,2.8][level]*(.85+rnd()*.35));return{ops,at}}
 return{tok,replay,plan,round,judge,free,stars,BASICS,bot,words,facts,BOTS,LEVELS,TOOL,ROUNDS:3,MAX,clean:s=>typeof s=='string'&&/^([iaBUCKX][0-9a-zA-Z.])*$/.test(s)?s.slice(0,MAX*2):''}})();
if(typeof module!='undefined')module.exports=COOKOFF;
