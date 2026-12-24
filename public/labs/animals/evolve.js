// Adaptation: a trait that has lived through a generation can be improved, one step per generation, up to three steps.
// Each entry: id, name, effect on the survival bars, body changes, fighting changes.
const ADMAX=3,ADK=[0,1,1.75,2.35];
const ADAPT={
 'limbs.wings':[['span','Wider wings',{move:8,food:-2},{wing:1.17}],['power','Stronger flight muscles',{move:5,def:5,food:-4},{ch:1.05},{spd:.7}]],
 'limbs.legs':[['long','Longer legs',{move:7,food:-2},{leg:1.08},{spd:.5}],['thick','Stronger legs',{def:6,move:2,food:-3},{lw:1.12},{att:.5,def:.6}]],
 'limbs.runner':[['stride','Longer stride',{move:7,def:3,food:-3},{leg:1.08},{spd:.8}],['hoof','Harder feet',{move:4,def:4},{lw:1.06},{att:.5}]],
 'limbs.claws':[['claw','Longer claws',{def:6,food:3,move:-2},{claw:1.45},{att:.9}],['dig','Stronger forelimbs',{move:6,food:-2},{lw:1.12},{def:.4}]],
 'limbs.fins':[['tail','Bigger tail fin',{move:7,food:-2},{fin:1.16},{spd:.7}],['steer','Finer steering',{move:4,def:4},{fin:1.06},{spd:.4}]],
 'limbs.flippers':[['long','Longer flippers',{move:7,food:-2},{fin:1.14},{spd:.6}],['push','Stronger stroke',{move:5,def:3,food:-3},{ch:1.05},{spd:.5}]],
 'limbs.slither':[['coil','Stronger coils',{def:6,food:3},{ch:1.12},{att:.7}],['grip','Gripping belly scales',{move:8},{},{spd:.5}]],
 'limbs.hop':[['spring','Springier tendons',{move:7,food:2},{},{spd:.8}],['kick','Stronger kick',{def:7,food:-2},{lw:1.08},{att:1}]],
 'limbs.upright':[['arch','Arched feet',{move:8},{},{spd:.6}],['hand','Finer hands',{food:6,def:3},{},{att:.5}]],
 'limbs.climb':[['reach','Longer arms',{move:7,food:-1},{arm:1.12},{spd:.4}],['hold','Stronger grip',{move:4,def:4},{},{att:.7}]],
 'limbs.glide':[['wide','Wider gliding skin',{move:8,food:-1},{mem:1.18},{spd:.6}]],
 'limbs.pillar':[['wide','Wider feet',{move:7},{lw:1.06}],['stomp','Heavier stomp',{def:7,food:-2},{lw:1.05},{att:1}]],
 'limbs.six':[['quick','Quicker steps',{move:7,food:-1},{},{spd:.7}],['hook','Hooked feet',{move:4,def:4},{claw:1.3},{att:.5}]],
 'limbs.arms':[['long','Longer arms',{move:5,food:4},{arm:1.12},{att:.5}],['suck','Stronger suckers',{food:5,def:4},{},{att:.8}]],
 'neck.long':[['more','Even longer neck',{food:7,move:-2},{nl:1.16}],['bone','Hollowed neck bones',{move:6},{}]],'neck.short':[['pow','Stronger neck muscles',{def:6},{},{att:.5}]],
 'tail.balance':[['whip','Whip-thin tip',{def:5,move:3},{tl:1.12},{att:.5}]],'tail.grip':[['pad','Bare gripping pad',{move:7},{}]],'tail.club':[['knob','Heavier club',{def:8,move:-2},{club:1.2},{att:1}]],'tail.bushy':[['fluff','Fluffier tail',b=>({heat:b.t<0?7:b.t>0?-4:3,move:2}),{bu:1.15}]],
 'heart.big':[['wall','Thicker heart walls',{move:7,food:-2},{},{spd:.5}]],'heart.small':[['slow','Even slower beat',{food:7,move:-1},{}]],
 'eyes.front':[['deep','Sharper depth vision',{food:6},{},{att:.4}]],'eyes.stalk':[['tall','Taller stalks',{def:6},{stk:1.25}]],'eyes.none':[['ear','Sharper hearing and touch',{def:6,food:3},{}]],
 'skin.spines':[['long','Longer quills',{def:8,move:-1},{ql:1.25},{def:.9}]],'skin.plates':[['thick','Thicker plates',{def:8,move:-2},{pt:1.12},{def:1}],['joint','Looser joints',{move:7},{}]],
 'breath.blow':[['quick','Faster breaths',{breath:8},{}],['store','Oxygen stored in muscle',{breath:5,move:4},{}]],
 'mouth.tongue':[['long','Longer tongue',{food:8},{tg:1.25}]],'mouth.trunk':[['tip','Finer trunk tip',{food:8},{}]],'mouth.crusher':[['molar','Broader molars',{food:7,def:2},{me:1.06},{att:.8}]],'mouth.chisel':[['self','Self-sharpening tip',{food:7,def:2},{beak:1.12},{att:.9}]],'mouth.sip':[['numb','Numbing spit',{food:8},{}]],
 'birth.pouch':[['deep','Deeper pouch',{young:9,move:-1},{}],['care','Longer time in the pouch',{young:6,def:3},{}]],
 'musc.sprint':[['pow','Faster launch',{move:6,def:3,food:-3},{lw:1.05},{att:.6,spd:.6}]],'musc.endure':[['last','Endless stamina',{move:7,food:1},{},{spd:.6}]],'bone.cart':[['stiff','Stiffened cartilage',{move:4,def:5},{},{def:.6}]],
 'extras.tusks':[['long','Longer tusks',{def:8,food:-1},{tusk:1.2},{att:.9}]],'extras.volt':[['volt','Higher voltage',{def:8,food:-2},{},{att:1.1}]],'extras.ink':[['thick','Thicker ink',{def:8},{}]],'extras.whisk':[['long','Longer whiskers',{food:6,def:2},{wk:1.25}]],'extras.pits':[['fine','Finer heat sense',{food:7},{},{att:.4}]],'extras.cheeks':[['big','Roomier cheeks',{food:7},{chk:1.15}]],'extras.valves':[['more','More valves',{breath:7},{}]],'extras.cushion':[['foam','Spongier bone',{def:7},{},{def:.7}]],'extras.frill':[['wide','Wider frill',{def:8,food:-1},{fr:1.18}]],'extras.pads':[['wide','Wider pads',{move:7},{pd:1.15}]],
 'skin.fur':[['under','Thicker undercoat',b=>({heat:b.t<0?9:b.t>0?-7:4}),{fur:1.35}],['oil','Oily outer hair',{breath:5,move:3},{}]],
 'skin.moist':[['mucus','Thicker mucus',{breath:9,food:-2},{}],['toxin','Bitter skin',{def:8,food:-2},{},{def:.5}]],
 'skin.scales':[['plate','Thicker scales',{def:8,move:-2},{},{def:.9}],['seal','Sealed scales',{breath:8},{}]],
 'skin.shell':[['dome','Taller dome',{def:8,move:-3},{dome:1.14},{def:1}],['light','Lighter shell',{move:8,def:-2},{},{spd:.6}]],
 'skin.feathers':[['down','Thicker down',b=>({heat:b.t<0?9:b.t>0?-6:4}),{ch:1.04}],['stiff','Stiffer flight feathers',{move:7},{wing:1.05},{spd:.4}]],
 'skin.blubber':[['fat','Deeper blubber',b=>({heat:b.t<0?9:b.t>0?-8:4,food:4,move:-2}),{ch:1.07},{def:.5}],['sleek','Sleeker outline',{move:7},{ch:.96},{spd:.5}]],
 'breath.gills':[['fil','More gill filaments',{breath:9,food:-1},{}],['salt','Better salt control',{breath:5,heat:3},{}]],
 'breath.skin':[['vein','Denser blood vessels',{breath:9,def:-1},{}],['fold','Folded skin',{breath:6,food:2},{}]],
 'breath.lungs':[['big','Bigger lungs',{breath:8,move:2,food:-1},{ch:1.04}],['store','Oxygen stored in muscle',{breath:5,move:4},{}]],
 'breath.sacs':[['more','Larger air sacs',{breath:7,move:3},{ch:1.03}],['cool','Cooling through the sacs',b=>({breath:3,heat:b.t>0?8:-3}),{}]],
 'blood.warm':[['save','Slower resting metabolism',{food:8,heat:-2},{}],['vent','Finer heat control',{heat:8,food:-1},{}]],
 'blood.cold':[['bask','Faster warming in the sun',b=>({heat:b.sea?3:8}),{}],['low','Even lower energy use',{food:7,move:-2},{}]],
 'mouth.grazer':[['tall','Taller teeth',{food:8},{muz:1.05}],['gut','Longer chewing time',{food:5,def:2},{}]],
 'mouth.fangs':[['long','Longer fangs',{food:4,def:5},{tooth:1.5},{att:1}],['jaw','Stronger bite',{food:5,def:3},{me:1.1},{att:1.2}]],
 'mouth.beak':[['sharp','Sharper beak',{food:5,def:4},{beak:1.14},{att:.8}],['probe','Longer beak',{food:8},{beak:1.2}]],
 'mouth.filter':[['fine','Finer plates',{food:8},{}],['gulp','Bigger gulp',{food:6,move:-1},{me:1.08}]],
 'birth.jelly':[['more','More eggs',{young:9,food:-2},{}],['guard','Guarding the eggs',{young:6,def:2},{}]],
 'birth.leathery':[['more','More eggs',{young:9,food:-2},{}],['bury','Deeper nests',{young:6,heat:2},{}]],
 'birth.hard':[['more','Bigger clutch',{young:9,food:-2},{}],['nest','Better nests',{young:6,heat:2},{}]],
 'birth.milk':[['rich','Richer milk',{young:9,food:-3},{}],['care','Longer parental care',{young:6,def:3},{}]],
 'musc.lean':[['last','More stamina',{move:7},{},{spd:.6}]],'musc.balanced':[['last','More stamina',{move:6},{},{spd:.5}],['pow','More power',{def:6,food:-2},{lw:1.05},{att:.6}]],'musc.strong':[['pow','More power',{def:7,food:-3},{lw:1.08},{att:1}]],
 'bone.hollow':[['strut','Internal struts',{def:6},{},{def:.6}]],'bone.solid':[['joint','Smoother joints',{move:6},{},{spd:.4}]],'bone.dense':[['mass','Thicker bone',{def:7,move:-2},{lw:1.07},{def:.8}]],
 'diet.herbivore':[['gut','Longer gut',{food:8,move:-1},{ch:1.05}]],'diet.carnivore':[['acid','Stronger stomach acid',{food:8},{}]],'diet.omnivore':[['mix','Broader tastes',{food:8},{}]],
 'social.solo':[['sense','Sharper senses',{def:7},{},{spd:.4}]],'social.pair':[['bond','Stronger bond',{young:7,def:2},{}]],'social.pack':[['call','Better alarm calls',{def:7},{}],['team','Closer teamwork',{food:5,def:3},{},{att:.4}]],
 'extras.ears':[['big','Even bigger ears',b=>({heat:b.t>0?8:-4,def:3}),{ear:1.2}]],'extras.hump':[['big','Bigger fat store',{food:6,breath:3},{hump:1.25}]],'extras.venom':[['pot','Stronger venom',{def:8,food:-2},{},{att:1.2}]],
 'extras.camo':[['fine','Finer camouflage',{def:8},{}]],'extras.night':[['wide','Wider pupils',{def:4,food:5},{eye:1.13},{spd:.3}]],'extras.antifreeze':[['more','More antifreeze',b=>({heat:b.t<0?8:0,food:-1}),{}]],
 'extras.sweat':[['more','More sweat glands',b=>({heat:b.t>0?8:-3,breath:-1}),{}]],'extras.sleep':[['deep','Deeper sleep',{food:7},{}]],'extras.horns':[['long','Longer horns',{def:8,food:-1},{horns:1.22},{att:.9}]],
 'extras.sonar':[['focus','Sharper echo',{food:6,def:3},{},{spd:.3}]],'extras.web':[['wide','Wider webbing',{move:7},{}]],'extras.salt':[['big','Bigger salt glands',{breath:8},{}]],
 'extras.glow':[['bright','Brighter lure',{food:8,def:-1},{}]],'extras.smart':[['more','More folded brain',{def:5,food:4},{},{spd:.6}]],'extras.poison':[['strong','Stronger poison',{def:8},{},{def:.8}]]};
const hasTrait=(a,k)=>{const[s,v]=k.split('.');return s=='extras'?a.extras.includes(v):a[s]==v};
const traitName=k=>{const[s,v]=k.split('.');return s=='extras'?EXTRAS[v]:SLOTS[s][1][v]};
const adFx=(o,b)=>typeof o[2]=='function'?o[2](b):o[2];
// every improvement the animal currently carries: [option, level, trait]
function adaptions(a){const l=[];for(const id in a.ad||{}){const i=id.lastIndexOf('.'),k=id.slice(0,i),o=ADAPT[k]?.find(x=>x[0]==id.slice(i+1));if(o&&a.ad[id]>0&&hasTrait(a,k))l.push([o,Math.min(ADMAX,a.ad[id]),k])}return l}
function adaptRules(a,b,add){for(const[o,l]of adaptions(a)){const f=adFx(o,b);for(const k in f)add(k,f[k]*ADK[l],f[k]>0?`${o[1]} pay${/s$/.test(o[1])?'':'s'} off.`:`${o[1]} come${/s$/.test(o[1])?'':'s'} at a cost.`,'Balance it by improving something else.')}}
function adaptBody(a){const b={...(a.b||{})};for(const[o,l]of adaptions(a))for(const k in o[3]||{})b[k]=(b[k]||1)*(1+(o[3][k]-1)*ADK[l]);return b}
function adaptFight(a){const s={att:0,def:0,spd:0};for(const[o,l]of adaptions(a))for(const k in o[4]||{})s[k]+=o[4][k]*ADK[l];return s}
// an invented part grows better with each generation too
const invFx=v=>{const l=v.lv||0,f={};for(const k in v.fx)f[k]=Math.round(v.fx[k]*(v.fx[k]>0?1+.35*l:1-.2*l));return f};

// Rules for the newer parts. Many come in chains: one fix makes the next problem.
function partRules(a,id,b,add,has,sea,sz){
 const L=a.limbs,land=!sea,wood=['rainforest','savanna','city'].includes(id),dark=['deep','desert'].includes(id),big=sz>=2,flat=['desert','savanna','arctic'].includes(id);
 // weight, bones and muscles
 if(a.bone=='cart')sea?add('move',9,'Its bendy skeleton saves weight in the water.'):add('move',big?-26:-4,big?'Its cartilage bends under its own weight.':'Its soft skeleton gives a weak push-off.','Solid bones hold a body up on land.');
 if(a.musc=='sprint'){add('move',9,'It bursts away in an instant.');add('food',-6,'Explosive muscles tire fast and need feeding.','Tireless muscles use far less.')}
 if(a.musc=='endure'){add('move',6,'It can keep going all day.');add('food',2,'It walks prey and water down slowly.');add('def',-3,'It has no sudden burst of speed.','Another way to escape.')}
 // limbs
 if(L=='arms'){if(sea){add('move',18,'Its arms push, grip and jet it along.');add('food',7,'Suckers pull prey out of cracks.')}else add('move',id=='wetland'?-12:-38,'Without water to hold them up, its arms just flop.','Arms this soft belong in the sea.')}
 if(land){
  if(L=='hop'){add('move',flat?22:9,'It covers huge distances in single bounds.');add('food',5,'Its tendons store each landing for the next jump.');add('def',7,'It is hard to catch and kicks hard.');if(sz>=3)add('move',-34,'Its legs snap when it lands.','Something this heavy can’t hop. Shrink it, or use pillar legs.')}
  if(L=='upright'){add('move',flat?15:9,'It strides along on two legs and sees over the grass.');add('def',-7,'Standing up leaves its belly open.','Venom, brains or armour make up for it.');if(['milk'].includes(a.birth))add('young',-7,'Its narrow hips make birth difficult.','A pouch or eggs avoid the problem.');if(has('smart')){add('food',11,'Its hands are free, so it makes tools.');add('def',8,'It throws things at anything that attacks.')}if(has('sweat')&&b.t>0)add('food',7,'It jogs after prey until the prey overheats.');if(sz>=4)add('move',-28,'Two legs can’t carry all that weight.','Four pillar legs.')}
  if(L=='climb'){add('move',{rainforest:25,city:16,arctic:2,desert:4}[id]??9,'Gripping hands take it anywhere it can climb.');add('food',4,'It picks its food with care.');if(sz>=3)add('move',-22,'Branches break under it.','Climbers stay small.')}
  if(L=='glide'){add('move',sz>=2?-24:wood?22:5,sz>=2?'It is too heavy to glide, so it just falls.':wood?'It glides from tree to tree.':'There is nothing tall to glide from.','Gliders are small and need trees or buildings.');if(sz<2&&wood)add('def',12,'It leaps out of reach.')}
  if(L=='pillar'){add('move',sz>=4?24:sz==3?10:3,sz>=4?'Straight pillar legs carry the weight with ease.':'Pillar legs are built for much bigger bodies.','Lighter legs, or a bigger body.');add('def',4,'It can stamp on attackers.')}
  if(L=='six'){add('move',sz>=2?-24:19,sz>=2?'Six thin legs buckle under a body this big.':'Three feet are always on the ground, so it never topples.','Six legs suit small bodies.');if(['rainforest','desert'].includes(id)&&sz<2)add('move',4,'It scuttles over anything.')}
  if(sz==4&&['runner','claws','six'].includes(L))add('move',-16,'Its thin legs snap under several tonnes.','Pillar legs hold up giants.');
 }
 // the long-neck chain: heart, then valves, then weight
 if(a.neck=='long'){
  if(sea)add('move',-9,'Its long neck drags in the water.','Swimmers do better with a short neck.');
  else{const t=['savanna','rainforest','city'].includes(id)&&a.diet!='carnivore';add('food',t?14:3,t?'It reaches leaves nothing else can.':'It can snatch food without moving.');add('def',4,'It sees danger from far away.');
   if(big){if(a.heart!='big')add('move',-28,'Its heart can’t push blood up that neck, so it faints.','It needs an oversized heart.');if(a.heart=='big'&&!has('valves'))add('breath',-20,'It lowers its head to drink, and the rush of blood knocks it out.','Neck blood valves control the pressure.')}
   if(sz>=4&&L!='pillar')add('move',-12,'The extra weight in front is too much for its legs.','Pillar legs.')}
 }else{if(has('valves'))add('food',-2,'Its neck valves have nothing to do.','Remove them, or grow a long neck.')}
 if(a.neck=='short'){sea?add('move',6,'A short neck keeps it streamlined.'):b.t<0?add('heat',4,'A short neck loses less heat.'):0;add('def',4,'Its throat is hard to reach.');add('food',sea?0:-3,'It has to kneel or crouch to reach the ground.','A longer neck.')}
 // tail
 const T=a.tail,quick=['runner','climb','hop','claws','glide'].includes(L);
 if(T=='none'){add('food',3,'It has no tail to feed.');add('move',quick?-8:sea?-6:0,'With no tail it can’t balance or steer.','Any longer tail helps.')}
 if(T=='balance'){add('move',quick?8:3,'Its long tail balances every turn.');add('food',-2,'A long tail takes feeding.')}
 if(T=='grip')add('move',id=='rainforest'?13:wood?4:-2,wood?'Its tail works as a fifth hand.':'There is nothing for its tail to grip.','Gripping tails suit trees.');
 if(T=='club'){add('def',12,'One swing of its tail breaks bones.');add('move',sea?-9:-5,'It drags a heavy club behind it.','A lighter tail.')}
 if(T=='bushy'){add('heat',b.t<0?7:b.t>1?-5:0,b.t<0?'It wraps itself in its tail to sleep.':'Its bushy tail traps heat.','A thinner tail.');add('move',sea?-5:3,sea?'Its bushy tail soaks up water.':'Its tail steadies each jump.','A thinner tail.')}
 // heart
 if(a.heart=='big'){add('move',6,'A big heart feeds its muscles.');add('food',-7,'An oversized heart never stops burning energy.','Only long necks and athletes need one.')}
 if(a.heart=='small'){add('food',8,'Its slow heartbeat hardly uses any energy.');add('move',-9,'It tires within seconds.','An ordinary heart.')}
 // eyes
 const senses=has('sonar')||has('whisk')||has('pits')||has('volt')&&sea;
 if(a.eyes=='front'){add('food',a.diet=='herbivore'?0:7,'It judges the distance to its prey exactly.');add('def',-5,'It can’t see behind itself.','Eyes on the sides see almost all the way round.');if(L=='climb'||L=='glide')add('move',5,'It never misjudges a branch.')}
 if(a.eyes=='stalk'){add('def',8,'Nothing sneaks up on eyes this high.');add('move',-3,'Its eye stalks catch on things.','Eyes set in the skull.')}
 if(a.eyes=='none'){add('food',6,'It spends nothing on eyes.');if(!senses){add('def',id=='deep'?-4:-18,'It is blind and has no other sense to replace sight.','Echolocation, whiskers or heat pits.');add('food',id=='deep'?-3:-12,'It can’t find its food.','Give it another way to sense.')}}
 // skin, breath and young
 if(a.skin=='spines')add('def',19,'Nothing wants a mouthful of quills.');
 if(a.skin=='plates'){add('def',20,'It rolls into an armoured ball.');add('move',-7,'Its plates weigh it down.','A lighter skin.');add('heat',b.t<0?-6:0,'Its plates hold no warmth.','Fur, feathers or blubber.')}
 if(a.breath=='blow'){sea?add('breath',14,'Its blowhole works like a snorkel, so it breathes without lifting its head.'):add('breath',b.wet>=2?14:8,'A blowhole works on land, but dust gets in.','Ordinary lungs.')}
 if(a.birth=='pouch')a.blood=='warm'?sea?add('young',-26,'Its young drown in the pouch.','Live birth works at sea.'):add('young',19,'Its young grow safely in the pouch.'):add('young',-30,'A cold body can’t keep the pouch warm.','Warm blood.');
 // mouths
 const M=a.mouth,meat=a.diet&&a.diet!='herbivore';
 if(M=='tongue'&&land)add('food',['rainforest','savanna','wetland'].includes(id)?sz>=4?2:11:3,'It laps up thousands of insects or drops of nectar.');
 if(M=='trunk'){add('food',sz>=3?8:-5,sz>=3?'Its trunk picks leaves without kneeling.':'A trunk is too much muscle for a small head.','A bigger body, or a simpler mouth.');add('breath',land?5:3,'It uses its trunk to drink and to snorkel.')}
 if(M=='crusher')add('food',['ocean','wetland','arctic'].includes(id)?11:1,['ocean','wetland','arctic'].includes(id)?'It cracks open shellfish.':'There is little here that needs crushing.');
 if(M=='chisel'){add('food',id=='rainforest'?15:wood?7:-9,wood?'It drills insects out of wood.':'There is no wood to drill.','A chisel beak needs trees.');if(!has('cushion'))add('def',-22,'Every peck rattles its brain.','A shock-absorbing skull.')}
 if(M=='sip')add('food',sz>=2?-26:9,sz>=2?'It can’t sip enough to feed a body this big.':'It pierces and sips a rich meal.','Shrink it.');
 // extras
 const X=(k,bar,d,t,h)=>has(k)&&add(bar,d,t,h||'Remove it, or make up for it elsewhere.');
 X('tusks','def',9,'Its tusks can lift an attacker off the ground.');X('tusks','food',3,'It digs up roots and water with its tusks.');
 X('volt','def',sea||id=='wetland'?16:5,sea||id=='wetland'?'It stuns anything that touches it.':'Dry air weakens its shocks.');X('volt','food',sea&&meat?7:-3,sea?'It senses the electric field of hidden prey.':'Charging its organ costs energy.');
 X('ink','def',sea?14:-1,sea?'It vanishes behind a cloud of ink.':'Ink is no use in air.');
 X('whisk','food',dark||sea||id=='arctic'?9:5,'Its whiskers feel food it can’t see.');X('whisk','def',2,'It feels the air move.');
 X('pits','food',meat&&a.blood?(b.t<0?12:8):-2,meat?'It sees the warmth of its prey.':'It has no warm prey to look for.');
 X('cheeks','food',a.diet=='carnivore'?-1:9,'It carries a meal home in its cheeks.');
 X('cushion','def',4,'Its spongy skull shrugs off knocks.');
 X('frill','def',10,'It opens its frill and looks twice the size.');X('frill','heat',b.t>0?4:b.t<0?-5:0,b.t>0?'Blood in the frill sheds heat.':'Its frill leaks heat.');
 X('pads','move',sea?-3:flat||id=='wetland'?11:3,sea?'Padded feet are dead weight in water.':'Its wide feet don’t sink in.')}
// Turns the newer parts into settings for the anatomy builder, which works from the original set.
function bodyOf(a){
 if(a.norm)return a;const b=adaptBody(a),n={...a,ad:{},b,norm:1},set=(k,v)=>{b[k]=(b[k]??1)*v},own=b.up==null&&b.longneck==null&&b.nk==null;
 if(own&&a.neck!='normal'&&a.neck){b.neck=a.neck=='long'?(b.nl||1):-1}
 if(a.tail&&a.tail!='plain')b.tk=a.tail;b.eyes=a.eyes||'side';b.heart=a.heart||'normal';
 const L=a.limbs;if(L=='climb'){n.limbs='legs';b.climb=1;set('lw',.8);set('leg',1.16);set('muz',.62);set('head',1.12);set('ch',.86);if(own&&b.neck==null){b.up=.1;b.fw=.62;b.nr=.9}}else if(L=='glide'){n.limbs='legs';b.glide=1;set('lw',.85)}else if(L=='pillar'){n.limbs='legs';b.pil=1;set('lw',1.45);set('leg',1.08)}else if(L=='six'){n.limbs='legs';b.six=1}else if(L=='hop'||L=='upright')b.stand=L;
 if(a.skin=='spines'){n.skin='fur';b.quill=b.ql||1}if(a.skin=='plates'){n.skin='scales';b.plate=b.pt||1}
 const M=a.mouth;if(M=='trunk'){n.mouth='grazer';b.trunk=1}else if(M=='crusher'){n.mouth='grazer';set('me',1.35);set('muz',.85)}else if(M=='chisel'){n.mouth='beak';set('beak',1.35);b.beakc=b.beakc||'#5a5a62'}else if(M=='tongue'){n.mouth='grazer';set('muz',1.5);set('me',.72);b.tongue=b.tg||1}else if(M=='sip'){n.mouth='grazer';set('muz',.7);set('me',.7);b.sip=1}
 if(a.breath=='blow'){n.breath='lungs';b.blow=1}if(a.bone=='cart')n.bone='solid';if(a.musc=='sprint')n.musc='strong';if(a.musc=='endure')n.musc='lean';
 if(a.extras.includes('tusks')&&!(a.b||{}).tusk)b.tusk=(b.tusk||1);for(const[k,q]of[['cheeks','chk'],['frill','fr'],['pads','pd'],['whisk','wk']])if(a.extras.includes(k))b[q]=b[q]||1;
 return n}
