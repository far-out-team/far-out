/* The disaster album: twenty ways to go wrong, with their own ranks. No pictures and no network, so it can be tested on its own.
   Each one: name, how to get there, what Chef Blink says, a picture (what to draw), and a test.
   e: {on: 'cook'|'serve', act, was: what went in, items: what came out, odd, burnt} */
const FLOPS=(()=>{
 const burn=k=>[{k,t:[],made:{n:'Charcoal',col:'#241a18',shape:'lump',tags:'',form:'solid',parts:[],burn:1}}],raw=i=>!i.t.length&&!i.made&&!!ING[i.k]&&!DISH[i.k],only=(e,...k)=>e.items.length&&e.items.every(i=>k.includes(i.k)&&!i.made),name=e=>e.items.length==1?e.items[0].made?.n:'',in_=(L,re)=>L.some(i=>re.test(i.k)||i.made?.parts?.some(p=>re.test(p))),SEAS_=['salt','sugar','spice','butter','garlic','ginger','chilli','lemon'];
 const L=[
 ['charcoal','Charcoal','Leave something on the heat far too long.','You can draw with it.',burn('potato'),e=>e.burnt],
 ['water','Burnt water','Burn a pan with nothing in it but water.','I checked twice. It was water.',[{k:'water',t:[]}],e=>e.burnt&&e.was.every(i=>i.k=='water')],
 ['hotice','Hot ice cream','Burn something from the freezer.','It had one job, and that was being cold.',[{k:'ice-cream',t:[]}],e=>e.burnt&&(in_(e.was,/ice-cream|^ice$/)||e.was.some(i=>i.t.includes('freeze')))],
 ['salad','Burnt salad','Burn a salad. Nobody has ever needed to cook a salad.','Even the lettuce is confused.',[{k:'salad',t:[]}],e=>e.burnt&&in_(e.was,/^(salad|cabbage|cucumber|lettuce)$|salad/)],
 ['soclose','So close','Take a finished dish and burn it.','It was perfect. Then you had another idea.',burn('bread'),e=>e.burnt&&e.was.length==1&&!ING[e.was[0].k]&&!e.was[0].made&&!!DISH[e.was[0].k]],
 ['boom','A small explosion','Put water in the deep fryer. Never do this at home: hot oil and water really do explode.','Everyone is fine. The ceiling is not.',[{k:'water',t:[],made:{n:'A small explosion',col:'#ffb04a',shape:'liquid',tags:'lw',form:'liquid',parts:['water']}}],e=>name(e)=='A small explosion'],
 ['crime','Culinary crime','Cook meat together with fruit, sugar or chocolate.','I have called somebody. They are on their way.',[{k:'chicken',t:['fry']},{k:'mango',t:[]}],e=>e.odd],
 ['fishshake','Fish shake','Put fish and milk in the blender.','It winked at me.',[{k:'fish',t:[]},{k:'milk',t:[]}],e=>e.act=='blend'&&in_(e.was,/^fish$/)&&in_(e.was,/^milk$/)],
 ['breath','Dragon breath','Mix garlic into something with chocolate, coffee or ice cream.','Please face the other way.',[{k:'garlic',t:[]},{k:'chocolate',t:[]}],e=>e.on=='cook'&&e.was.some(i=>i.k=='garlic'||i.s?.includes('garlic'))&&in_(e.was,/chocolate|coffee|ice-cream/)],
 ['oldmeat','Science experiment','Leave meat or fish out overnight. Bacteria double about every 20 minutes in a warm room.','It moved. I saw it move.',[{k:'chicken',t:['rest']}],e=>e.act=='rest'&&in_(e.was,/^(chicken|fish)$/)],
 ['curdled','Curdled milk','Blend milk and lemon. The acid makes the milk protein clump together.','It has lumps, and the lumps have opinions.',[{k:'milk',t:[]},{k:'lemon',t:[]}],e=>name(e)=='Curdled milk'],
 ['fossil','Archaeology','Leave the same thing overnight three times.','This belongs in a museum.',[{k:'bread',t:['rest','rest']}],e=>e.act=='rest'&&e.items.some(i=>i.t.filter(x=>x=='rest').length>2)],
 ['kitchensink','Everything at once','Fill the bowl with eight different things and cook the lot.','You did not choose. I respect it.',[{k:'potato',t:[]},{k:'tomato',t:[]},{k:'egg',t:[]}],e=>e.on=='cook'&&e.act!='cut'&&e.act!='mash'&&e.was.length==8],
 ['raw','Still looking at me','Serve raw chicken or fish. Real ones need 74 °C in the middle.','It is still looking at me.',[{k:'fish',t:[]}],e=>e.on=='serve'&&e.items.some(i=>ING[i.k]&&!i.made&&/m/.test(info(i).tags)&&!i.t.some(x=>['boil','steam','fry','deep','bake','grill'].includes(x)))],
 ['smoke','Served anyway','Burn it to charcoal, then ring the bell.','That is not food. That is evidence.',burn('bread'),e=>e.on=='serve'&&e.items.length==1&&!!e.items[0].made?.burn],
 ['groceries','Groceries','Serve one thing, exactly as it came from the shop.','You gave me groceries.',[{k:'potato',t:[]}],e=>e.on=='serve'&&e.items.length==1&&raw(e.items[0])&&e.items[0].k!='water'&&!SEAS_.includes(e.items[0].k)],
 ['pile','A pile','Serve four or more things that nobody has touched.','You have given me a pile of ingredients.',[{k:'tomato',t:[]},{k:'potato',t:[]},{k:'rice',t:[]}],e=>e.on=='serve'&&e.items.length>3&&e.items.every(raw)],
 ['glass','A glass of water','Serve water. Just water.','Refreshing. I will have the bill, please.',[{k:'water',t:[]}],e=>e.on=='serve'&&only(e,'water')],
 ['salt','Seasoning for one','Serve nothing but seasoning.','My tongue has left the building.',[{k:'salt',t:[]}],e=>e.on=='serve'&&only(e,...SEAS_)],
 ['brick','Tooth breaker','Serve something straight from the freezer that should never have been in it.','I bit it. It won.',[{k:'potato',t:['freeze']}],e=>e.on=='serve'&&e.items.length==1&&!e.items[0].made&&e.items[0].t.slice(-1)[0]=='freeze']];
 const RANK=[[0,'Careful cook'],[3,'Butterfingers'],[6,'Kitchen hazard'],[10,'Smoke alarm’s best friend'],[15,'Natural disaster'],[20,'Recipe for Disaster']];
 return{L:L.map(([id,n,how,say,pic])=>({id,n,how,say,pic})),RANK,rank:n=>RANK.filter(r=>n>=r[0]).pop()[1],next:n=>RANK.find(r=>r[0]>n),has:id=>L.some(f=>f[0]==id),
  spot:e=>L.filter(f=>{try{return f[5]({was:[],items:[],...e})}catch{return false}}).map(f=>f[0])}})();
if(typeof module!='undefined')module.exports=FLOPS;
