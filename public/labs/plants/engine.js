/* The rules of Root of All Evil: what a plant is made of, where it can live, and what it can do in a turf war.
   A plant is {id, name, home, p: parts, ads: [adaptation ids], gen: generations survived}.
   Nothing here draws anything, so test/plants.mjs can check all of it without a picture.
   New parts, adaptations and specials go at the END of their list: plants are saved and sent by these names. */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},TAU=Math.PI*2;
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},hash=t=>{let h=2166136261;for(const c of String(t)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};

// The six things that kill a plant. Every bar has to pass 50.
const BARS={sun:['Light','It starved in the shade'],water:['Water','It dried out'],food:['Food','It ran out of food'],weather:['Weather','The weather broke it'],guard:['Defence','It was eaten'],young:['Seeds','It lived, but left no seedlings']};

/* Where a plant can live. sun: -2 dark to 2 blazing. dry: -2 soaked to 2 bone dry. poor: how little food is in the soil. temp: -2 to 2.
   eat: how many hungry animals. crowd: tall neighbours. visit: who carries pollen here. carry: what moves seeds here. */
const HOMES={
 jungle:{name:'Jungle floor',line:'Warm, wet and very dark. Everybody is taller than you.',sun:-2,dry:-2,poor:1,temp:1,eat:1.4,crowd:2,wind:0,salt:0,flood:0,fire:0,deep:0,visit:{bee:14,bird:20,moth:18,fly:22,mirror:16,wind:-14},carry:{fruit:22,puff:-4,wing:2,hook:6,pop:8,float:0,fire:-20}},
 desert:{name:'Desert',line:'Blazing sun, freezing nights, and rain once a year.',sun:2,dry:2,poor:1,temp:2,eat:1,crowd:0,wind:1,salt:0,flood:0,fire:0,deep:0,visit:{bee:14,bird:18,moth:22,fly:4,mirror:2,wind:8},carry:{fruit:18,puff:14,wing:16,hook:12,pop:8,float:-16,fire:-20}},
 bog:{name:'Bog',line:'Plenty of sun and water. The soil has almost nothing to eat in it.',sun:1,dry:-2,poor:2.6,temp:0,eat:.3,crowd:0,wind:.5,salt:0,flood:1,fire:0,deep:0,visit:{bee:16,bird:-6,moth:10,fly:18,mirror:10,wind:14},carry:{fruit:10,puff:18,wing:4,hook:4,pop:10,float:18,fire:-20}},
 meadow:{name:'Meadow',line:'Soft soil and bees everywhere. Also cows.',sun:1,dry:0,poor:0,temp:0,eat:2.3,crowd:1,wind:.5,salt:0,flood:0,fire:0,deep:0,visit:{bee:22,bird:-6,moth:12,fly:10,mirror:18,wind:14},carry:{fruit:10,puff:20,wing:8,hook:20,pop:12,float:-14,fire:-20}},
 mountain:{name:'Mountain top',line:'Ice, wind and thin soil. Summer lasts eight weeks.',sun:2,dry:.7,poor:1,temp:-2,eat:.8,crowd:0,wind:2,salt:0,flood:0,fire:0,deep:0,visit:{bee:12,bird:0,moth:0,fly:18,mirror:2,wind:20},carry:{fruit:6,puff:22,wing:20,hook:8,pop:8,float:-10,fire:-16}},
 shore:{name:'Salty shore',line:'The tide comes in twice a day, and it is seawater.',sun:2,dry:.6,poor:.3,temp:1,eat:.8,crowd:0,wind:1.4,salt:1,flood:1,fire:0,deep:0,visit:{bee:14,bird:6,moth:10,fly:10,mirror:2,wind:18},carry:{fruit:4,puff:6,wing:4,hook:8,pop:4,float:26,fire:-20}},
 fire:{name:'Fire country',line:'Long dry grass, big grazers, and a fire every few years.',sun:1.5,dry:1.2,poor:.8,temp:1,eat:2,crowd:.5,wind:.6,salt:0,flood:0,fire:1,deep:0,visit:{bee:16,bird:20,moth:14,fly:6,mirror:4,wind:16},carry:{fruit:14,puff:12,wing:12,hook:14,pop:10,float:-16,fire:28}},
 pond:{name:'Pond',line:'No soil to stand on. The light is all on top.',sun:1,dry:-2,poor:.4,temp:0,eat:1.2,crowd:0,wind:.2,salt:0,flood:2,fire:0,deep:1,visit:{bee:18,bird:-4,moth:16,fly:14,mirror:2,wind:12},carry:{fruit:8,puff:10,wing:0,hook:8,pop:4,float:24,fire:-20}}};

/* The parts. Each option: name, one line about it, and what it does in a habitat h: [bar, amount, reason]. */
const PARTS={
 form:['Body',{
  herb:['Soft stem','Quick and cheap to grow',h=>[['food',8,'A soft stem is cheap to build'],['sun',h.crowd*3,'It stretches towards gaps in the leaves'],['weather',h.temp<-1?-18:h.wind>1?-12:0,'A soft stem freezes and snaps'],['weather',h.fire*-10,'Soft stems burn']]],
  tree:['Woody trunk','Slow, strong and tall',h=>[['sun',8+h.crowd*7,'A trunk lifts the leaves above the neighbours'],['food',-13,'Wood takes a lot of food to build'],['guard',9,'Leaves are out of reach'],['weather',h.wind>1.6?-8:5,h.wind>1.6?'The wind catches a tall trunk':'Wood stands up to storms'],['water',h.dry>0?-5*h.dry:0,'Water has a long way up'],['sun',h.deep*-22,'A trunk sinks in deep water'],['weather',h.deep*-24,'There is no ground to hold a trunk']]],
  vine:['Climbing vine','Uses other plants as a ladder',h=>[['sun',h.crowd?h.crowd*13:-14,h.crowd?'It climbs its neighbours up to the light':'There is nothing to climb here'],['food',5,'It lets others build the trunk'],['weather',h.wind>1?-10:0,'The wind tears it off'],['weather',h.temp<-1?-8:0,'Long stems freeze']]],
  cactus:['Fat water tank','A swollen stem that stores rain',h=>[['water',h.dry>0?17*h.dry:-14,h.dry>0?'The stem stores water for months':'A water tank rots where it is always wet'],['sun',h.sun>1?4:-14,h.sun>1?'The green stem catches the sun itself':'A thick stem catches little light'],['weather',h.temp<-1?-14:h.fire?9:3,h.temp<-1?'Stored water freezes and splits it':'The wet stem shrugs off heat'],['guard',-7,'Everybody thirsty wants a bite']]],
  rosette:['Flat rosette','Leaves in a circle on the ground',h=>[['sun',h.crowd*-11,'The neighbours shade a flat plant'],['weather',5+h.wind*6,'Wind blows right over it'],['guard',6,'Too low for big mouths'],['water',h.dry>0?5:0,'Its leaves funnel dew to the middle']]],
  grass:['Grass','Grows from the bottom, so biting it does nothing',h=>[['guard',7+h.eat*4,'Bitten grass simply grows again'],['weather',h.fire*20+3,h.fire?'The buds hide under the ground from fire':'It bends and does not break'],['sun',h.crowd>1?-14:4,h.crowd>1?'Grass cannot live in deep shade':'Thin blades share the light well'],['food',4,'Grass spends little']]],
  cushion:['Low cushion','A tight ball that keeps itself warm',h=>[['weather',h.temp<0?14*-h.temp:h.wind*5,h.temp<0?'Inside the cushion it is 10 degrees warmer':'The wind slides over it'],['sun',h.crowd*-10,'The neighbours shade a low plant'],['water',h.dry>0?6:0,'The cushion holds water like a sponge'],['weather',h.temp>1?-12:0,'It overheats'],['food',-3,'It grows a centimetre a year']]],
  pad:['Floating pads','Leaves that lie on the water',h=>[['sun',h.deep?20:h.flood?4:-16,h.deep?'Right on the surface, in full sun':'Pads need open water'],['water',h.deep?6:h.flood?0:-26,h.deep?'It drinks where it floats':'Out of the water it dries up'],['weather',h.deep?12:-16,h.deep?'It rides the waves':'It cannot stand up on land']]]}],
 roots:['Roots',{
  tap:['One deep root','Reaches water far below',h=>[['water',h.dry>0?14*h.dry:0,'The deep root finds hidden water'],['food',2,'It stores food for later'],['weather',5,'A deep anchor'],['water',h.flood*-13,'Deep mud has no air, so the root suffocates'],['weather',h.fire*6,'It grows back from below after a fire']]],
  net:['Wide and shallow','Drinks fast, right after rain',h=>[['food',9,'A wide net finds more food'],['water',h.dry>1?9:h.dry>0?3:4,'It drinks up every shower'],['weather',h.wind>1?-6:0,'Shallow roots hold badly in wind'],['weather',h.deep*-12,'It reaches for ground that is not there']]],
  bulb:['Bulb','Sleeps underground through bad times',h=>[['weather',h.temp<0?9:h.fire?15:4,'It sleeps underground until things get better'],['food',7,'The bulb is a full pantry'],['water',h.dry>0?6*h.dry:h.flood?-15:0,h.dry>0?'It sleeps through the drought':'Bulbs rot in the wet'],['guard',-4,'Something is always digging for bulbs']]],
  stilt:['Stilts','Holds the plant above the mud',h=>[['water',h.flood?16:-8,h.flood?'Roots in the air can breathe':'Stilts dry out here'],['weather',h.salt?15:h.flood*5,h.salt?'Stilts stand firm in the waves':'It stands above the flood'],['food',-5,'Stilts cost a lot to build'],['water',h.salt*10,'The stilts filter out the salt']]],
  air:['Roots in the air','Drinks from fog and rain',h=>[['water',h.dry<=-2&&!h.deep?12:-15,h.dry<=-2?'It drinks the damp air':'The air is far too dry'],['sun',h.crowd*7,'It can live high up on somebody else'],['food',-4,'There is little to eat in the air']]],
  dangle:['Dangling roots','Hang free in the water',h=>[['water',h.deep?15:-24,h.deep?'They drink straight from the pond':'Dangling roots need deep water'],['food',h.deep?13:-10,h.deep?'They comb food out of the water':'They touch nothing']]]}],
 leaf:['Leaves',{
  broad:['Big and broad','Catches the most light, and sweats the most',h=>[['sun',h.sun<0?17:9,'Big leaves catch every ray'],['water',h.dry>0?-13*h.dry:-1,'Big leaves sweat out water'],['weather',h.wind*-6,'The wind rips them'],['weather',h.temp<-1?-6:0,'Broad leaves freeze']]],
  feather:['Split like a feather','Many small pieces that can fold shut',h=>[['sun',7,'Many small leaves share the light'],['water',h.dry>0?-3:0,'They fold shut when it gets dry'],['weather',h.wind*2+2,'The wind goes through']]],
  needle:['Needles','Tough, waxy and thin',h=>[['water',h.dry>0?8*h.dry:0,'Needles hardly lose water'],['weather',h.temp<0?11:h.wind*4,'Snow and wind slide off'],['sun',h.sun<0?-12:-3,'Needles catch less light'],['guard',4,'Not a nice mouthful']]],
  fleshy:['Fat and juicy','Every leaf is a little water bottle',h=>[['water',h.dry>0?11*h.dry:h.salt?8:-6,h.dry>0?'Water stored in every leaf':'Fat leaves rot in the wet'],['water',h.salt*13,'Juicy leaves water down the salt'],['sun',-3,'Thick leaves catch less light'],['guard',-7,'Delicious'],['weather',h.temp<-1?-10:h.fire*7,h.fire?'Wet leaves do not burn':'They burst when they freeze']]],
  spine:['Spines, no leaves','Nothing to dry out, nothing to eat',h=>[['water',h.dry>0?11*h.dry:0,'No leaves, so no water is lost'],['guard',12,'Nothing left to bite'],['sun',h.sun>1?-8:-22,'Without leaves it makes little sugar'],['weather',3,'Nothing to tear']]],
  hairy:['Silver and hairy','A tiny fur coat against sun and frost',h=>[['weather',h.temp<0?12:h.temp>1?9:2,h.temp<0?'The hairs trap warm air':'The hairs bounce back the sun'],['water',h.dry>0?6*h.dry:-3,'Hairs catch dew and hold it'],['guard',4,'Hairs get stuck in small mouths'],['sun',h.sun<0?-9:-1,'Hairs shade the leaf']]],
  strap:['Long straps','Slim blades that shed the rain',h=>[['sun',5,'Long blades reach past the shade'],['weather',h.wind*3+2,'They bend with the wind'],['water',h.dry>1?-4:h.dry<-1?5:0,h.dry<-1?'Rain runs off before mould can grow':'Long leaves lose water'],['food',3,'Cheap to replace']]]}],
 armour:['Defence',{
  none:['Nothing','Puts everything into growing',h=>[['food',8,'Nothing is spent on weapons']]],
  thorns:['Thorns','Sharp, simple, good against big mouths',h=>[['guard',11+h.eat*3,'Thorns hurt'],['food',-4,'Thorns take food to grow']]],
  sting:['Stinging hairs','A thousand tiny needles full of acid',h=>[['guard',15,'Nobody bites twice'],['food',-5,'The acid costs food'],['weather',h.wind>1?-3:0,'The hairs break in the wind']]],
  poison:['Poison','Tastes awful, and then it gets worse',h=>[['guard',20,'One bite is a mistake'],['food',-10,'Poison is expensive to brew'],['young',-3,'Some visitors stay away too']]],
  sap:['Sticky sap','Glues small mouths shut',h=>[['guard',12,'Beetles get glued to it'],['food',-4,'Sap is made of sugar'],['weather',h.temp<0?5:h.fire*-6,h.fire?'Sap burns well':'Sap works like antifreeze']]],
  bark:['Thick bark','Armour against teeth and flames',h=>[['guard',10,'Teeth cannot get through'],['weather',h.fire*21+4,h.fire?'Fire cannot get through thick bark':'Bark keeps out the cold'],['food',-6,'Bark is slow to build']]],
  ants:['Private ant army','Ants live inside and bite everybody else',h=>[['guard',h.temp<0?2:18,h.temp<0?'It is too cold for ants':'The ants attack anything that touches it'],['food',-8,'The ants want to be fed'],['water',h.flood*-3,'Ants hate wet feet']]],
  stone:['Looks like a stone','Nobody eats a stone',h=>[['guard',h.crowd?2:14,h.crowd?'A stone looks odd between green leaves':'Nobody notices it'],['sun',-4,'Dull colours catch less light'],['water',h.dry>0?4:0,'Mostly hidden in the ground']]]}],
 feed:['Food',{
  soil:['Just soil and sun','The honest way',h=>[]],
  bacteria:['Rent out rooms to bacteria','They make fertiliser out of air',h=>[['food',h.flood>1?4:14,h.flood>1?'The bacteria drown':'Bacteria turn air into fertiliser'],['sun',-3,'The rent is paid in sugar']]],
  fungus:['Join the fungus network','Threads that fetch food from far away',h=>[['food',h.flood>1?2:11,'Fungus threads bring food from far away'],['water',h.dry>0?5:0,'The threads bring water too'],['sun',-2,'The fungus takes some sugar']]],
  pitcher:['Pitcher trap','A slippery jug full of digestive juice',h=>[['food',h.poor>2?40:12,'Insects slip in and dissolve'],['sun',-7,'A jug is a bad leaf'],['water',h.dry>0?-10*h.dry:0,'The jug dries out']]],
  snap:['Snap trap','Two jaws, closed in a tenth of a second',h=>[['food',h.poor>2?39:12,'Flies for lunch'],['sun',-6,'Traps are bad leaves'],['guard',4,'Small pests become food'],['water',h.dry>0?-7*h.dry:0,'Traps need water to snap']]],
  sticky:['Sticky tentacles','Glittering drops that never let go',h=>[['food',h.poor>2?38:12,'Gnats stick to the drops'],['sun',-5,'Red tentacles catch less light'],['water',h.dry>0?-8*h.dry:0,'Drops dry up in the sun']]],
  thief:['Steal from the neighbours','Hooks its roots into other plants',h=>[['food',h.crowd?24:h.poor>2?6:3,h.crowd?'It drinks its neighbours':'There is hardly anybody to steal from'],['water',h.crowd?5:0,'Stolen water'],['guard',-6,'It makes enemies']]]}],
 flower:['Flowers',{
  wind:['Tassels for the wind','No colour, no smell, clouds of pollen',h=>[['young',h.visit.wind,h.visit.wind>0?'The wind carries its pollen':'There is no wind down here'],['food',5,'No nectar to make']]],
  bee:['Bright with a landing strip','Made for bees',h=>[['young',h.visit.bee,'Bees know the way'],['food',-3,'Nectar costs sugar']]],
  bird:['Long red tubes','Made for hummingbirds and sunbirds',h=>[['young',h.visit.bird,h.visit.bird>0?'Birds push their beaks in':'No bird here drinks nectar'],['food',-6,'Birds want a lot of nectar']]],
  moth:['White, opens at night','Made for moths and bats',h=>[['young',h.visit.moth,h.visit.moth>0?'Moths smell it from far away':'It is too cold for moths'],['water',h.dry>0?3:0,'Closed in the heat of the day'],['food',-4,'It makes a strong perfume']]],
  fly:['Smells like dead meat','Flies love it. Nobody else does',h=>[['young',h.visit.fly,'Flies think it is dinner'],['guard',4,'The smell keeps animals away'],['food',-3,'Making a stink takes energy']]],
  mirror:['Pretends to be a bee','Lonely bees fall for it',h=>[['young',h.visit.mirror,h.visit.mirror>9?'Lonely bees fall for it':'There are too few bees to fool'],['food',6,'It gives nothing in return']]]}],
 seed:['Seeds',{
  puff:['Parachutes','Fly away with the wind',h=>[['young',h.carry.puff,h.carry.puff>0?'Parachutes sail to new ground':'There is no wind to lift them'],['food',2,'Light seeds are cheap']]],
  wing:['Spinning wings','Little helicopters',h=>[['young',h.carry.wing,h.carry.wing>4?'They spin away in the wind':'They drop straight down']]],
  fruit:['Tasty fruit','Somebody eats it and drops the seeds later',h=>[['young',h.carry.fruit,'Animals carry the seeds in their bellies'],['food',-7,'Fruit is full of sugar'],['guard',-2,'Fruit brings hungry visitors']]],
  hook:['Hooks','Hitchhike in fur and socks',h=>[['young',h.carry.hook,'They ride along in fur']]],
  pop:['Exploding pods','Pop, and they are gone',h=>[['young',h.carry.pop,'The pods shoot seeds in every direction'],['food',2,'It needs nobody\'s help']]],
  float:['Floating seeds','Can drift for months',h=>[['young',h.carry.float,h.carry.float>0?'The water takes them to new places':'They need water to travel'],['food',-3,'A float is heavy to make']]],
  fire:['Cones that open in fire','Wait years for the right moment',h=>[['young',h.carry.fire,h.carry.fire>0?'After the fire the ground is free':'They wait for a fire that never comes'],['weather',h.fire*6,'The next generation is fireproof']]]}],
 size:['Size',{
  1:['Tiny','As big as your thumb',h=>[]],2:['Small','Up to your knee',h=>[]],3:['Medium','As tall as you',h=>[]],4:['Big','Up to the roof',h=>[]],5:['Giant','Birds nest in it',h=>[]]}]};
const SLOTS=Object.keys(PARTS),LEAFC=['#4fb33f','#2f8f4a','#86c63a','#2f9f8a','#a7b98a','#b34a5e','#7a4fc0','#e0a02e'],FLC=['#ff5fa2','#ffcf3a','#ff5236','#ffffff','#a86bff','#4fa8ff','#8e2f3f','#ff9a3d'];
const FORMS_ON_WATER={pad:1};
const blank=()=>({form:'herb',roots:'net',leaf:'broad',armour:'none',feed:'soil',flower:'bee',seed:'puff',size:'2',lc:0,fc:0});

/* What a plant can get better at from one generation to the next.
   id, name, what for (test on the parts), bars, look (see plant.js), fight (grow, att, def, sap) */
const ADAPT=[
 ['wax','Waxy coat',p=>p.leaf!='spine',{water:11,sun:-2},{gloss:1},{def:.3}],
 ['tilt','Leaves that follow the sun',p=>p.leaf!='spine',{sun:11},{leaf:1.08},{sap:.3}],
 ['more','More leaves',p=>p.leaf!='spine',{sun:12,water:-3},{leaves:1.3},{sap:.4}],
 ['huge','Enormous leaves',p=>['broad','strap'].includes(p.leaf),{sun:14,weather:-4},{leaf:1.3},{sap:.4}],
 ['dark','Darker green',()=>1,{sun:9,food:2},{dark:1},{sap:.3}],
 ['stem','Longer stem',p=>['herb','tree','vine','grass'].includes(p.form),{sun:11,weather:-3},{tall:1.18},{grow:.3}],
 ['deep','Roots twice as deep',()=>1,{water:12},{root:1.35},{def:.2}],
 ['hairs','More root hairs',()=>1,{water:6,food:7},{rooty:1.4},{sap:.3}],
 ['night','Breathes only at night',p=>['fleshy','spine','needle'].includes(p.leaf)||p.form=='cactus',{water:14,sun:-3},{},{def:.2}],
 ['ribs','Deeper ribs',p=>p.form=='cactus',{water:9,weather:4},{ribs:1},{def:.3}],
 ['tank','A bigger tank',p=>p.form=='cactus'||p.leaf=='fleshy',{water:13,food:-3},{fat:1.16},{def:.4}],
 ['drop','Drops its leaves in bad times',p=>p.leaf!='spine',{water:7,weather:7,sun:-4},{},{}],
 ['store','Sugar store in the roots',()=>1,{food:11},{root:1.1},{sap:.4}],
 ['thrift','Wastes nothing',()=>1,{food:12},{},{sap:.5}],
 ['partner','More partners underground',p=>['bacteria','fungus'].includes(p.feed),{food:14},{rooty:1.3},{sap:.5}],
 ['nectar','Sweeter bait',p=>['pitcher','snap','sticky'].includes(p.feed),{food:15,guard:2},{trap:1.12},{att:.4}],
 ['jaws','Bigger traps',p=>['pitcher','snap','sticky'].includes(p.feed),{food:13,sun:-2},{trap:1.3},{att:.6}],
 ['hookroot','Greedier hooks',p=>p.feed=='thief',{food:14},{rooty:1.3},{att:.6}],
 ['flex','Bendy stem',p=>!['cushion','rosette'].includes(p.form),{weather:11},{},{def:.3}],
 ['wood','Harder wood',p=>p.form=='tree',{weather:9,guard:5},{fat:1.12},{def:.6}],
 ['anti','Antifreeze in the sap',()=>1,{weather:12},{},{def:.3}],
 ['grip','Grips the rock',()=>1,{weather:10,water:2},{root:1.15},{def:.4}],
 ['bud','Hidden buds',()=>1,{weather:8,guard:6},{},{def:.4}],
 ['sharp','Longer thorns',p=>p.armour=='thorns'||p.leaf=='spine',{guard:14},{thorn:1.6},{att:.7}],
 ['venom','Stronger poison',p=>['poison','sting'].includes(p.armour),{guard:15,food:-3},{warn:1},{att:.7}],
 ['bitter','Bitter leaves',()=>1,{guard:11},{},{def:.3}],
 ['alarm','Warns its own with a smell',()=>1,{guard:10,young:2},{},{def:.4}],
 ['soldiers','Bigger ants',p=>p.armour=='ants',{guard:14},{},{att:.7}],
 ['plate','Thicker bark',p=>p.armour=='bark',{guard:10,weather:6},{fat:1.08},{def:.7}],
 ['glue','Thicker glue',p=>p.armour=='sap'||p.feed=='sticky',{guard:12,food:2},{trap:1.08},{def:.5}],
 ['bloom','Bigger flowers',()=>1,{young:12,food:-2},{bloom:1.3},{grow:.2}],
 ['crowdb','Twice as many flowers',()=>1,{young:13,food:-3},{blooms:1.6},{grow:.3}],
 ['scent','Stronger scent',p=>p.flower!='wind',{young:12},{},{grow:.2}],
 ['many','More seeds',()=>1,{young:13,food:-2},{seeds:1.5},{grow:.5}],
 ['tough','Tougher seeds',()=>1,{young:9,weather:3},{},{grow:.3}],
 ['clone','Copies itself with runners',p=>p.form!='tree',{young:10,food:3},{},{grow:.7}],
 ['fast','Lives fast',p=>['herb','grass','pad','vine'].includes(p.form),{young:8,sun:5,guard:-2},{},{grow:.7}]].map(([id,name,fits,b,look,fight])=>({id,name,fits,b,look,fight}));
const adOf=id=>ADAPT.find(a=>a.id==id),MAXADS=24;

// What can change in the weather between two generations. d is added to the habitat.
const SHIFTS=[
 {id:'dry',name:'It rains less',line:'The clouds stay away',d:{dry:.55},bar:'water',ok:h=>h.dry>-2},
 {id:'heat',name:'Hotter summers',line:'The stones are too hot to touch',hit:{weather:-8,water:-4},bar:'weather',ok:h=>h.temp>=0},
 {id:'cold',name:'Colder winters',line:'The ground stays frozen until May',hit:{weather:-11},bar:'weather',ok:h=>h.temp<=1},
 {id:'storm',name:'More storms',line:'The wind never stops',hit:{weather:-10},bar:'weather',ok:()=>1},
 {id:'beetle',name:'A plague of beetles',line:'They eat all night. You can hear them chew',hit:{guard:-12},bar:'guard',ok:()=>1},
 {id:'goats',name:'Goats',line:'Somebody brought goats',hit:{guard:-13},bar:'guard',ok:h=>!h.deep},
 {id:'shade',name:'Taller neighbours',line:'The plants next door had a good year',hit:{sun:-12},bar:'sun',ok:()=>1},
 {id:'ash',name:'Ash in the sky',line:'A volcano went off. The sun is a pale dot',hit:{sun:-11,weather:-2},bar:'sun',ok:()=>1},
 {id:'wash',name:'Washed out soil',line:'The rain took all the good bits',hit:{food:-12},bar:'food',ok:()=>1},
 {id:'moles',name:'Too many roots down there',line:'Everybody is fighting for the same soil',hit:{food:-11,water:-3},bar:'food',ok:()=>1},
 {id:'quiet',name:'Fewer visitors',line:'The garden is strangely quiet',hit:{young:-13},bar:'young',ok:()=>1},
 {id:'birds',name:'Seed thieves',line:'The finches found your seeds',hit:{young:-12},bar:'young',ok:()=>1},
 {id:'rot',name:'A creeping mould',line:'Everything smells of old bread',hit:{water:-7,guard:-7},bar:'water',ok:h=>h.dry<=0},
 {id:'salt',name:'Salt in the ground',line:'White crust on every stone',hit:{water:-12},bar:'water',ok:h=>h.dry>0||h.salt}];
const shiftOf=id=>SHIFTS.find(s=>s.id==id);

/* How well parts p with adaptations ads live in home, after the shifts so far.
   Gives s (0 to 100 for each bar), notes [{bar, v, text}], ok, and worst (the lowest bar). */
function assess(p,home,ads=[],shifts=[]){const H=HOMES[home],h={...H},s={},notes=[],n=+p.size-3,put=(bar,v,text)=>{v=Math.round(v);if(!v)return;s[bar]+=v;notes.push({bar,v,text})};
 for(const id of shifts)for(const[k,v]of Object.entries(shiftOf(id)?.d||{}))h[k]=Math.min(2.8,h[k]+v);
 s.sun=[24,34,46,56,60][Math.round(h.sun)+2]+(h.crowd>1?-2:0);s.water=clamp(62-h.dry*(h.dry>0?21:2)-h.salt*20-(h.flood==1&&!h.salt?4:0),4,66);s.food=h.poor>2?34:68-h.poor*9;s.weather=clamp(72-Math.abs(h.temp)*10-h.wind*5-h.fire*20-h.deep*6,12,72);s.guard=60-h.eat*7;s.young=33;
 for(const k in s)s[k]=Math.round(s[k]);
 for(const k of SLOTS)for(const[b,v,t]of(PARTS[k][1][p[k]]?.[2]||(()=>[]))(h))put(b,v,t);
 // size
 put('sun',n*(h.crowd>1?8:h.crowd?5:2),n>0?'Tall enough to reach the light':'Small, so others stand in its light');put('water',-n*(h.dry>0?3+h.dry*1.5:h.dry<-1?0:2),n>0?'A big plant is thirsty':'A small plant needs little water');
 put('food',-n*(3+Math.min(h.poor,2)*1.5),n>0?'A big plant is hungry':'A small plant eats little');put('weather',-Math.max(0,n+1)*(h.wind*2.6+(h.temp<-1?3:0)),'Tall plants catch the cold wind');put('guard',n*3,n>0?'Too big to eat in one go':'One bite and it is gone');put('young',n*3,n>0?'A big plant makes more seeds':'A small plant makes few seeds');
 const seen={};for(const id of ads){const a=adOf(id);if(!a)continue;const k=1/(1+(seen[id]=(seen[id]||0)+1)*.35)*1.35;for(const[b,v]of Object.entries(a.b))put(b,v*(v>0?k:1),a.name)}
 shifts.forEach(id=>{const q=shiftOf(id);for(const[b,v]of Object.entries(q?.hit||{}))put(b,v,q.name)});
 if(shifts.length)for(const b in s)s[b]-=Math.round(shifts.length*1.1);
 for(const b in s)s[b]=clamp(s[b],0,100);const worst=Object.keys(s).reduce((a,b)=>s[b]<s[a]?b:a);return{s,notes,ok:Object.values(s).every(v=>v>=50),worst}}

// The next change in the climate, the same for everybody who asks with the same seed
function nextShift(home,shifts,rnd){const h=HOMES[home],last=shifts.slice(-2).map(i=>shiftOf(i)?.bar),L=SHIFTS.filter(s=>s.ok(h)&&!last.includes(s.bar)&&shifts.filter(i=>i==s.id).length<2),M=L.length?L:SHIFTS.filter(s=>s.ok(h));return M[Math.floor(rnd()*M.length)].id}
// Three ways to answer it. At least one helps the bar that is lowest. The third is a sudden change of one body part
function offers(pl,home,shifts,rnd){const A=assess(pl.p,home,pl.ads,shifts),fit=ADAPT.filter(a=>a.fits(pl.p)&&pl.ads.filter(i=>i==a.id).length<2),pick=L=>L.splice(Math.floor(rnd()*L.length),1)[0],out=[],low=Object.entries(A.s).sort((a,b)=>a[1]-b[1]).map(e=>e[0]);
 const good=fit.filter(a=>(a.b[low[0]]||0)>=6);if(good.length){const g=pick(good);out.push({ad:g.id});fit.splice(fit.indexOf(g),1)}const second=fit.filter(a=>(a.b[low[1]]||0)>=6||(a.b[low[0]]||0)>=6);if(second.length){const g=pick(second);out.push({ad:g.id});fit.splice(fit.indexOf(g),1)}
 while(out.length<3&&fit.length&&(out.length<2||rnd()<.3))out.push({ad:pick(fit).id});
 if(out.length<3){const T=[];for(const k of SLOTS)if(k!='size')for(const o in PARTS[k][1])if(o!=pl.p[k]){const q=assess({...pl.p,[k]:o},home,pl.ads.filter(i=>adOf(i)?.fits({...pl.p,[k]:o})),shifts);const gain=Object.keys(q.s).reduce((a,b)=>a+Math.min(q.s[b],56)-Math.min(A.s[b],56),0);if(gain>-6)T.push([gain+rnd()*14,k,o])}T.sort((a,b)=>b[0]-a[0]);const t=T[Math.floor(rnd()*Math.min(3,T.length))];if(t)out.push({slot:t[1],to:t[2]});else if(fit.length)out.push({ad:pick(fit).id})}
 return out}
const take=(pl,o)=>o.ad?{...pl,ads:[...pl.ads,o.ad].slice(0,MAXADS)}:(p=>({...pl,p,ads:pl.ads.filter(i=>adOf(i)?.fits(p))}))({...pl.p,[o.slot]:o.to});

// ---- turf wars: four strengths, about 1 to 10, and one special
const SPECIAL={
 storm:['Seed storm','Eight seedlings land on free ground anywhere'],
 burst:['Pop','Pods explode along your border and hurt every rival next to you'],
 poison:['Poison the soil','Rivals next to you wither for five seconds'],
 gulp:['Gulp','Your traps bite the two weakest rivals next to you, and you drink their sap'],
 leech:['Leech','Steals a quarter of the sap of the strongest rival'],
 wall:['Thorn wall','Your border becomes much tougher and stings whoever touches it'],
 rush:['Growth spurt','Spreading costs less than half for nine seconds'],
 stink:['Great stink','Everything costs rivals double for six seconds'],
 ants:['Ant attack','Your ants run out and bite the rivals for eight seconds'],
 burn:['Set it on fire','Burns the three toughest rival tiles near you']};
function specialOf(pl){const p=pl.p;if(['pitcher','snap','sticky'].includes(p.feed))return'gulp';if(p.feed=='thief')return'leech';if(p.armour=='ants')return'ants';if(p.seed=='fire')return'burn';if(p.flower=='fly')return'stink';if(['poison','sting'].includes(p.armour))return'poison';if(p.seed=='pop')return'burst';if(['thorns','bark'].includes(p.armour)&&!['grass','vine'].includes(p.form)||p.leaf=='spine')return'wall';if(['grass','vine'].includes(p.form)||p.roots=='bulb')return'rush';return'storm'}
function power(pl){const p=pl.p,n=+p.size,q={grow:4.4,att:4.2,def:4.2,sap:4.4},t=(o,k=1)=>{for(const i in o)q[i]+=o[i]*k};
 t({herb:{grow:1.2},tree:{def:1.8,grow:-1.2,sap:.8},vine:{grow:1.5,att:.6,def:-.6},cactus:{def:1.6,grow:-.8},rosette:{def:.6,sap:.3},grass:{grow:1.8,sap:-.4},cushion:{def:1.4,grow:-.7},pad:{grow:1,sap:.5}}[p.form]);t({tap:{def:.5},net:{sap:.6},bulb:{sap:.4,def:.3},stilt:{def:.6},air:{grow:.5},dangle:{sap:.5}}[p.roots]);
 t({broad:{sap:1.4,def:-.5},feather:{sap:.8},needle:{def:.7,att:.3},fleshy:{def:.4,sap:.4},spine:{att:1.2,def:.8,sap:-1},hairy:{def:.5,sap:.2},strap:{sap:.7,grow:.3}}[p.leaf]);t({none:{grow:.9,sap:.5},thorns:{att:.9,def:1},sting:{att:1.5,def:.3},poison:{att:1.7},sap:{def:1.2},bark:{def:1.8},ants:{att:1.3,def:.5},stone:{def:1.3}}[p.armour]);
 t({soil:{grow:.4},bacteria:{sap:1.1},fungus:{sap:.9},pitcher:{att:1,sap:.3},snap:{att:1.4},sticky:{att:.8,def:.4},thief:{att:1.2,sap:.4}}[p.feed]);t({grow:-.25,def:.35,sap:.12},n-3);t({puff:{grow:.7},wing:{grow:.5},fruit:{sap:.4},hook:{grow:.5},pop:{att:.6},float:{grow:.4},fire:{att:.6}}[p.seed]);
 const seen={};for(const id of pl.ads||[]){const a=adOf(id);if(a)t(a.fight,1/(seen[id]=(seen[id]||0)+1)*.6)}for(const k in q)q[k]=clamp(q[k],1,11);return q}
// The same total for both, so that skill decides
const fair=q=>{const s=q.grow+q.att+q.def+q.sap,k=20/s;return{grow:q.grow*k,att:q.att*k,def:q.def*k,sap:q.sap*k}};

// ---- names
const NAMEA={thorns:['Thorny','Prickly','Savage'],sting:['Stinging','Burning','Rude'],poison:['Deadly','Wicked','Bitter'],sap:['Sticky','Gummy','Weeping'],bark:['Iron','Knuckled','Old'],ants:['Crawling','Busy','Restless'],stone:['Sleeping','Pebble','Quiet'],none:['Gentle','Lazy','Hopeful','Silly']},NAMEB={pitcher:['jug','gulper'],snap:['snapper','biter'],sticky:['gluepot','grabber'],thief:['thief','leech']},NAMEC={herb:['weed','stalk','wort'],tree:['tree','giant','timber'],vine:['creeper','rope','strangler'],cactus:['barrel','candle','pickle'],rosette:['star','plate','crown'],grass:['grass','reed','broom'],cushion:['cushion','bun','button'],pad:['raft','pancake','lily']},NAMEH={jungle:['Shadow','Jungle'],desert:['Dust','Sun'],bog:['Bog','Mud'],meadow:['Meadow','Cow'],mountain:['Frost','Cloud'],shore:['Salt','Tide'],fire:['Ash','Ember'],pond:['Pond','Frog']};
const namePlant=(p,home,rnd=Math.random)=>{const g=L=>L[Math.floor(rnd()*L.length)];return g(NAMEA[p.armour])+' '+g(NAMEH[home]).toLowerCase()+' '+g(NAMEB[p.feed]&&rnd()<.7?NAMEB[p.feed]:NAMEC[p.form])};
const randomParts=(rnd=Math.random)=>{const p={};for(const k of SLOTS){const o=Object.keys(PARTS[k][1]);p[k]=o[Math.floor(rnd()*o.length)]}p.lc=Math.floor(rnd()*LEAFC.length);p.fc=Math.floor(rnd()*FLC.length);return p};
// A child of two plants: each part from one of the parents, and now and then a surprise
function cross(a,b,rnd=Math.random){const p={};for(const k of[...SLOTS,'lc','fc'])p[k]=(rnd()<.5?a:b).p[k];if(rnd()<.35){const k=SLOTS[Math.floor(rnd()*SLOTS.length)],o=Object.keys(PARTS[k][1]);p[k]=o[Math.floor(rnd()*o.length)]}const wa=a.name.split(' '),wb=b.name.split(' ');let name=(wa.length>1?wa.slice(0,-1).join(' '):wa[0].slice(0,Math.ceil(wa[0].length/2)))+(wa.length>1?' ':'')+(wa.length>1?wb[wb.length-1]:wb[wb.length-1].slice(-Math.ceil(wb[wb.length-1].length/2)).toLowerCase());return{name:name.slice(0,28),p}}
// Anything saved in a browser or sent by a friend goes through here before it is used
const word=(v,n=28)=>String(v??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
function clean(o){if(!o||typeof o!='object'||!o.p||typeof o.p!='object')return null;const p=blank();for(const k of SLOTS){const v=String(o.p[k]);if(Object.hasOwn(PARTS[k][1],v))p[k]=v;else return null}p.lc=clamp(o.p.lc|0,0,LEAFC.length-1);p.fc=clamp(o.p.fc|0,0,FLC.length-1);
 return{id:word(o.id,40)||'x',name:word(o.name)||'Nameless plant',home:Object.hasOwn(HOMES,String(o.home))?String(o.home):'meadow',p,ads:(Array.isArray(o.ads)?o.ads:[]).filter(i=>typeof i=='string'&&adOf(i)).slice(0,MAXADS),gen:clamp(o.gen|0,0,999),at:Number.isFinite(o.at)?o.at:0,by:word(o.by,24)}}
const slim=c=>({name:c.name,home:c.home,p:c.p,ads:c.ads||[],gen:c.gen|0});

// Real plants had millions of years: they get the adaptations they need to live at home
function settle(p,home){const ads=[];for(let i=0;i<4;i++){const A=assess(p,home,ads);if(A.ok)break;const L=ADAPT.filter(a=>a.fits(p)&&!ads.includes(a.id)&&a.b[A.worst]>0).map(a=>[Object.values(assess(p,home,[...ads,a.id]).s).reduce((q,v)=>q-Math.max(0,50-v),0),a.id]).sort((a,b)=>b[0]-a[0]);if(!L.length)break;ads.push(L[0][1])}return ads}
/* Real plants. name, Latin name, home, parts, leaf colour, flower colour, and something true about it */
const REAL=[
 ['Titan arum','Amorphophallus titanum','jungle','herb bulb broad none soil fly fruit 4',1,6,'Its flower stands taller than a person and smells like a dead animal. It opens for about two days.'],
 ['Kapok tree','Ceiba pentandra','jungle','tree net feather thorns soil moth puff 5',0,3,'Bats drink from its flowers at night. The fluff around its seeds was once used to fill life jackets.'],
 ['Swiss cheese plant','Monstera deliciosa','jungle','vine air broad poison soil fly fruit 4',1,3,'The holes in its leaves may help it catch small moving spots of sun on the dark forest floor.'],
 ['Strangler fig','Ficus','jungle','tree air strap sap thief mirror fruit 5',1,1,'It starts as a seed high up in another tree, sends its roots down, and slowly takes over.'],
 ['Lobster claw','Heliconia','jungle','herb net broad none fungus bird fruit 3',2,2,'The red parts are not petals but special leaves. Hummingbirds visit the small flowers inside.'],
 ['Cacao tree','Theobroma cacao','jungle','tree net broad poison fungus fly fruit 4',1,0,'Tiny midges pollinate its flowers, which grow straight out of the trunk. Its seeds become chocolate.'],
 ['Saguaro','Carnegiea gigantea','desert','cactus net spine thorns soil moth fruit 5',1,3,'It can weigh several tonnes when full of water, and often waits 50 years or more to grow an arm.'],
 ['Living stones','Lithops','desert','rosette tap fleshy stone soil bee pop 1',4,1,'It looks like a pebble until it flowers. Rain knocks the seeds out of their pods.'],
 ['Joshua tree','Yucca brevifolia','desert','tree net needle thorns fungus moth fruit 4',3,3,'Only yucca moths pollinate it, and their caterpillars eat only its seeds. Each needs the other.'],
 ['Welwitschia','Welwitschia mirabilis','desert','rosette tap strap bark soil bee wing 3',3,6,'It has just two leaves, and they never stop growing. Some plants are over 1,000 years old.'],
 ['Tree aloe','Aloidendron dichotomum','desert','cactus net fleshy bark soil bird wing 4',3,1,'San hunters made quivers for their arrows from its hollow branches.'],
 ['Creosote bush','Larrea tridentata','desert','tree tap feather poison bacteria bee puff 2',2,1,'The smell of rain in some American deserts is this bush. One ring of it is over 11,000 years old.'],
 ['Venus flytrap','Dionaea muscipula','bog','rosette net broad none snap bee pop 1',2,3,'Two touches within about 20 seconds close the trap. It can count.'],
 ['Purple pitcher plant','Sarracenia purpurea','bog','rosette net strap none pitcher bee float 2',5,6,'Rain fills its jugs. Mosquito larvae live in there, and they help to break up the food.'],
 ['Round-leaved sundew','Drosera rotundifolia','bog','rosette net hairy none sticky bee puff 1',5,3,'Each drop is glue. The tentacles bend over the insect and hold it down.'],
 ['Cobra lily','Darlingtonia californica','bog','rosette net strap sap pitcher bee hook 3',2,1,'False exits of clear skin make trapped flies tire themselves out.'],
 ['Bog cotton','Eriophorum','bog','grass net strap none soil wind puff 2',2,3,'It is a sedge, not a cotton. The white tufts carry its seeds.'],
 ['Cranberry','Vaccinium oxycoccos','bog','cushion net needle none fungus bee fruit 1',1,0,'A fungus in its roots digests the peat and shares the meal.'],
 ['Dandelion','Taraxacum officinale','meadow','rosette tap feather sap soil bee puff 1',0,1,'Most dandelions need no pollen at all: they make seeds that are copies of themselves.'],
 ['Common poppy','Papaver rhoeas','meadow','herb tap hairy poison soil bee pop 2',0,2,'Its seeds can sleep in the soil for decades and wake up when the ground is turned over.'],
 ['Stinging nettle','Urtica dioica','meadow','herb net hairy sting soil wind hook 2',1,3,'Every hair is a tiny glass needle. The tip breaks off and it works like a syringe.'],
 ['Burdock','Arctium','meadow','herb tap broad poison soil bee hook 3',1,4,'Its hooks gave a Swiss engineer the idea for Velcro after a walk with his dog.'],
 ['Bee orchid','Ophrys apifera','meadow','herb bulb strap sting fungus mirror puff 1',0,0,'The flower looks and smells like a female bee, so that males try to mate with it.'],
 ['Sunflower','Helianthus annuus','meadow','herb tap hairy sap soil bee fruit 4',0,1,'Each head is hundreds of small flowers. Young heads follow the sun across the sky.'],
 ['Edelweiss','Leontopodium nivale','mountain','cushion net hairy none fungus fly puff 1',4,3,'The white star is made of furry leaves that protect it from cold, drying out and strong sun.'],
 ['Moss campion','Silene acaulis','mountain','cushion tap needle none soil bee pop 1',1,0,'On a sunny day the inside of its cushion is much warmer than the air. Some live for 300 years.'],
 ['Bristlecone pine','Pinus longaeva','mountain','tree tap needle bark fungus wind wing 3',1,2,'The oldest one known has lived for more than 4,800 years.'],
 ['Haleakalā silversword','Argyroxiphium sandwicense','mountain','rosette tap hairy none soil fly puff 3',4,4,'It grows on a volcano in Hawaii for up to 90 years, flowers once, and dies.'],
 ['Giant groundsel','Dendrosenecio','mountain','tree tap hairy bark soil wind puff 3',4,1,'It grows on Kilimanjaro and keeps its dead leaves around the trunk as a winter coat.'],
 ['Mountain avens','Dryas octopetala','mountain','cushion net hairy none bacteria fly puff 1',1,3,'Its flowers turn with the sun and warm up inside, and insects come in to heat themselves.'],
 ['Red mangrove','Rhizophora mangle','shore','tree stilt fleshy poison soil wind float 4',1,1,'Its seeds sprout while still on the tree, then drop and float away, sometimes for a year.'],
 ['Coconut palm','Cocos nucifera','shore','tree net strap bark soil bee float 5',2,1,'A coconut can cross a stretch of open sea and still sprout on the beach.'],
 ['Sea holly','Eryngium maritimum','shore','herb tap fleshy thorns soil bee float 2',4,5,'It looks like a thistle but belongs to the carrot family. Its roots go more than a metre down.'],
 ['Glasswort','Salicornia','shore','cactus stilt fleshy none soil wind float 1',2,1,'You can eat it, and it is already salted. Its ash was once used to make glass.'],
 ['Marram grass','Ammophila arenaria','shore','grass net strap none fungus wind float 2',4,1,'It builds sand dunes. The more sand buries it, the better it grows.'],
 ['Umbrella thorn','Vachellia tortilis','fire','tree tap feather thorns bacteria bee fruit 4',0,1,'It has two kinds of thorns, long straight ones and small hooks. Giraffes eat it anyway.'],
 ['Baobab','Adansonia digitata','fire','cactus tap broad bark soil moth fruit 5',1,3,'It can hold tens of thousands of litres of water. Bats pollinate its big white flowers.'],
 ['Saw banksia','Banksia serrata','fire','tree net needle bark soil bird fire 3',1,1,'Its cones stay shut for years. A fire opens them, and the seeds fall on clean, warm ash.'],
 ['Giant sequoia','Sequoiadendron giganteum','fire','tree net needle bark fungus wind fire 5',1,2,'The heaviest trees on Earth. Their bark can be half a metre thick, and their cones open in fire.'],
 ['Red grass','Themeda triandra','fire','grass net strap none soil wind hook 2',7,2,'Its seeds twist when they get wet, and drill themselves into the ground.'],
 ['Fire lily','Cyrtanthus ventricosus','fire','herb bulb strap poison soil bird puff 1',0,2,'Smoke wakes it up. It can flower about two weeks after a fire.'],
 ['Giant water lily','Victoria amazonica','pond','pad tap broad thorns soil moth float 4',1,3,'A leaf can grow to about three metres across. The flower is white the first night and pink the second.'],
 ['Sacred lotus','Nelumbo nucifera','pond','pad tap broad none soil bee float 3',3,0,'Water rolls off its leaves and takes the dirt along. A seed about 1,300 years old still sprouted.'],
 ['Water hyacinth','Pontederia crassipes','pond','pad dangle fleshy sap soil bee float 2',2,4,'It can double its number in about two weeks and has blocked whole lakes.'],
 ['Duckweed','Lemna minor','pond','pad dangle fleshy poison bacteria wind float 1',2,3,'Its relatives are the smallest flowering plants in the world.'],
 ['Papyrus','Cyperus papyrus','pond','grass net strap none soil wind float 4',0,7,'The ancient Egyptians made paper and boats from it.'],
 ['Bladderwort','Utricularia vulgaris','pond','pad dangle feather none snap bee float 1',2,1,'Its underwater traps suck in water fleas in less than a thousandth of a second.']
].map(([name,latin,home,q,lc,fc,fact])=>{const v=q.split(' '),p={form:v[0],roots:v[1],leaf:v[2],armour:v[3],feed:v[4],flower:v[5],seed:v[6],size:v[7],lc,fc};return{id:'real-'+name.toLowerCase().replace(/[^a-z]+/g,'-'),name,latin,home,p,ads:settle(p,home),gen:0,wild:true,fact}});
if(typeof module!='undefined')module.exports={HOMES,PARTS,SLOTS,ADAPT,SHIFTS,SPECIAL,REAL,BARS,assess,nextShift,offers,take,specialOf,power,fair,randomParts,clean,cross,namePlant,seeded,blank,adOf};
