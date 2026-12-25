// Game rules: parts, biomes, survival scoring, animal class, cage match.
const BARS={breath:'Breathing and water',heat:'Body heat',food:'Energy',move:'Movement',def:'Defence',young:'Reproduction'};
const SLOTS={
 bone:['Bones',{solid:'Solid bones',hollow:'Light, hollow bones',dense:'Heavy, dense bones',cart:'Bendy cartilage'}],
 musc:['Muscles',{lean:'Lean',balanced:'Balanced',strong:'Powerful',sprint:'Explosive, for bursts',endure:'Tireless, for distance'}],
 skin:['Skin',{moist:'Moist skin',scales:'Dry scales',shell:'Hard shell',feathers:'Feathers',fur:'Fur',blubber:'Blubber',spines:'Quills',plates:'Overlapping armour plates'}],
 limbs:['Limbs',{fins:'Fins and tail',flippers:'Flippers',legs:'Four legs',runner:'Long running legs',claws:'Digging claws',wings:'Wings',slither:'None, it slithers',hop:'Hopping back legs',upright:'Two legs, walking upright',climb:'Gripping hands and feet',glide:'Legs with a gliding skin',pillar:'Pillar legs',six:'Six legs',arms:'Eight suckered arms'}],
 neck:['Neck',{normal:'Ordinary neck',short:'Short, thick neck',long:'Very long neck'}],
 tail:['Tail',{plain:'Ordinary tail',none:'No tail',balance:'Long balancing tail',grip:'Gripping tail',club:'Club tail',bushy:'Bushy tail'}],
 heart:['Heart',{normal:'Ordinary heart',big:'Oversized heart',small:'Small, slow heart'}],
 breath:['Breathing',{gills:'Gills',skin:'Through the skin',lungs:'Lungs',sacs:'Lungs with air sacs',blow:'Lungs with a blowhole'}],
 eyes:['Eyes',{side:'On the sides of the head',front:'Facing forward',stalk:'On stalks',none:'No eyes'}],
 blood:['Blood',{cold:'Cold-blooded',warm:'Warm-blooded'}],
 mouth:['Mouth',{grazer:'Grinding teeth',fangs:'Fangs',beak:'Beak',filter:'Filter plates',tongue:'Long sticky tongue',trunk:'Trunk',crusher:'Shell-crushing teeth',chisel:'Drilling beak',sip:'Piercing straw'}],
 diet:['Diet',{herbivore:'Herbivore, eats plants',carnivore:'Carnivore, eats animals',omnivore:'Omnivore, eats both'}],
 social:['Social life',{solo:'Lives alone',pair:'Lives in a pair',pack:'Lives in a pack or herd'}],
 birth:['Young',{jelly:'Jelly eggs',leathery:'Leathery eggs',hard:'Hard-shelled eggs',milk:'Live birth and milk',pouch:'Tiny young in a pouch'}],
 size:['Size',{0:'Mouse-sized',1:'Cat-sized',2:'Human-sized',3:'Horse-sized',4:'Elephant-sized',5:'Whale-sized'}]};
const EXTRAS={ears:'Huge ears',hump:'Fat hump',venom:'Venom',camo:'Camouflage',night:'Night eyes',antifreeze:'Antifreeze blood',sweat:'Sweat glands',sleep:'Hibernation',horns:'Horns',sonar:'Echolocation',web:'Webbed feet',salt:'Salt glands',glow:'Glowing lure',smart:'Big brain',poison:'Poisonous skin',tusks:'Tusks',volt:'Electric organ',ink:'Ink sac',whisk:'Sensitive whiskers',pits:'Heat-sensing pits',cheeks:'Cheek pouches',valves:'Neck blood valves',cushion:'Shock-absorbing skull',frill:'Neck frill',pads:'Wide padded feet'};
const COLORS=['#d9a066','#f2b632','#ff7a2f','#e23d3d','#f0628f','#a24fd1','#4f63e0','#27a5ec','#17c3b2','#38b24d','#a3c93a','#7a4a2b','#3a3340','#8b919c','#f3ead8','#ffffff'];
const BIOMES={
 desert:{name:'Desert',plants:1,prey:1,t:2,wet:0,food:0,pred:2,test:'Record heatwave',tell:'Days are hotter and the last waterholes are drying up.'},
 arctic:{name:'Arctic',plants:1,prey:2,t:-2,wet:1,food:1,pred:1,test:'Melting sea ice',tell:'The ice breaks up early, leaving gaps of open water.'},
 rainforest:{name:'Rainforest',plants:3,prey:3,t:1,wet:2,food:3,pred:3,test:'Logging',tell:'Trees are cleared, so there are gaps to cross and fewer places to hide.'},
 savanna:{name:'Savanna',plants:3,prey:3,t:1,wet:1,food:2,pred:3,test:'Poachers',tell:'People hunt anything large or horned.'},
 ocean:{name:'Open ocean',plants:2,prey:3,t:0,wet:3,sea:1,food:2,pred:2,test:'Plastic pollution',tell:'Plastic drifts everywhere and gets swallowed with food.'},
 deep:{name:'Deep sea',plants:0,prey:1,t:-1,wet:3,sea:1,food:0,pred:1,test:'Seabed mining',tell:'Machines fill the dark water with noise and mud.'},
 wetland:{name:'Wetland',plants:3,prey:2,t:0,wet:2,food:3,pred:2,test:'Farm chemicals',tell:'Fertiliser and pesticide wash into the water.'},
 city:{name:'City',plants:2,prey:1,t:0,wet:1,food:2,pred:1,test:'Rush-hour traffic',tell:'Roads now cut through every bit of green.'}};
const REGIONS={main:'Body',hair:'Hair',neck:'Neck',face:'Face',belly:'Belly',legs:'Legs'},PATTERNS={plain:'Plain',stripes:'Stripes',spots:'Spots',patches:'Patches',bands:'Bands'},HAIR={none:'None',mane:'Mane',crest:'Crest',shaggy:'Shaggy'};
const blank=()=>({neck:'normal',tail:'plain',heart:'normal',eyes:'side',bone:'solid',musc:null,diet:null,social:'solo',pat:'plain',hair:'none',pal:{},skin:null,limbs:null,breath:null,blood:null,mouth:null,birth:null,size:1,extras:[],invs:[],ad:{},color:0});

// Every rule: [bar, change, what goes wrong or right, hint]
function rules(a,id,test){
 const b=BIOMES[id],r=[],has=x=>x=='hollow'?a.bone=='hollow':a.extras.includes(x),sea=!!b.sea,sz=+a.size;
 const add=(bar,d,txt,hint)=>d&&r.push({bar,d:Math.round(d),txt,hint});
 // breathing and water
 if(!a.breath)add('breath',-40,'It has no way to breathe.','Pick something under Breathing.');
 else if(sea){
  if(a.breath=='gills')add('breath',30,'Gills pull oxygen from the water.');
  else if(a.breath=='skin')add('breath',-25,'Skin alone can’t absorb enough oxygen down here.','Gills work under water.');
  else if(id=='deep'&&sz<3)add('breath',-25,'It runs out of air long before it gets back to the surface.','Use gills, or be big enough to store oxygen like a sperm whale.');
  else add('breath',12,'It surfaces to breathe.');
  if(a.breath!='gills'&&!has('salt'))add('breath',-6,'It swallows salt and slowly dehydrates.','Salt glands get rid of extra salt.');
 }else{
  if(a.breath=='gills')add('breath',id=='wetland'?-15:-45,'Its gills collapse and dry out in air.','Land animals need lungs.');
  if(a.breath=='skin')add('breath',[-40,-20,15][b.wet],b.wet<2?'Skin breathing only works while the skin is wet.':'Damp air lets it breathe through its skin.','Move to lungs in dry places.');
  if(a.breath=='lungs')add('breath',20,'Lungs suit life in air.');
  if(a.breath=='sacs')add('breath',26,'Air sacs give a constant flow of oxygen.');
  if(a.skin=='moist'&&b.wet<2)add('breath',b.wet?-14:-30,'Water escapes straight through its moist skin.','Scales, a shell or a waterproof coat hold water in.');
  if(b.wet==0){
   if(['scales','shell','plates'].includes(a.skin))add('breath',10,'Its dry covering seals water in.');
   else if(!has('hump'))add('breath',-20,'It loses more water than it can find.','Scales, a shell or a fat hump help in the desert.');
   if(has('sweat'))add('breath',-10,'Sweating wastes precious water.','Lose heat another way, such as huge ears.');
  }}
 // heat
 if(!a.blood)add('heat',-20,'It can’t manage its body temperature.','Choose warm or cold blood.');
 else if(a.blood=='warm'){
  const ins={fur:sea?1:2,feathers:sea?1:2,blubber:3,spines:sea?0:1}[a.skin]||0;
  const keep=ins+(sz-1)*.4-(has('ears')?1.5:0)-(has('sweat')&&!sea?1.5:0),want=1-1.2*b.t,gap=keep-want,mild=Math.abs(b.t)<2;
  // Milder places are less deadly but still pick a side: thick coats overheat, and bare warm skin loses heat, fastest of all in water
  if(mild&&gap>(sea?5.2:3.1))add('heat',-Math.min(60,14+34*(gap-(sea?5.2:3.1))),'Its coat is too warm for this climate, so it overheats.','Try a thinner coat, a smaller body, huge ears or sweat glands.');
  else if(mild&&gap<(sea?-.2:-.9))add('heat',sea?-24:-16,sea?'Water draws the heat out of its bare skin.':'Its bare skin loses heat every night.',sea?'Blubber holds heat in under water. A cold-blooded animal doesn’t need it.':'Try fur, feathers or a bigger body.');
  else
  add('heat',20-(gap>0?7:12)*Math.max(0,Math.abs(gap)-1),gap>3?'It overheats: its body holds in too much heat.':gap<-2.2?'It freezes: heat leaks out faster than it can make it.':'Its insulation suits the climate.',gap>0?'Try a thinner coat, a smaller body, huge ears or sweat glands.':'Try fur, feathers, blubber or a bigger body.');
 }else{
  if(b.t==-2)add('heat',has('antifreeze')?-5:-40,'Cold blood turns sluggish, then freezes.','Warm blood is safer. Antifreeze and hibernation also help.');
  else if(b.t==-1)add('heat',5,'Its cold body matches the cold water.');
  else if(b.t>=1)add('heat',b.t==2?4:18,'It warms up for free in the sun.');
  else add('heat',6,'It can bask when it needs warmth.');
  if(!sea&&b.t>-2&&b.t<2&&['fur','feathers','blubber'].includes(a.skin))add('heat',-34,'Its coat keeps the sun out, so its cold blood never warms up.','A coat only holds in heat the body makes itself. Choose warm blood, or bare skin, scales or a shell.');
  if(b.t==2&&has('night'))add('heat',10,'It hides from the midday sun and comes out at night.');
 }
 if(b.t<0&&has('antifreeze'))add('heat',12,'Antifreeze stops ice forming in its blood.');
 if(b.t<=0&&!sea&&has('sleep'))add('heat',12,'It sleeps through the worst cold.');
 if(b.t==2&&has('hump')&&a.blood=='warm')add('heat',10,'Keeping its fat in one hump lets the rest of its body cool.');
 // energy
 const fits={herbivore:['grazer','beak','filter','trunk','sip','crusher',...(sea?[]:['tongue'])],carnivore:['fangs','beak','filter','crusher',...(sea?[]:['tongue','chisel','sip'])],omnivore:['fangs','beak','grazer','crusher','trunk',...(sea?[]:['tongue','chisel','sip'])]};
 if(!a.diet)add('food',-20,'Its gut can’t digest anything yet.','Pick something under Diet.');
 else{const n=a.diet=='herbivore'?b.plants:a.diet=='carnivore'?b.prey:Math.max(b.plants,b.prey),v=[-24,12,17,23][n]+(a.diet=='omnivore'?(id=='city'?10:-2):0);
  add('food',v,v<0?(a.diet=='herbivore'?'Almost no plants grow here.':'There is almost nothing here to hunt.'):a.diet=='herbivore'?'It finds plants to eat.':a.diet=='carnivore'?'It finds prey to hunt.':'It eats whatever it finds.','Compare the diet with what lives and grows here.')}
 if(!a.mouth)add('food',-40,'It has no mouth, so it starves.','Pick something under Mouth.');
 else if(a.diet){if(!fits[a.diet].includes(a.mouth)||(a.mouth=='filter'&&(!sea&&id!='wetland')))add('food',-26,`${SLOTS.mouth[1][a.mouth]} can’t handle a ${a.diet}’s food here.`,'Grinding teeth crush plants. Fangs cut meat. Filter plates need water.');else add('food',a.mouth=='filter'&&sea?18:7,'Its mouth suits its diet.')}
 if(a.social=='pack'){add('def',9,'Many eyes spot danger early.');add('food',a.diet=='carnivore'?5:-1,a.diet=='carnivore'?'The pack hunts together.':'The herd has to share its food.','Living alone or in a pair needs less food.');add('young',4,'The group protects its young.')}
 if(a.social=='pair')add('young',5,'Both parents raise the young.');
 if(!a.musc)add('move',-40,'It has no muscles to move its bones.','Pick something under Muscles.');
 if(a.musc=='lean'){add('food',4,'Lean muscle needs less food.');add('def',-4,'It has little strength to fight back.','Build more muscle.')}
 if(a.musc=='strong'){add('food',-4,'Big muscles burn a lot of energy.','Use a leaner build.');add('move',6,'Powerful muscles drive every step.');add('def',8,'It is strong enough to fight.')}
 if(a.bone=='dense'){add('def',7,'Heavy bones are hard to break.');add('move',sea?-2:-6,'Heavy bones slow it down.','Lighter bones.')}
 if(a.blood=='warm')add('food',-10,'Warm blood burns food even at rest.','Cold-blooded animals need far less food.');
 if(a.blood=='cold')add('food',10,'Cold blood needs very little food.');
 add('food',-(sz-1)*(a.blood=='warm'?5:4),sz>1?'A body this big needs a lot of food.':'A small body needs little food.','Shrink it.');
 if(a.limbs=='wings')add('food',-4,'Flight muscles burn huge amounts of energy.','Hollow bones make flight worth it.');
 if(has('smart'))add('food',-9,'A big brain is hungry.');
 if(has('hump'))add('food',12,'Stored fat carries it through lean weeks.');
 if(has('sleep')&&!sea)add('food',10,'Hibernation saves energy.');
 if(id=='deep'&&has('glow'))add('food',16,'Prey swims right up to its light.');
 if(['deep','rainforest','city'].includes(id)&&has('sonar'))add('food',id=='deep'?20:9,'It finds food by sound.');
 if(['desert','deep','city'].includes(id)&&has('night'))add('food',7,'It feeds in the dark.');
 if(a.extras.length)add('food',-3*a.extras.length-Math.max(0,a.extras.length-3)*3,'Every extra part costs energy to grow.','Drop an extra it doesn’t need.');
 // movement
 const heavy=a.limbs=='wings'&&(sz>=3||a.bone=='dense'||['scales','shell','blubber','plates','spines'].includes(a.skin)||(sz==2&&!has('hollow')));
 const flies=a.limbs=='wings'&&!heavy&&!sea;
 if(!a.limbs)add('move',-35,'It can only lie there and wobble.','Pick something under Limbs.');
 else if(sea){
  if(a.limbs=='fins')add('move',26,'Fins push it through the water.');
  else if(a.limbs=='flippers')add('move',20,'Flippers make it a strong swimmer.');
  else if(a.limbs=='slither')add('move',8,'It ripples through the water like an eel.');
  else if(a.limbs!='arms')add('move',has('web')?-4:-30,'Its limbs are built for land, so it sinks.','Fins or flippers. Webbed feet help a little.');
  if(id=='deep'&&has('hollow'))add('move',-30,'Deep-sea pressure crushes its hollow bones.','Remove the hollow bones.');
  if(a.skin=='feathers'||a.skin=='shell')add('move',-8,'Its covering drags in the water.');
 }else{
  if(a.limbs=='fins')add('move',id=='wetland'?-15:-42,'Fins flop uselessly on land.','It needs limbs that work on land.');
  if(a.limbs=='flippers')add('move',{arctic:10,wetland:5}[id]||-36,['arctic','wetland'].includes(id)?'Flippers work well around ice and water.':'Flippers can’t carry it over land.','Legs, claws or wings.');
  if(a.limbs=='legs')add('move',14,'Four legs are steady on most ground.');
  if(a.limbs=='runner')add('move',id=='rainforest'?-8:22,id=='rainforest'?'Its long legs tangle in the undergrowth.':'Long legs cover ground fast.','Climbing claws or wings suit a forest.');
  if(a.limbs=='slither')add('move',b.t<0?-20:10,b.t<0?'It can’t slither over ice.':'It slithers almost anywhere.','Legs, claws or flippers.');
  if(a.limbs=='claws')add('move',['rainforest','desert'].includes(id)?20:8,'Claws let it dig and climb.');
  if(a.limbs=='wings')add('move',heavy?-34:has('hollow')?26:4,heavy?'It is too heavy to take off.':'It can fly.','Be smaller, use feathers or fur, and try hollow bones.');
  if(a.skin=='shell')add('move',-12,'A shell is heavy to carry.');
  if(sz==5)add('move',-60,'It collapses under its own weight on land.','Nothing this big can live out of water.');
  if(sz==4)add('move',-10,'A body this heavy is slow to turn or climb.','Shrink it.');
  if(id=='wetland'&&has('web'))add('move',12,'Webbed feet don’t sink in mud.');
 }
 // defence
 const hu=huntersOf(a,id);add('def',-b.pred*5,hu.length?`${hu.slice(0,2).join(' and ')} hunt${hu.length==1?'s':''} animals like this here.`:'Rivals live here.','Shells, camouflage, venom, speed and flight all help.');
 add('def',sz?(sz-1)*6:4,sz?'Few hunters attack something this big.':'It is tiny and easy to hide.');
 [['skin','shell',25,'Its shell shrugs off bites.'],['skin','scales',6,'Scales give some armour.'],['skin','moist',-6,'Its soft skin tears easily.'],['limbs','runner',12,'It outruns trouble.'],['mouth','fangs',6,'It can bite back.']].forEach(([s,v,d,t])=>a[s]==v&&!(v=='runner'&&sea)&&add('def',d,t,'Try a tougher covering.'));
 if(flies)add('def',24,'It flies away from danger.');
 [['venom',15,'Its venom scares hunters off.'],['camo',15,'It blends in.'],['horns',10,'Horns keep attackers back.'],['smart',12,'It outsmarts predators.'],['poison',20,'Anything that eats it regrets it.'],['ears',4,'It hears danger early.'],['night',5,'It sees danger in the dark.'],['sonar',5,'It senses danger by sound.'],['hollow',-5,'Its hollow bones snap easily.'],['glow',-6,'Its light gives it away.'],['sleep',-6,'It is helpless while it hibernates.']].forEach(([k,d,t])=>has(k)&&add('def',d,t,'Balance it with better protection, or remove it.'));
 if(id=='city'&&sz>=3)add('def',sz==3?-18:-34,'Big animals in a city soon get captured.','City animals stay small.');
 // reproduction
 if(!a.birth)add('young',-40,'It can’t have young, so the species ends with it.','Pick something under Young.');
 if(a.birth=='jelly'){if(b.wet>=2)add('young',20,'Its eggs stay wet.');else add('young',b.wet?-22:-45,b.t<0?'Its jelly eggs freeze solid.':'Its jelly eggs dry out.','Eggs with shells, or live birth, work away from water.')}
 if(a.birth=='leathery')add('young',sea?1:b.t<0?-30:20,sea?'It must crawl ashore to lay, and few make it.':b.t<0?'The ground is too cold to hatch its eggs.':'Warm ground hatches its eggs.','Jelly eggs suit water. Live birth suits the cold.');
 if(a.birth=='hard'){add('young',sea?-32:b.t<0?6:16,sea?'Hard-shelled eggs drown under water.':'Hard shells keep eggs from drying out.','Jelly eggs or live birth work at sea.');if(a.blood!='warm')add('young',-20,'A cold body can’t keep these eggs warm.','Hard-shelled eggs need a warm-blooded parent.')}
 if(a.birth=='milk')add('young',a.blood=='warm'?16:-35,a.blood=='warm'?'Milk gives its young a strong start.':'A cold-blooded body can’t keep up with making milk.','Milk needs warm blood.');
 if(sz>=3)add('young',-5*(sz-2),'Giants breed very slowly.','Smaller animals breed faster.');
 if(sz==0)add('young',8,'Tiny animals have many young.');
 // invented part
 for(const v of a.invs||[]){const fx=invFx(v);for(const k in fx)add(k,fx[k],fx[k]<0?v.bad:v.good,`Remove ${v.name}, improve it, or make up for it elsewhere.`)}
 partRules(a,id,b,add,has,sea,sz);adaptRules(a,b,add);
 // the modern world
 if(test){const T=(k,d,t,h)=>add(k,d,t,h);
  if(id=='desert'){T('heat',-8,'The heatwave pushes its body past the limit.','Lose more heat.');T('breath',-6,'The waterholes are gone.','Store or save more water.')}
  if(id=='arctic'&&!['flippers','wings'].includes(a.limbs)&&!has('web'))T('move',-18,'It can’t cross the open water between the ice.','Flippers, wings or webbed feet.');
  if(id=='rainforest'){if(!['wings','glide'].includes(a.limbs))T('move',-8,'It has to cross cleared land.','Wings cross gaps.');if(!has('camo'))T('def',-9,'There is nowhere left to hide.','Camouflage.')}
  if(id=='savanna')T('def',has('horns')||has('tusks')||sz>=3?-26:-5,'Poachers are after it.','Lose the horns or the bulk.');
  if(id=='ocean')T('food',a.mouth=='filter'?-20:-7,'It swallows plastic with its food.','Filter feeders swallow the most. Save energy elsewhere.');
  if(id=='deep'){T('food',-6,'Mud smothers its food.','Save energy.');if(has('sonar'))T('move',-14,'Mining noise jams its echolocation.','Find another sense.')}
  if(id=='wetland')T('breath',a.skin=='moist'||a.breath=='skin'?-24:-6,'Chemicals soak in from the water.','Seal its skin.');
  if(id=='city'&&!(flies||has('smart')))T('move',-14,'It can’t cross the road.','Fly over the traffic, or be clever enough to wait for the lights.');
 }
 return r}
function assess(a,id,test){
 const r=rules(a,id,test),s={};for(const k in BARS)s[k]=50;r.forEach(x=>s[x.bar]+=x.d);
 for(const k in s)s[k]=Math.max(0,Math.min(100,s[k]));
 const bad=r.filter(x=>x.d<0&&s[x.bar]<50).sort((p,q)=>p.d-q.d);
 return{s,bad,good:r.filter(x=>x.d>0).sort((p,q)=>q.d-p.d),ok:Object.values(s).every(v=>v>=50)}}

const TRAITS={
 Mammal:{'birth.pouch':6,'skin.spines':3,'breath.blow':1,'limbs.climb':1,'limbs.upright':1,'limbs.hop':1,'limbs.glide':1,'mouth.trunk':1,'birth.milk':5,'skin.fur':4,'skin.blubber':2,'blood.warm':1,'breath.lungs':1},
 Bird:{'skin.feathers':5,'birth.hard':2,'mouth.beak':1,'mouth.chisel':2,'limbs.wings':1,'blood.warm':1,'breath.sacs':2},
 Reptile:{'skin.scales':3,'skin.shell':4,'skin.plates':2,'birth.leathery':4,'blood.cold':1,'breath.lungs':2},
 Amphibian:{'skin.moist':3,'breath.skin':4,'birth.jelly':2,'blood.cold':1,'limbs.legs':1},
 Mollusc:{'limbs.arms':12,'bone.cart':1,'breath.gills':1},
 Insect:{'limbs.six':12,'mouth.sip':2,'skin.shell':1,'birth.jelly':1},
 Fish:{'breath.gills':6,'bone.cart':1,'limbs.fins':3,'skin.scales':2,'birth.jelly':1,'blood.cold':1}};
function classify(a){
 const o=Object.entries(TRAITS).map(([c,t])=>{let n=0,why=[];for(const k in t){const[s,v]=k.split('.');if(a[s]==v){n+=t[k];why.push([t[k],SLOTS[s][1][v].toLowerCase()])}}return{c,n,why:why.sort((x,y)=>y[0]-x[0]).map(x=>x[1])}}).sort((x,y)=>y.n-x.n);
 const tot=o.reduce((s,x)=>s+x.n,0);if(!tot||o[0].n<3)return{name:'Unclassified blob',short:'Unknown',mix:[],why:[]};
 o.forEach(x=>x.p=Math.round(100*x.n/tot));
 const mixed=o[1].n>=o[0].n*.6&&o[1].n>=4;
 return{name:mixed?`${o[0].c}–${o[1].c.toLowerCase()} hybrid`:o[0].c,short:o[0].c,mix:o.filter(x=>x.n),why:o[0].why.slice(0,3)}}

// name, home, diet, social, group size, length in metres, parts, look
const sp=(name,home,diet,social,n,len,parts,o={})=>{const[skin,limbs,breath,blood,mouth,birth,size,...ex]=parts.split(' ');return{id:'wild-'+name,name,home,wild:1,n,len,cls:o.cls,fly:o.fly,a:{neck:'normal',tail:'plain',heart:'normal',eyes:'side',...o.x,bone:o.bn||(ex.includes('hollow')?'hollow':'solid'),musc:o.m||'balanced',diet,social,pat:o.pat||'plain',hair:o.hair||'none',pal:o.c||{},pc:o.pc,b:o.b||{},skin,limbs,breath,blood,mouth,birth,size:+size,color:0,extras:ex.filter(x=>x!='hollow'),invs:[],ad:{}}}};
const FL='fur legs lungs warm fangs milk',FR='fur runner lungs warm grazer milk',FG='fur legs lungs warm grazer milk',BW='feathers wings sacs warm beak hard',FI='scales fins gills cold fangs jelly',WH='blubber flippers lungs warm';
const REAL=[
 sp('Red kangaroo','desert','herbivore','pack',6,1.5,'fur hop lungs warm grazer pouch 2 night',{m:'endure',c:{main:'#c9713c',neck:'#d6824a',face:'#b8633a',belly:'#f6dcc0',legs:'#e0a878'}}),
 sp('Spider monkey','rainforest','omnivore','pack',5,.6,'fur climb lungs warm grazer milk 1 smart',{x:{tail:'grip',eyes:'front'},c:{main:'#4a2c22',neck:'#4a2c22',face:'#c98d6a',belly:'#d9a066',legs:'#2e1c18'}}),
 sp('Giant flying squirrel','rainforest','herbivore','pair',2,.45,'fur glide lungs warm grazer milk 1 night',{x:{tail:'bushy'},c:{main:'#b8431f',neck:'#c9502a',face:'#d9713c',belly:'#f6d9b0',legs:'#7a2a18'}}),
 sp('Lineated woodpecker','rainforest','carnivore','pair',2,.35,'feathers wings sacs warm chisel hard 1 hollow cushion',{c:{main:'#17171f',neck:'#17171f',face:'#f02d2d',belly:'#efe3c8',legs:'#6b6b74',hair:'#101016'},b:{fold:1}}),
 sp('Ground pangolin','savanna','carnivore','solo',1,.9,'plates claws lungs warm tongue milk 1',{x:{tail:'balance'},c:{main:'#a8743c',neck:'#a8743c',face:'#d9b08a',belly:'#e8c8a0',legs:'#7d5228',hair:'#8a5a2c'}}),
 sp('Octopus','ocean','carnivore','solo',2,.9,'moist arms gills cold beak jelly 1 camo ink smart',{bn:'cart',cls:'Mollusc',c:{main:'#e0553a',belly:'#ffd0b0',face:'#d94a34',legs:'#c23a30'}}),
 sp('Hedgehog','city','omnivore','solo',2,.25,'spines legs lungs warm fangs milk 0 night sleep',{c:{main:'#8a6a4c',neck:'#c9a37c',face:'#d9b48c',belly:'#ead2b0',legs:'#7a5a44',hair:'#4a3626'},b:{leg:.6,muz:1.1}}),
 sp('Dromedary camel','desert','herbivore','pack',5,3.2,FR+' 3 hump',{c:{main:'#d99a4e',neck:'#c98338',face:'#e2ad69',hair:'#8a5424',belly:'#ecc48c',legs:'#cf9550'},b:{up:-.02,fw:1.35,leg:1.05,ch:1.08,nr:.85}}),
 sp('Oryx','desert','herbivore','pack',8,2,FR+' 2 horns',{m:'lean',c:{main:'#e9ddc8',neck:'#d9c3a0',face:'#33272a',belly:'#ffffff',legs:'#3d2c2a',hair:'#3d2c2a'},b:{horn:'long',up:-.12,ch:1.1}}),
 sp('Fennec fox','desert','carnivore','pair',2,.6,'fur claws lungs warm fangs milk 1 ears night',{c:{main:'#f0bd72',neck:'#f6d29a',face:'#fbe6c4',belly:'#fff6e6',legs:'#e2a558',hair:'#c9853c'},b:{leg:1.15,muz:.8,ch:.85,bush:1}}),
 sp('Jerboa','desert','omnivore','pack',8,.15,'fur runner lungs warm grazer milk 0 ears hump',{c:{main:'#f0c078',face:'#f7d8a6',belly:'#ffffff',legs:'#f7dcb0',hair:'#3a2a24'},b:{leg:.62,up:-.4,muz:.6,ear:.6,nohump:1,paw:1,bush:.7}}),
 sp('Desert cobra','desert','carnivore','solo',1,1.8,'scales slither lungs cold fangs leathery 1 venom camo',{c:{main:'#c98a35',belly:'#f3dba4',face:'#8a5520',neck:'#a86c28'}}),
 sp('Vulture','desert','carnivore','pack',5,1,BW+' 1 hollow',{fly:14,c:{main:'#4a342c',neck:'#f0d9c4',face:'#e8635a',belly:'#6b4c3c',hair:'#2e201c',legs:'#d9b48a'}}),
 sp('Polar bear','arctic','carnivore','solo',1,2.7,FL+' 3',{m:'strong',c:{main:'#fff8e8',neck:'#fffaf0',face:'#fff6e0',belly:'#ffffff',legs:'#f4e8cf',hair:'#fffdf6'},b:{leg:.92,ch:1.22,lw:1.35,up:-.1,ear:.7,muz:1.1,tail:.2,head:.95}}),
 sp('Walrus','arctic','carnivore','pack',7,3.2,WH+' fangs milk 3 tusks',{m:'strong',c:{main:'#86604f',belly:'#b08a74',face:'#775143',legs:'#5e4136'},b:{tusk:1.2,muz:.6}}),
 sp('Reindeer','arctic','herbivore','pack',10,2.1,FR+' 2 horns',{m:'lean',c:{main:'#8a5a3a',neck:'#f4e9d8',face:'#6e452c',belly:'#f0e0c8',legs:'#4d3122',hair:'#fbf3e4'},hair:'mane',b:{horn:'antler',leg:.88,up:-.22,ch:1.1,ruff:.7}}),
 sp('Arctic wolf','arctic','carnivore','pack',6,1.7,FL+' 2',{c:{main:'#e8edf2',neck:'#ffffff',face:'#dbe3ea',belly:'#ffffff',legs:'#cfd8e0',hair:'#aab8c6'},b:{leg:1.12,ch:.95,bush:1.1,up:-.03}}),
 sp('Atlantic puffin','arctic','carnivore','pack',18,.45,BW+' 1 hollow',{c:{main:'#1c2230',neck:'#1c2230',face:'#ffffff',belly:'#ffffff',legs:'#ff6a2a',hair:'#141924'},b:{fold:1,head:1.2,nk:.55,beak:.8,beakc:'#ff6a2a'}}),
 sp('Ringed seal','arctic','carnivore','pack',6,1.5,WH+' fangs milk 2 whisk',{c:{main:'#8b97a8',belly:'#e4ebf2',face:'#7d8a9c',legs:'#66748a'},b:{muz:.7}}),
 sp('Arctic hare','arctic','herbivore','pack',7,.6,'fur runner lungs warm grazer milk 1',{c:{main:'#ffffff',neck:'#ffffff',face:'#f6f1ea',belly:'#ffffff',legs:'#eef2f6',hair:'#5a5560'},b:{leg:.55,up:-.42,ch:1,muz:.55,tail:.15,lw:1.2,ear:2.4,paw:1}}),
 sp('Snowy owl','arctic','carnivore','solo',1,.7,BW+' 1 hollow camo',{c:{main:'#ffffff',belly:'#ffffff',face:'#fdf6e8',neck:'#ffffff',hair:'#6b7280',legs:'#e8e0d0'},b:{fold:1,head:1.35,nk:.35}}),
 sp('Jaguar','rainforest','carnivore','solo',1,2.3,FL+' 3 camo',{m:'strong',pat:'spots',pc:'#2a1510',c:{main:'#ff9d2b',neck:'#ffa63c',face:'#ffb95c',belly:'#fff3df',legs:'#ffa846',hair:'#ffffff'},b:{leg:.88,ch:1.02,lw:1.14,head:1.15,muz:.85,nocamo:1,up:-.1}}),
 sp('Capybara','rainforest','herbivore','pack',6,1.2,FG+' 2',{c:{main:'#b8743a',neck:'#a86530',face:'#94562a',belly:'#d99a5c',legs:'#7d4824'},b:{leg:.72,ch:1.18,muz:1.05,tail:.1,up:-.12,me:1.25,ear:.8}}),
 sp('Scarlet macaw','rainforest','herbivore','pack',7,.9,BW+' 1 hollow',{fly:8,c:{main:'#f02a2a',neck:'#ff3b30',face:'#fff3e6',belly:'#ff5a2e',hair:'#1f6bff',legs:'#4d4d55'},pc:'#ffd21f',b:{macaw:1}}),
 sp('Toucan','rainforest','omnivore','pair',2,.65,BW+' 1 hollow',{c:{main:'#16161d',neck:'#fff4d6',face:'#1c1c26',belly:'#e9303a',hair:'#22222e',legs:'#4f86c6'},b:{fold:1,beak:1.7,beakc:'#ff9d1c'}}),
 sp('Green iguana','rainforest','herbivore','solo',2,1.6,'scales claws lungs cold grazer leathery 1 camo',{hair:'crest',c:{main:'#4cc23a',neck:'#7ed957',face:'#3aa84a',belly:'#c8f08a',legs:'#2f9444',hair:'#ff9f2f'}}),
 sp('Poison dart frog','rainforest','carnivore','pack',5,.06,'moist legs skin cold fangs jelly 0 poison',{c:{main:'#1c8cff',belly:'#46b4ff',face:'#1e78f0',legs:'#1540b0'},b:{blue:1}}),
 sp('Lion','savanna','carnivore','pack',5,2.6,FL+' 3',{m:'strong',hair:'mane',c:{main:'#e8a03c',neck:'#dc8f30',face:'#f5bf66',belly:'#f9dca6',legs:'#e5a448',hair:'#8a3a14'},b:{leg:.98,ch:1.05,lw:1.1,head:1.12,muz:.9,up:.04,tuft:1}}),
 sp('Spotted hyena','savanna','carnivore','pack',5,1.6,FL+' 2',{pat:'spots',pc:'#4a2f20',hair:'crest',c:{main:'#d8a867',neck:'#cf9a58',face:'#6b4a38',belly:'#e8c894',legs:'#a87848',hair:'#5a3a28'},b:{leg:1.05,ch:1.1,head:1.08,up:.05,ear:1.1}}),
 sp('Gazelle','savanna','herbivore','pack',14,1.3,FR+' 1 horns',{m:'lean',pat:'bands',pc:'#4a2616',c:{main:'#e88f3a',neck:'#f0a04e',face:'#ffdfae',belly:'#ffffff',legs:'#f3c083'},b:{ch:.88,lw:.85}}),
 sp('Plains zebra','savanna','herbivore','pack',11,2.4,FR+' 3',{pat:'stripes',pc:'#17141a',hair:'crest',c:{main:'#ffffff',neck:'#ffffff',face:'#fbf6ee',belly:'#ffffff',legs:'#ffffff',hair:'#17141a'},b:{leg:.9,ch:1.12,up:-.14,lw:1.15}}),
 sp('Giraffe','savanna','herbivore','pack',4,4.6,FR+' 3 valves',{x:{neck:'long',heart:'big'},pat:'patches',pc:'#a4501c',c:{main:'#ffd98f',neck:'#ffd98f',face:'#e9a552',belly:'#fff0cf',legs:'#ffe9bd',hair:'#8f4218'},hair:'crest',b:{leg:1.36,up:1.2,fw:.75,ch:.98,head:.86,ossi:1,lw:1.05}}),
 sp('African elephant','savanna','herbivore','pack',5,6.2,'fur pillar lungs warm trunk milk 4 ears tusks',{c:{main:'#8593b8',neck:'#7f8db2',face:'#93a1c4',belly:'#9fabc8',legs:'#7380a6'},b:{leg:1.16,ch:1.28,lw:.83,trunk:1,tusk:1.5,fan:1,head:1.3,skin:1,tail:.7}}),
 sp('Ostrich','savanna','omnivore','pack',5,2,'feathers runner sacs warm beak hard 2',{c:{main:'#22202a',neck:'#f2a29a',face:'#f0b0a4',belly:'#ffffff',legs:'#f2a08e',hair:'#ffffff'}}),
 sp('Blue whale','ocean','carnivore','pair',2,25,'blubber flippers blow warm filter milk 5',{c:{main:'#2f7fc4',belly:'#a9dcf5',face:'#3b8ed2',legs:'#246aa8'}}),
 sp('Great white shark','ocean','carnivore','solo',1,4.8,'scales fins gills cold fangs jelly 3',{m:'strong',cls:'Fish',c:{main:'#5b7f9c',belly:'#ffffff',face:'#557a98',legs:'#47687f'},b:{shark:1}}),
 sp('Bottlenose dolphin','ocean','carnivore','pack',7,2.8,'blubber flippers blow warm fangs milk 3 sonar',{c:{main:'#4f8fc0',belly:'#f2f8fc',face:'#5a9acb',legs:'#3a739f'},b:{slim:1}}),
 sp('Barracuda','ocean','carnivore','pack',9,1.4,FI+' 2',{c:{main:'#3fb0c4',belly:'#eafcff',face:'#2f95ad',legs:'#ffcf3d'},b:{thin:.62}}),
 sp('Yellow tang','ocean','herbivore','pack',34,.2,'scales fins gills cold grazer jelly 0',{c:{main:'#ffd60a',belly:'#fff06a',face:'#ffc400',legs:'#ffb300'},b:{tall:1.5}}),
 sp('Krill','ocean','herbivore','pack',60,.05,FI.replace('fangs','grazer')+' 0',{cls:'Crustacean (drawn as a small fish)',c:{main:'#ff7a6b',belly:'#ffb3a0',face:'#ff5f55',legs:'#ff9a86'},b:{thin:.6}}),
 sp('Sea turtle','ocean','herbivore','solo',2,1.2,'shell flippers lungs cold beak leathery 2 salt',{c:{main:'#2fa36b',belly:'#f3e7a8',face:'#59c48a',legs:'#268f7a',hair:'#8a5a2c'}}),
 sp('Sperm whale','deep','carnivore','pair',2,16,'blubber flippers blow warm fangs milk 5 sonar',{c:{main:'#5a6b86',belly:'#8fa2bd',face:'#64779a',legs:'#495871'},b:{sperm:1}}),
 sp('Anglerfish','deep','carnivore','solo',2,.9,'moist fins gills cold fangs jelly 1 glow camo',{c:{main:'#a8406a',belly:'#d9789a',face:'#8f3058',legs:'#e0689a'},b:{tall:1.2,jaw:1}}),
 sp('Lanternfish','deep','carnivore','pack',36,.15,FI+' 0 glow',{c:{main:'#4a7bd9',belly:'#8ff0ff',face:'#3a62b8',legs:'#7adfff'},b:{spark:1}}),
 sp('Crocodile','wetland','carnivore','pack',3,4.4,'scales legs lungs cold fangs leathery 3 camo',{m:'strong',c:{main:'#5f8f3a',belly:'#e6e29a',face:'#4f7d34',legs:'#4a7330'},b:{muz:1.55,ch:.95,ridge:1}}),
 sp('Hippopotamus','wetland','herbivore','pack',5,3.6,FG+' 3',{m:'strong',c:{main:'#8c6a7c',neck:'#8c6a7c',face:'#b07e8c',belly:'#d79a9e',legs:'#7a5c6e'},b:{leg:.68,ch:1.38,lw:1.35,muz:1.05,me:1.75,head:1.15,up:-.24,ear:.55,skin:1,tail:.2}}),
 sp('Flamingo','wetland','omnivore','pack',16,1.4,'feathers runner sacs warm beak hard 1',{c:{main:'#ff5f92',neck:'#ff7ba6',face:'#ff9dbb',belly:'#ff86ad',legs:'#ff6f86',hair:'#ff3f7d'},b:{thinleg:1,beakc:'#2a2230',longneck:1}}),
 sp('Bullfrog','wetland','carnivore','pack',5,.2,'moist legs skin cold fangs jelly 0 web camo',{c:{main:'#55b83a',belly:'#f4f0a0',face:'#6fd04a',legs:'#3f9834'}}),
 sp('Mallard duck','wetland','omnivore','pack',9,.6,BW+' 1 hollow web',{c:{main:'#a9835f',neck:'#0f8f5a',face:'#0c7a4d',belly:'#e6d8c4',hair:'#3a5fd0',legs:'#ff8c1f'},b:{fold:1,beakc:'#ffc21f',beak:.9}}),
 sp('Platypus','wetland','carnivore','solo',1,.5,'fur legs lungs warm beak leathery 1 web venom',{cls:'Mammal (it really does lay eggs)',c:{main:'#7a4a30',belly:'#d9a679',face:'#6b3f28',legs:'#4d2f22'},b:{leg:.5,up:-.2,beakc:'#4b5468'}}),
 sp('Street cow','city','herbivore','pack',3,2.4,FG+' 3 horns',{m:'lean',pat:'patches',pc:'#7a3d1e',c:{main:'#fff6e8',neck:'#fff1dc',face:'#fbe3c4',belly:'#ffffff',legs:'#f6e8d4'},b:{leg:1.05,ch:1.18,up:-.1,ear:1.3,muz:1.15,wither:1}}),
 sp('Street dog','city','omnivore','pack',5,1,FL+' 1',{c:{main:'#d98a3d',neck:'#e59c50',face:'#c9762c',belly:'#fff0da',legs:'#fff0da'},b:{leg:1.1,ch:.88,ear:1.2}}),
 sp('Pigeon','city','omnivore','pack',18,.33,BW+' 0 hollow',{c:{main:'#8fa3bd',neck:'#1fa08a',face:'#5f7390',belly:'#b9c7da',hair:'#3a4760',legs:'#ff5f6b'},b:{fold:1,beakc:'#3a3f4a',beak:.6}}),
 sp('Raccoon','city','omnivore','pair',2,.8,'fur claws lungs warm fangs milk 1 night smart',{pat:'plain',c:{main:'#8b919c',neck:'#a3a9b3',face:'#2b2b33',belly:'#d5d8de',legs:'#3a3a44',hair:'#e8ebf0'},b:{leg:1.05,bush:1.1}}),
 sp('Brown bat','city','carnivore','pack',8,.12,'fur wings lungs warm fangs milk 0 night sonar',{fly:7,c:{main:'#8a4f2c',belly:'#c98d5e',face:'#6b3a20',legs:'#3f2418'}})];

// Real species use their real diets (among the animals shown here).
const EATS={'Spider monkey':[],'Lineated woodpecker':[],'Ground pangolin':[],Octopus:['Krill'],Hedgehog:[],'Fennec fox':['Jerboa'],'Desert cobra':['Jerboa'],Vulture:['Dromedary camel','Oryx'],'Polar bear':['Ringed seal','Walrus','Reindeer'],Walrus:[],'Ringed seal':[],'Atlantic puffin':[],'Arctic wolf':['Reindeer','Arctic hare'],'Snowy owl':['Arctic hare','Atlantic puffin'],Jaguar:['Capybara','Spider monkey','Green iguana','Scarlet macaw'],Toucan:[],'Poison dart frog':[],Jerboa:[],Lion:['Plains zebra','Gazelle','Giraffe'],'Spotted hyena':['Gazelle','Plains zebra'],Ostrich:[],'Blue whale':['Krill'],'Great white shark':['Octopus','Bottlenose dolphin','Sea turtle','Barracuda'],'Bottlenose dolphin':['Barracuda','Yellow tang'],Barracuda:['Yellow tang'],'Sperm whale':['Anglerfish'],Anglerfish:['Lanternfish'],Lanternfish:[],Crocodile:['Flamingo','Mallard duck','Bullfrog','Hippopotamus'],Flamingo:[],Bullfrog:[],'Mallard duck':[],Platypus:[],'Street dog':['Pigeon'],Pigeon:[],Raccoon:['Pigeon'],'Brown bat':[]};
// Who eats whom. A hunter needs the right mouth, enough size, and prey it can break into.
const bulk=c=>c.a.size+(c.a.social=='pack'&&c.a.diet!='herbivore'?1:0)+(c.a.extras.includes('venom')?.5:0)-(c.a.size==0?.5:0)+(c.a.musc=='strong'?.3:0);
function eats(p,q){if(p.wild&&q.wild)return(EATS[p.name]||[]).includes(q.name);if(p.id&&p.id==q.id||p.a.diet=='herbivore'||!p.a.diet||!p.a.mouth||['grazer','trunk','sip'].includes(p.a.mouth)||p.a.mouth=='tongue'&&q.a.size>0)return false;if(p.a.mouth=='filter')return q.a.size==0&&!!BIOMES[p.home].sea;const x=q.a,e=k=>x.extras.includes(k);
 const tough=x.size-(x.size?0:.6)+(x.skin=='shell'?1.2:x.skin=='plates'?.9:x.skin=='spines'?.8:0)+(e('poison')?3:0)+(x.diet=='carnivore'&&x.size>=2?.9:0)+(e('horns')?.2:0)+(x.limbs=='wings'&&p.a.limbs!='wings'&&!BIOMES[p.home].sea&&p.a.size>2?1:0);
 return bulk(p)>=tough&&p.a.size-x.size<=3&&(p.a.diet=='carnivore'||x.size<p.a.size)}
// How often a hunter catches this prey: its speed and attack against the prey's speed and defence. Hunting in a group helps, and camouflage helps both sides.
function huntOdds(p,q){if(p.a.mouth=='filter')return 1;const a=power(p,assess(p.a,p.home)),b=power(q,assess(q.a,q.home)),h=(c,k)=>c.a.extras.includes(k);if(b.fly&&!a.fly&&!BIOMES[p.home].sea&&q.a.limbs=='wings')return .06;
 return Math.max(.05,Math.min(.92,.4+(a.spd-b.spd)*.085+(a.att-b.def)*.022+(p.a.social=='pack'?.07:0)+(h(p,'camo')?.07:0)-(h(q,'camo')?.09:0)-(h(q,'smart')?.04:0)))}
const inTen=v=>{const n=Math.max(1,Math.min(9,Math.round(v*10)));return`about ${n} in 10`};
const residents=id=>REAL.filter(r=>r.home==id);
function huntersOf(a,id){const q={a,home:id};return residents(id).filter(r=>eats(r,q)).map(r=>r.name)}
// 1 eats plants, higher numbers hunt those below them
function levels(list){const L=new Map(),lv=(c,d=0)=>{if(L.has(c.id))return L.get(c.id);if(d>6)return 1;if(c.a.diet=='herbivore'||!c.a.diet){L.set(c.id,1);return 1}const p=list.filter(q=>eats(c,q)&&!eats(q,c));const v=p.length?1+Math.max(...p.map(q=>lv(q,d+1))):2;L.set(c.id,Math.min(4,v));return L.get(c.id)};list.forEach(c=>lv(c));return L}
function nearest(a){
 const w={skin:3,limbs:3,breath:2,blood:2,mouth:2,birth:2,diet:2};let best=null;
 for(const r of REAL){let n=0;for(const k in w)if(a[k]&&a[k]==r.a[k])n+=w[k];n+=2-Math.abs(a.size-r.a.size)*.7;n+=a.extras.filter(x=>r.a.extras.includes(x)).length;if(!best||n>best.n)best={n,r}}
 return best.r.name}

// Enclosure: habitat first, then a fight played out blow by blow. ev drives the 3D scene.
function power(c,e){const a=c.a,h=k=>a.extras.includes(k),z=a.size;return{att:({fangs:4,beak:1.4,grazer:.8,crusher:3,chisel:2.8,trunk:1.6,sip:1.4,tongue:.6}[a.mouth]||.3)+(h('tusks')?1.8:0)+(h('volt')?1.5:0)+(a.tail=='club'?1.6:0)+({hop:1.2,climb:.8,arms:1.4,pillar:1}[a.limbs]||0)+(h('horns')?2.2:0)+(h('venom')?3:0)+(a.limbs=='claws'?1.2:0)+({strong:2,lean:-.6,sprint:1.3}[a.musc]||0)+z*2.6,def:(a.skin=='shell'?5:a.skin=='scales'?1.2:a.skin=='plates'?3.6:a.skin=='spines'?2.8:0)+({dense:1,hollow:-1}[a.bone]||0)+({strong:1.2}[a.musc]||0)+z*2.4,spd:e.s.move/20+({runner:1.6,hop:1.3,climb:.4,upright:.2}[a.limbs]||0)+({sprint:.9,endure:.4}[a.musc]||0)+({big:.4,small:-.4}[a.heart]||0)+(h('smart')?.6:0)+(h('night')||h('sonar')?.4:0)-z*.25,fly:a.limbs=='wings'&&e.s.move>=50}}
function cage(x,y,id){
 const log=[],ev=[],b=BIOMES[id],E=[x,y].map(c=>assess(c.a,id)),dead=[null,null],P=[x,y],hp=[100,100];let seed=0;for(const ch of x.name+y.name+id)seed=(seed*31+ch.charCodeAt(0))>>>0;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const say=(txt,type,by,o={})=>{log.push(txt);ev.push({type,by,txt,hp:[...hp],d:1.5,...o})};
 E.forEach((e,i)=>{const c=P[i];if(e.s.breath<25)dead[i]='couldn’t breathe here';else if(e.s.heat<25)dead[i]=b.t<0?'froze':'couldn’t cope with the temperature'});
 if(dead[0]||dead[1]){P.forEach((c,i)=>{if(dead[i]){hp[i]=0;say(`${c.name} ${dead[i]}.`,'fall',i,{d:2.2})}else say(`${c.name} copes with the ${b.name.toLowerCase()}.`,'idle',i)})}
 else{
  const p=[power(x,E[0]),power(y,E[1])],wants=i=>{const a=P[i].a;return(a.diet=='carnivore'||a.diet=='omnivore')&&['fangs','beak','crusher','chisel'].includes(a.mouth)&&a.size>=P[1-i].a.size-1&&a.size-P[1-i].a.size<=3},w=[wants(0),wants(1)];
  say(`${x.name} and ${y.name} notice each other.`,'circle',0,{d:2.6});
  if(!w[0]&&!w[1])say(P.every(c=>c.a.diet=='herbivore')?'Two plant eaters. They settle down and feed.':'Neither sees the other as food. They keep their distance.','graze',0,{d:3});
  else{
   let A=w[0]&&(!w[1]||p[0].att>=p[1].att)?0:1,D=1-A;const a=P[A],d=P[D],vs=p[A],vd=p[D];
   say(`${a.name} lowers its body and closes in.`,'stalk',A,{d:2.4});
   if(vd.fly&&!vs.fly){say(`${d.name} takes off before the first strike.`,'flyoff',D,{d:2.4});say(`${a.name} can’t reach it and gives up.`,'back',A)}
   else if(vd.fly&&vs.fly&&vd.spd>vs.spd){say(`Both take off, but ${d.name} is faster and escapes.`,'flyoff',D,{d:2.4})}
   else{
    const brave=vd.att>vs.att*.55;let over=false;
    for(let k=0;k<6&&!over;k++){
     const dodge=clamp01(.34+(vd.spd-vs.spd)*.09-k*.05);
     if(R()<dodge)say([`${a.name} lunges, and ${d.name} twists away.`,`${d.name} jumps clear just in time.`,`${a.name} snaps at empty air.`][k%3],'miss',A);
     else{const hit=Math.max(4,Math.min(70,((vs.att-vd.def*.72)*6+10+R()*8)*.5**Math.max(0,d.a.size-a.a.size)));hp[D]=Math.max(0,hp[D]-hit);say(d.a.skin=='shell'&&hit<14?`The bite slides off ${d.name}’s shell.`:d.a.skin=='spines'&&hit<14?`${a.name} gets a face full of quills.`:[`${a.name} strikes ${d.name} hard.`,`${a.name} gets a grip and drags ${d.name} sideways.`,`${a.name} knocks ${d.name} off balance.`][k%3],'hit',A,{big:hit>25});
      if(d.a.extras.includes('poison')){hp[A]=0;say(`${d.name} is poisonous. ${a.name} staggers back.`,'fall',A,{d:2.2});dead[A]='was poisoned by its own lunch';over=true;break}}
     if(hp[D]<=0){say(`${d.name} goes down.`,'fall',D,{d:2.4});dead[D]=`was beaten by ${a.name}`;over=true;break}
     if(brave){const hit=Math.max(3,Math.min(80,((vd.att-vs.def*.72)*6+6+R()*8)*1.8**Math.max(-2,d.a.size-a.a.size)));if(R()<clamp01(.62+(vd.spd-vs.spd)*.06)){hp[A]=Math.max(0,hp[A]-hit);say(d.a.extras.includes('horns')?`${d.name} drops its head and drives its horns forward.`:d.a.limbs=='hop'?`${d.name} leans back on its tail and kicks with both feet.`:d.a.tail=='club'?`${d.name} swings its club tail.`:d.a.mouth=='grazer'?`${d.name} turns and kicks.`:`${d.name} fights back.`,'hit',D,{big:hit>25})}
      if(hp[A]<=0){say(`${a.name} collapses.`,'fall',A,{d:2.4});dead[A]=`was beaten by ${d.name}`;over=true;break}
      if(hp[A]<32){say(`${a.name} has had enough and backs off.`,'back',A,{d:2.4});over=true;break}}
     else if(hp[D]<45&&vd.spd>vs.spd+.5){say(`${d.name} breaks free and outruns it.`,'run',D,{d:2.6});over=true;break}}
    if(!over)say(`${a.name} tires and gives up.`,'back',A,{d:2.4})}}}
 [0,1].forEach(i=>{if(!dead[i]&&E[i].s.food<25){dead[i]='starved';hp[i]=0;say(`Later, ${P[i].name} runs out of food.`,'fall',i,{d:2.2})}});
 const n=dead.filter(Boolean).length;return{log,ev,dead,hp,title:n==0?'Both survive':n==2?'Neither survives':`${P[dead[0]?1:0].name} survives`}}
const clamp01=x=>Math.max(.06,Math.min(.92,x));

// Anything read back from the shared world is rebuilt from known values only.
const HEX=/^#[0-9a-f]{6}$/i;
function clean(d){
 if(!d||!d.a||!BIOMES[d.home])return null;const a=blank();
 for(const k in SLOTS)if(k!='size'&&SLOTS[k][1][d.a[k]])a[k]=String(d.a[k]);
 a.size=Math.max(0,Math.min(5,Math.round(+d.a.size||0)));a.color=COLORS[d.a.color]?+d.a.color:0;
 a.extras=(Array.isArray(d.a.extras)?d.a.extras:[]).filter((x,i,l)=>EXTRAS[x]&&l.indexOf(x)==i);
 if(Array.isArray(d.a.extras)&&d.a.extras.includes('hollow'))a.bone='hollow';if(!a.musc)a.musc='balanced';if(!a.diet)a.diet=a.mouth=='grazer'?'herbivore':a.mouth=='fangs'?'carnivore':'omnivore';if(PATTERNS[d.a.pat])a.pat=String(d.a.pat);if(HAIR[d.a.hair])a.hair=String(d.a.hair);for(const k in REGIONS){const n=d.a.pal?.[k];if(Number.isInteger(n)&&COLORS[n]||HEX.test(n))a.pal[k]=n}if(HEX.test(d.a.pc))a.pc=d.a.pc;
 a.invs=(Array.isArray(d.a.invs)?d.a.invs:d.a.inv?[d.a.inv]:[]).slice(0,6).map(cleanInv);if(d.a.ad&&typeof d.a.ad=='object')for(const k in ADAPT)for(const o of ADAPT[k]){const n=Math.round(+d.a.ad[k+'.'+o[0]]||0);if(n>0&&hasTrait(a,k))a.ad[k+'.'+o[0]]=Math.min(ADMAX,n)}
 return{name:String(d.name||'Nameless').slice(0,28),home:d.home,a,at:+d.at||0}}
const LOOKS=['spikes','tentacles','crystal','flame','eye','wheel'];
function cleanInv(v){
 const fx={};let sum=0;for(const k in BARS){const n=Math.max(-20,Math.min(20,Math.round(+v?.fx?.[k]||0)));if(n){fx[k]=n;sum+=n}}
 if(!Object.values(fx).some(n=>n<0))fx.food=(fx.food||0)-12,sum=Object.values(fx).reduce((p,q)=>p+q,0);
 if(sum>8)for(const k in fx)if(fx[k]>0)fx[k]=Math.round(fx[k]*.6);
 return{name:String(v?.name||'Strange part').slice(0,32),fx,good:String(v?.good||'It helps a little.').slice(0,160),bad:String(v?.bad||'It gets in the way.').slice(0,160),look:LOOKS.includes(v?.look)?v.look:'crystal',lv:Math.max(0,Math.min(3,Math.round(+v?.lv||0)))}}
if(typeof module!='undefined')module.exports={eats,levels,residents,SLOTS,EXTRAS,BIOMES,BARS,REAL,blank,assess,classify,nearest,cage,clean,cleanInv};
