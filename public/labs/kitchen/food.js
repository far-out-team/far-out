/* The kitchen's brain. It has no pictures in it, so it can be tested on its own.
   Bowl: a list of items. Each item is {k: id, t: [things done to it], s: [seasonings cooked in], made: {...} for mixtures}.
   Every step gives the bowl a name. An action that makes no sense (chopping milk) is refused by why() and changes nothing.
   To add an ingredient: one line in ING. To add a dish: one line in DISHES. */
// id: [name, colour, shape, tags]. Tags: v veg, m meat or fish, s sweet, l liquid, f flour or grain, d dairy, z seasoning, u fruit, h hot, n nut
const ING={water:['Water','#8fd8f0','liquid','lw'],milk:['Milk','#fffaf0','liquid','ld'],potato:['Potato','#d9b06a','lump','v'],onion:['Onion','#c56a9a','lump','v'],tomato:['Tomato','#e8412f','ball','v'],rice:['Rice','#fff8e6','grain','f'],lentils:['Lentils','#f0a63a','grain','f'],flour:['Flour','#f7ead2','powder','f'],besan:['Chickpea flour','#f2cf5e','powder','f'],suji:['Semolina','#f3dfa8','powder','f'],
 egg:['Egg','#fff3e0','egg','d'],chicken:['Chicken','#f2b8a0','lump','m'],fish:['Fish','#8fb4cc','fish','m'],paneer:['Fresh cheese','#fff6e0','cube','d'],cheese:['Cheese','#ffc83a','wedge','d'],butter:['Butter','#ffe07a','cube','dz'],curd:['Yogurt','#fffdf5','liquid','ld'],cream:['Cream','#fff6e6','liquid','ld'],bread:['Bread','#e0a860','loaf','f'],noodles:['Noodles','#f6d88a','noodle','f'],
 peas:['Peas','#6fc24a','grain','v'],spinach:['Spinach','#3f9a3f','leaf','v'],cauliflower:['Cauliflower','#fbf3dc','floret','v'],carrot:['Carrot','#f58a2c','stick','v'],cabbage:['Cabbage','#a8dc8a','leaf','v'],mushroom:['Mushroom','#d8c0a8','shroom','v'],corn:['Corn','#ffd23a','grain','v'],chilli:['Chilli','#e02a24','stick','hz'],ginger:['Ginger','#d8b47a','lump','z'],garlic:['Garlic','#f8efdc','lump','z'],
 lemon:['Lemon','#f8e23a','ball','uz'],banana:['Banana','#ffe14a','stick','us'],mango:['Mango','#ffab2a','ball','us'],apple:['Apple','#e2433a','ball','us'],strawberry:['Strawberry','#f03a50','ball','us'],coconut:['Coconut','#fffaf2','lump','n'],peanuts:['Peanuts','#d09a5a','grain','n'],chocolate:['Chocolate','#6a3620','cube','s'],sugar:['Sugar','#ffffff','powder','sz'],salt:['Salt','#ffffff','powder','z'],spice:['Spice mix','#d8621e','powder','z'],tea:['Tea leaves','#5a3420','powder','z'],coffee:['Coffee','#4a2814','powder','z']};
// id: [button, past tense, what it does]
const ACT={cut:['Chop','Chopped'],mash:['Mash','Mashed'],mix:['Mix or knead','Mixed'],roll:['Roll or shape','Shaped'],stack:['Put together','Stacked'],blend:['Blend','Blended'],boil:['Boil','Boiled'],steam:['Steam','Steamed'],fry:['Pan fry','Pan-fried'],deep:['Deep fry','Deep-fried'],bake:['Bake','Baked'],grill:['Grill','Grilled'],freeze:['Freeze','Frozen'],rest:['Leave overnight','Day-old']};
const HOT=['fry','deep','bake','grill'];
/* Dishes: name | what must be in the bowl | action | shape, colour | note
   what: id, id:done/done (must have been done to it), id? (may also be there), a+b (either). Water, salt, masala, butter, garlic, ginger and chilli never get in the way. */
const DISHES=`
French fries|potato:boil/roll,water?|deep|sticks,#f6c24a|The classic. Boiled first, so they stay fluffy inside.
French fries|potato:boil/cut|deep|sticks,#f6c24a|Crisp outside, soft inside.
French fries|potato:cut|deep|sticks,#f6c24a|Straight into the oil. Salt them while they are hot.
Mashed potato|potato:boil|mash|mound,#f6e0a0|Smooth, soft, and ready to become something else.
Aloo tikki|potato:boil/mash,peas?,onion?|fry|patty,#d8923a|A crisp potato patty. Street food royalty.
Aloo tikki|mashed-potato,peas?,onion?|fry|patty,#d8923a|A crisp potato patty. Street food royalty.
Potato croquettes|mashed-potato,cheese?|deep|balls,#dc9a3e|Golden little barrels of mash.
Baked potato|potato|bake|lump,#c08a4a|Crisp jacket, soft middle.
Potato chips|potato:cut|bake|flat,#f0c050|Thin and noisy.
Jeera aloo|potato:cut,spice|fry|chunks,#e8b03a|Dry, spiced and gone in minutes.
Aloo gobi|potato,cauliflower,spice?,onion?,tomato?|fry|chunks,#e8b84a|A home-style favourite.
Aloo matar|potato,peas,tomato?,onion?|boil|curry,#d8702a|Potatoes and peas in gravy.
Boiled egg|egg|boil|egg,#fff6e6|Seven minutes for a soft middle.
Fried egg|egg|fry|friedegg,#ffc83a|Sunny side up.
Beaten egg|egg|mix|bowl,#ffd45a|Ready for a pan.
Omelette|beaten-egg|fry|flat,#f8c84a|Fold it if you are brave.
Masala omelette|beaten-egg,onion,tomato?,chilli?|fry|flat,#f0b83a|Now it has opinions.
Egg bhurji|egg,onion,tomato?|fry|mound,#f2b83c|Scrambled, spiced, best at 2 am.
Cheese omelette|beaten-egg,cheese|fry|flat,#ffd04a|It stretches.
French toast|bread,egg,milk?,sugar?|fry|slices,#e0a04a|Breakfast that thinks it is dessert.
French toast|bread,beaten-egg,milk?,sugar?|fry|slices,#e0a04a|Breakfast that thinks it is dessert.
Egg fried rice|cooked-rice,egg,onion?,peas?,carrot?|fry|grain,#f6e09a|Yesterday’s rice makes it better.
Egg curry|boiled-egg,tomato,onion?|boil|curry,#c8481e|Bring bread.
Cooked rice|rice,water|boil|grain,#ffffff|Fluffy. The start of a hundred dinners.
Fried rice|cooked-rice,peas+carrot+cabbage+onion|fry|grain,#f4dc9a|Loud pan, fast hands.
Curd rice|cooked-rice,curd|mix|bowl,#fffaf0|Cool, calm, comforting.
Lemon rice|cooked-rice,lemon,peanuts?|fry|grain,#ffe45a|Bright and sharp.
Khichdi|rice,lentils,water|boil|bowl,#f0c84a|The meal that forgives everything.
Matar pulao|rice,peas,water,onion?|boil|grain,#f0f0c8|Green jewels in white rice.
Chicken biryani|rice,chicken,spice,water?,onion?,curd?|boil+bake|grain,#f0b040|Friendships have ended over the right way to do this.
Chicken biryani|cooked-rice,chicken,spice,onion?,curd?|bake+steam|grain,#f0b040|Sealed and slow cooked. Proper.
Veg biryani|rice,carrot+peas+cauliflower+potato,spice,water?|bake|grain,#f0b84a|Some will say it is pulao. Ignore them.
Sushi|cooked-rice,fish|roll|balls,#ffb0a0|Neat, cold and clean.
Kheer|rice,milk,sugar|boil|bowl,#fff4e0|Slow rice pudding. Worth the stirring.
Dal|lentils,water,tomato?,onion?|boil|bowl,#f0b030|Yellow, warm, dependable.
Dal tadka|dal,onion?,garlic?,butter?|fry|bowl,#e89a24|The sizzle is the best part.
Dal chawal|dal,cooked-rice|stack|bowl,#f4c860|The answer to a long day.
Dal chawal|dal-tadka,cooked-rice|stack|bowl,#f4c860|The answer to a long day.
Idli batter|rice,lentils,water?|blend|bowl,#fff6e2|Let it sit overnight and it rises.
Fermented batter|idli-batter|rest|bowl,#fffaf0|Bubbly, sour and alive.
Idli|idli-batter|steam|discs,#ffffff|Soft white clouds.
Idli|fermented-batter|steam|discs,#ffffff|Soft white clouds. The overnight wait paid off.
Dosa|idli-batter|fry|roll,#e8a84a|Thin and crisp.
Dosa|fermented-batter|fry|roll,#e8a84a|Thin, crisp and properly sour.
Uttapam|fermented-batter,onion,tomato?|fry|flat,#ecc27a|A dosa that grew up thick.
Masala dosa|dosa,mashed-potato|stack|roll,#e09a3a|The one people cross cities for.
Masala dosa|dosa,potato:boil|stack|roll,#e09a3a|The one people cross cities for.
Vada batter|lentils|blend|bowl,#f4d890|Thick enough to hold a hole.
Medu vada|vada-batter|deep|rings,#c98434|Crisp ring, soft heart.
Dahi vada|medu-vada,curd|stack|bowl,#fff2dc|Soaked and cool.
Dough|flour,water|mix|dough,#f2dcb4|The most useful lump in the kitchen.
Raw roti|dough|roll|disc,#f0d8ac|Round is a goal, not a rule.
Roti|raw-roti|fry+grill|disc,#e0b070|It puffed. Well done.
Puri|raw-roti|deep|balls,#e6a63e|A golden balloon.
Papdi|raw-pasta|deep|flat,#e0a848|Crunchy, for chaat.
Naan|dough|grill|disc,#e8bc7a|Blistered over the flames.
Naan|dough,curd|bake+grill|disc,#e8bc7a|Soft, thanks to the yogurt.
Butter naan|naan,butter|stack|disc,#f0c468|Do not count these.
Garlic naan|naan,garlic|stack|disc,#eec27a|Nobody will sit near you. Worth it.
Puri aloo|puri,potato:boil|stack|plate,#e8a83a|Sunday morning.
Pani puri|puri,potato+mashed-potato,water,chilli?,spice?|stack|balls,#cfae4a|One bite. No talking.
Stuffed roti|dough,mashed-potato|roll|disc,#ecd09a|Raw aloo paratha. Now it needs a pan.
Stuffed roti|dough,potato:boil|roll|disc,#ecd09a|Raw aloo paratha. Now it needs a pan.
Aloo paratha|stuffed-roti|fry|disc,#d8983c|Add butter. More than that.
Paneer paratha|dough,paneer|fry|disc,#e0a850|Hidden treasure.
Gobi paratha|dough,cauliflower|fry|disc,#e0a850|Good reason to eat cauliflower.
Raw samosa|dough,potato+mashed-potato,peas?|stack|cones,#f0d8ac|Folded and ready for the oil.
Samosa|raw-samosa|deep|cones,#d8902e|Three corners, no survivors.
Samosa|dough,potato+mashed-potato,peas?|deep|cones,#d8902e|Three corners, no survivors.
Raw momos|dough,cabbage+chicken+paneer+carrot|stack|balls,#f8ecd4|Pinched shut by hand.
Momos|raw-momos|steam|balls,#fdf4e2|Hot sauce is not optional.
Momos|dough,cabbage+chicken+paneer|steam|balls,#fdf4e2|Hot sauce is not optional.
Fried momos|raw-momos|deep+fry|balls,#dc9a40|Crunch, then steam.
Fried momos|momos|deep+fry|balls,#dc9a40|Crunch, then steam.
Pizza|dough,tomato,cheese,mushroom?,onion?,chicken?,paneer?,corn?|bake|pizza,#f0a030|Everyone is suddenly your friend.
Pizza|raw-roti,tomato,cheese,mushroom?,onion?,chicken?,paneer?,corn?|bake|pizza,#f0a030|Thin crust. Very smart.
Hawaiian argument|dough,tomato,cheese,mango+banana+apple+strawberry|bake|pizza,#ffb83a|Fruit on pizza. The committee is still in session.
Raw pasta|raw-roti|cut|noodle,#f4dc9a|Ribbons of dough.
Pasta|raw-pasta,water?|boil|noodle,#f8e0a0|Al dente, if you hurry.
Red sauce pasta|pasta,tomato|fry+boil|noodle,#e04a2a|Simple and loud.
White sauce pasta|pasta,cheese+cream+milk|fry+boil|noodle,#fff0cc|Creamy trouble.
Loaf of bread|dough|bake+rest|loaf,#d89a4a|Smells like a good decision.
Boiled noodles|noodles,water?|boil|noodle,#f8e0a0|Two minutes. Allegedly.
Masala noodles|noodles,water,spice|boil|noodle,#f0b840|Hostel dinner. Hostel breakfast too.
Masala noodles|boiled-noodles,spice|boil+fry|noodle,#f0b840|Hostel dinner. Hostel breakfast too.
Hakka noodles|boiled-noodles,cabbage+carrot+onion|fry|noodle,#d89a3a|High flame, long shadow.
Egg noodles|boiled-noodles,egg|fry|noodle,#ecb84a|Fast and filling.
Pakora batter|besan,water|mix|bowl,#f2cc50|Coat anything. Truly, anything.
Onion pakora|pakora-batter,onion|deep|balls,#d8882c|It is raining somewhere.
Aloo pakora|pakora-batter,potato|deep|discs,#dc9434|Best with chai.
Paneer pakora|pakora-batter,paneer|deep|cubes,#e09a34|Soft inside a crunch.
Mirchi bhajji|pakora-batter,chilli!|deep|sticks,#c87a24|Brave.
Batata vada|pakora-batter,mashed-potato|deep|balls,#dc9430|All it needs now is a bun.
Vada pav|batata-vada,bread|stack|burger,#dc9430|Mumbai in one hand.
Bread pakora|pakora-batter,bread,potato?|deep|slices,#d88a2c|Canteen legend.
Besan chilla|pakora-batter,onion?,tomato?|fry|flat,#ecb840|A savoury pancake.
Dhokla|pakora-batter,curd?|steam|cubes,#ffdc4a|Spongy and sunny.
Kadhi|pakora-batter,curd|boil|bowl,#f8d860|Tangy yellow comfort.
Besan laddoo|besan,sugar,butter?|roll|balls,#e8a83a|You cannot eat only one.
Upma|suji,water,onion?,peas?,carrot?|boil|mound,#f6e4b0|Loved or feared.
Suji halwa|suji,sugar,butter?,water?|fry|mound,#e8b060|Warm, golden, instant.
Rava idli|suji,curd|steam|discs,#fff4d8|Idli in a hurry.
Paneer|milk,lemon|boil|cube,#fff8e8|Milk splits, magic happens.
Paneer tikka|paneer,curd?,spice?,onion?|grill|skewer,#e8862e|Smoky at the edges.
Palak paneer|paneer,spinach,onion?|boil+fry|curry,#4a9a3a|Green and good.
Matar paneer|paneer,peas,tomato?,onion?|boil+fry|curry,#d8662a|Wedding season.
Paneer butter masala|paneer,tomato,butter!+cream+milk|boil+fry|curry,#f07a34|Order extra naan.
Chilli paneer|paneer,chilli!,onion?|fry|cubes,#d8421e|Indo-Chinese glory.
Curd|milk,curd|rest|bowl,#fffef8|Yesterday’s spoonful makes today’s bowl.
Sour milk|milk|rest|bowl,#f6f0d8|Well. It was milk.
Butter|cream|blend|cube,#ffe07a|Keep going past whipped.
Whipped cream|cream,sugar|blend|mound,#fffaf2|A small cloud.
Grilled chicken|chicken|grill|lump,#c8782e|Lines on both sides.
Tandoori chicken|chicken,curd,spice?|grill+bake|lump,#d8461e|Red, smoky, gone.
Fried chicken|chicken,flour,egg?|deep|lump,#d08a30|The crunch is audible.
Butter chicken|chicken,tomato,butter!+cream|boil+fry|curry,#f07a34|Do not wear white.
Chicken curry|chicken,onion,tomato?|boil+fry|curry,#c04a1c|Sunday lunch.
Chicken soup|chicken,water|boil|bowl,#f0cc80|Cures most things.
Chicken patty|chicken:cut+mash|fry|patty,#c07a34|Half a burger.
Chicken burger|chicken-patty,bread,cheese?,tomato?,onion?|stack|burger,#c07a34|Two hands needed.
Aloo tikki burger|aloo-tikki,bread,cheese?,tomato?,onion?|stack|burger,#d8923a|The people’s burger.
Fish curry|fish,coconut+tomato,onion?|boil|curry,#d86a24|Tastes of the coast.
Fish fry|fish|fry|fish,#d0883a|Crisp skin.
Battered fish|fish,pakora-batter|deep|fish,#e0a040|One friend short of a classic.
Fish and chips|battered-fish,french-fries|stack|plate,#e6b04a|Needs a rainy pier.
Toast|bread|grill|slices,#c98a44|A small, perfect thing.
Butter toast|toast,butter|stack|topped,#e0a850|A small, perfect thing, improved.
Veg sandwich|bread,tomato,onion?,cheese?|stack|sandwich,#8cc860|Cut it in triangles.
Cheese sandwich|bread,cheese|stack|sandwich,#ffc83a|Reliable.
Grilled cheese|bread,cheese,tomato?,onion?|grill+fry|sandwich,#e0a040|The pull is everything.
Grilled cheese|cheese-sandwich|grill+fry|sandwich,#e0a040|The pull is everything.
Egg sandwich|bread,boiled-egg+fried-egg+omelette|stack|sandwich,#ffd45a|Train journey food.
Peanut butter|peanuts|blend|bowl,#c08a4a|Crunchy or smooth is your choice.
Peanut butter toast|toast,peanut-butter,banana?|stack|topped,#c08a4a|Gym approved.
Chikki|peanuts,sugar|fry+boil|cubes,#c07828|Sticks to your teeth and your heart.
Popcorn|corn|fry|mound,#fff4d0|Pick a film.
Bhutta|corn,lemon?,spice?|grill|stick,#f0b020|Rain, coal, lemon, salt.
Tomato soup|tomato,water?,cream?|boil|bowl,#e0401e|Needs a grilled cheese beside it.
Tomato ketchup|tomato,sugar|boil|bowl,#d02a14|Goes with everything, says everyone.
Mushroom soup|mushroom,milk+cream+water|boil|bowl,#d8c4a0|Earthy and quiet.
Coconut chutney|coconut,chilli?|blend|bowl,#f8fcf0|Idli’s best friend.
Idli chutney|idli,coconut-chutney|stack|plate,#ffffff|Breakfast, solved.
Raita|curd,onion+tomato+carrot|mix|bowl,#fff2ec|Puts out fires.
Salad|tomato,onion,lemon?,carrot?,cabbage?|mix|mound,#e05a4a|Crunch with good intentions.
Coleslaw|cabbage,cream+curd,carrot?|mix|mound,#eaf4cc|Every picnic has one.
Tea|tea,water|boil|cup,#b8602a|Plain and honest.
Chai|tea,milk,water?,sugar?|boil|cup,#d09a5e|The day may now begin.
Masala chai|tea,milk,spice!+ginger!,water?,sugar?|boil|cup,#c88a4c|The day may now begin, properly.
Lemon tea|tea,water,lemon,sugar?|boil|cup,#d8842a|Clears the head.
Chai pakora|chai+masala-chai,onion-pakora|stack|plate,#d8882c|Rain is legally required.
Black coffee|coffee,water|boil|cup,#3a1c0c|For exams.
Hot coffee|coffee,milk,water?,sugar?|boil|cup,#b8845a|For people who sit exams.
Cold coffee|coffee,milk,sugar?|blend|glass,#c89a70|Long glass, short nap.
Hot chocolate|chocolate,milk,sugar?|boil|cup,#7a4424|Blanket not included.
Chocolate shake|chocolate,milk,sugar?|blend|glass,#8a5432|Loud straw noises.
Mango lassi|mango,curd,sugar?|blend|glass,#ffb83a|Summer in a glass.
Sweet lassi|curd,sugar,water?|blend|glass,#fffaf0|Thick enough to stand a spoon in.
Chaas|curd,water|blend|glass,#fbf8ee|After every heavy lunch.
Mango shake|mango,milk,sugar?|blend|glass,#ffbe4a|Hides the evidence of six mangoes.
Banana shake|banana,milk,sugar?|blend|glass,#fff0b0|Breakfast through a straw.
Strawberry shake|strawberry,milk,sugar?|blend|glass,#ff9ab0|Pink on purpose.
Nimbu pani|lemon,water,sugar?|mix+blend|glass,#f8f4b0|Survives any May afternoon.
Ice|water|freeze|cubes,#cfeeff|You made hard water.
Lemon ice pop|nimbu-pani|freeze|pop,#f4f08a|Sour face guaranteed.
Mango juice|mango,water|blend|glass,#ffa82a|Straight from the tree, nearly.
Mango ice pop|mango-juice|freeze|pop,#ffa82a|Drips on everything.
Kulfi|milk,sugar|freeze|pop,#fff0d0|Slow to melt, quick to vanish.
Ice cream|cream,sugar|freeze|scoops,#fff6e8|Vanilla in spirit.
Mango ice cream|cream,mango,sugar?|freeze|scoops,#ffc04a|Worth the brain freeze.
Chocolate ice cream|cream,chocolate,sugar?|freeze|scoops,#7a4226|Worth the brain freeze.
Strawberry ice cream|cream,strawberry,sugar?|freeze|scoops,#ffa0b4|Worth the brain freeze.
Fruit salad|mango+banana+apple+strawberry,banana+apple+strawberry|mix|mound,#ff9a5a|Dessert that lets you feel good.
Fruit custard|fruit-salad,milk+cream|mix|bowl,#ffe8a8|Every aunt’s party trick.
Caramel|sugar|fry|bowl,#b8621a|Ten seconds from burnt.
Rasgulla|paneer,sugar,water|boil|balls,#ffffff|Squeaky, sweet, white.
Gulab jamun|milk,flour,sugar|deep|balls,#8a3a14|Warm, soaked, dangerous.
Jalebi batter|flour,sugar,water|mix|bowl,#fbeec8|Get your squiggles ready.
Jalebi|jalebi-batter|deep|spiral,#f58a1c|No two are the same.
Jalebi|flour,sugar,water|deep|spiral,#f58a1c|No two are the same.
Carrot halwa|carrot,milk,sugar|boil+fry|mound,#e8662a|Winter’s finest hour.
Coconut laddoo|coconut,sugar,milk?|roll|balls,#fffaf2|Snowballs you can eat.
Barfi|milk,sugar,butter?|fry|cubes,#fff0d4|Cut it in diamonds.
Cake batter|flour,sugar,egg,milk?,butter?|mix|bowl,#f8e4a8|Someone always licks the spoon.
Cake|cake-batter|bake|cake,#e0a860|Somebody’s birthday, somewhere.
Cake|flour,sugar,egg,milk?,butter?|bake|cake,#e0a860|Somebody’s birthday, somewhere.
Chocolate cake|cake-batter,chocolate|bake|cake,#5a2c18|Now it is a celebration.
Chocolate cake|flour,sugar,egg,chocolate,milk?|bake|cake,#5a2c18|Now it is a celebration.
Strawberry cake|cake,strawberry,cream?|stack|cake,#ff9ab0|Too pretty to cut. Cut it.
Pancake batter|flour,milk,egg?|mix|bowl,#f8e8c0|Small lumps are fine.
Pancakes|pancake-batter|fry|stackd,#e0a24c|Stack them high.
Pancakes|cake-batter|fry|stackd,#e0a24c|Stack them high.
Waffles|pancake-batter|grill|slices,#dc9c44|Pancakes with pockets.
Cookies|flour,sugar,butter!|bake|discs,#d89a4c|Best at the edges.
Chocolate cookies|flour,sugar,chocolate|bake|discs,#8a5030|Best in the middle.
Apple pie|dough,apple,sugar?|bake|pizza,#d8943c|Leave it on a windowsill.
Apple shake|apple,milk,sugar?|blend|glass,#f8e6b8|Apple and milk, whizzed until smooth.
Apple juice|apple,water|blend|glass,#f0c860|Pressed, poured, gone.
Strawberry juice|strawberry,water|blend|glass,#f0526a|Bright red and a little sharp.
Tomato juice|tomato,water|blend|glass,#e0482a|A salad you can drink.
Carrot juice|carrot,water|blend|glass,#f58a2c|Your eyes say thank you.
Banana lassi|banana,curd,sugar?|blend|glass,#fff0c0|Breakfast in a hurry.
Strawberry lassi|strawberry,curd,sugar?|blend|glass,#ffaabc|Pink, cold and tangy.
Apple jam|apple,sugar,water?|boil|bowl,#d8903a|Slow bubbles. Do not touch, it is lava.
Strawberry jam|strawberry,sugar,water?|boil|bowl,#d0243c|Summer, saved in a jar.
Jam toast|toast,strawberry-jam+apple-jam|stack|topped,#d0243c|It always lands jam side down.
Apple cake|cake-batter,apple|bake|cake,#e0a860|Soft, with sweet bits hiding inside.
Banana pancakes|pancake-batter,banana|fry|stackd,#e8b45a|A lazy Sunday, in layers.
Baked apple|apple,sugar?|bake|apple,#b8562a|A pie that skipped the pie.
Vegetable soup|carrot,peas+cabbage+potato+corn,water,onion?,tomato?|boil|bowl,#f0a850|Everything in the drawer, made kind.
Chocolate banana|banana,chocolate|freeze+stack|pop,#5a2c18|A very good idea.
Gnocchi|mashed-potato,flour|boil|balls,#f6e2a8|Little pillows. They float when they are ready.
Mac and cheese|pasta,cheese,milk?|bake|noodle,#ffc440|Golden on top, molten below.
Lasagne|raw-pasta+pasta,tomato,cheese,chicken?,spinach?,milk?|bake|cubes,#e0602e|Layers all the way down.
Minestrone|raw-pasta+pasta,tomato,carrot+peas+cabbage,onion?|boil|bowl,#d8542a|Soup that is also dinner.
Ramen|noodles+boiled-noodles,egg+boiled-egg,mushroom?,chicken?|boil|bowl,#e8b060|Slurping is polite here.
Chicken noodle soup|noodles+boiled-noodles,chicken,carrot?,onion?|boil|bowl,#f0cc70|A blanket you can eat.
Paella|rice,fish,tomato?,peas?,onion?|boil|grain,#f0a83a|The crust at the bottom is the prize.
Mushroom risotto|rice,mushroom,cheese?,onion?,cream?|boil|bowl,#ecdcb4|Stir. Keep stirring.
Tacos|roti,chicken+fish,cabbage?,tomato?,onion?,cheese?,lemon?|stack|roll,#e8b04a|Tilt your head, not the taco.
Burrito|roti,cooked-rice,chicken+cheese,tomato?,corn?,onion?|stack|roll,#ecd09a|A sleeping bag full of dinner.
Quesadilla|roti,cheese,chicken?,corn?,onion?|fry+grill|disc,#f0b84a|Mostly cheese. Correctly.
Shepherd’s pie|mashed-potato,chicken,peas?,carrot?,onion?|bake|mound,#d89a4a|A roof made of mash.
Quiche|dough,egg+beaten-egg,cheese?,spinach?,mushroom?,cream?|bake|pizza,#f0c050|Breakfast in a crust.
Bruschetta|toast,tomato,onion?|stack|topped,#e0452c|Eat it before it goes soft.
Garlic bread|bread,garlic!,butter!|bake+grill|slices,#e8b850|Nobody ever has just one.
Croissants|dough,butter!|bake|cones,#dc9c48|Flakes on everything you own.
Doughnuts|dough,sugar|deep|rings,#d8903c|The hole is the healthy part.
Spring rolls|dough+raw-roti,cabbage+carrot,mushroom?,noodles?|deep|sticks,#d8943a|Crackle, then steam.
Onion rings|onion,flour|deep|rings,#e0a03c|Wear them first.
Chicken nuggets|chicken:cut,flour,egg?|deep|balls,#d8963a|Shaped like nothing in nature.
Fish cakes|mashed-potato,fish,onion?|fry|patty,#d89a48|The sea, but crispy.
Scrambled eggs|beaten-egg+egg,milk+cream|fry|mound,#ffd860|Take them off early.
Corn chowder|corn,milk+cream,potato?,onion?|boil|bowl,#f8dc80|Thick, sweet and warm.
Fondue|cheese,milk+cream|boil|bowl,#ffc83c|Drop your bread, wash the dishes.
Crepes|pancake-batter,sugar,lemon?|fry|roll,#ecc070|Thin enough to read through.
Banana bread|cake-batter,banana|bake|loaf,#b8783a|A rescue mission for old bananas.
Cheesecake|cheese,sugar,egg?,cream?,strawberry?|bake|cake,#f8e4a0|Neither cheese nor cake. Perfect.
Brownies|flour,sugar,chocolate,butter!,egg?|bake|cubes,#4a2414|Everybody wants the corner.
`.trim().split('\n').map(l=>{const[n,w,a,look,note]=l.split('|'),[shape,col]=look.split(',');return{id:slug(n),n,need:w.split(',').map(p=>{const opt=p.endsWith('?');p=p.replace('?','');const any=p.split(':')[0].split('+').map(x=>x.replace('!','')),must=p.includes('!'),done=p.includes(':')?p.split(':')[1].split('/').map(x=>x.split('+')):[];return{any,done,opt,must}}),act:a.split('+'),shape,col,note}});
function slug(n){return n.toLowerCase().replace(/[^a-z]+/g,'-')}
const DISH={};
// What each dish is called on screen: id: [name, note]. The id never changes, because recipe books are saved by id.
const TITLE={"aloo-tikki":["Potato cakes","A crisp potato patty. Never enough of them."],"jeera-aloo":["Spiced potatoes"],"aloo-gobi":["Potato and cauliflower fry","A home-style favourite."],"aloo-matar":["Potato and pea stew"],"masala-omelette":["Loaded omelette"],"egg-bhurji":["Eggs with onions","Scrambled, savoury, best at 2 am."],"curd-rice":["Yogurt rice"],"khichdi":["Rice and lentil porridge"],"matar-pulao":["Pea pilaf"],"chicken-biryani":["Spiced chicken and rice"],"veg-biryani":["Spiced vegetable rice","A whole garden in one pot."],"kheer":["Rice pudding","Slow and creamy. Worth the stirring."],"dal":["Lentil soup"],"dal-tadka":["Garlic lentils"],"dal-chawal":["Lentils and rice"],"idli-batter":["Rice batter"],"idli":["Steamed rice cakes"],"dosa":["Crisp rice crepe"],"uttapam":["Thick rice pancake","A crepe that grew up thick."],"masala-dosa":["Potato-filled crepe","The one people cross cities for."],"vada-batter":["Lentil batter"],"medu-vada":["Lentil doughnuts"],"dahi-vada":["Lentil doughnuts in yogurt"],"raw-roti":["Rolled dough"],"roti":["Flatbread"],"puri":["Puffed bread"],"papdi":["Crackers","Crunchy, and gone by the handful."],"naan":["Naan"],"puri-aloo":["Puffed bread with potatoes"],"pani-puri":["Crispy water bites"],"stuffed-roti":["Raw stuffed flatbread","Potato hiding in dough. Now it needs a pan."],"aloo-paratha":["Potato flatbread"],"paneer-paratha":["Cheese-stuffed flatbread"],"gobi-paratha":["Cauliflower flatbread"],"raw-momos":["Raw dumplings"],"momos":["Steamed dumplings"],"fried-momos":["Fried dumplings"],"masala-noodles":["Spicy noodles","Student dinner. Student breakfast too."],"hakka-noodles":["Stir-fried noodles"],"pakora-batter":["Fritter batter"],"onion-pakora":["Onion fritters","Rainy day food."],"aloo-pakora":["Potato fritters","Best with a hot drink."],"paneer-pakora":["Fried cheese bites"],"mirchi-bhajji":["Chilli fritters"],"batata-vada":["Fried potato balls"],"vada-pav":["Potato ball burger","A whole lunch in one hand."],"bread-pakora":["Battered bread","Canteen legend."],"besan-chilla":["Chickpea pancake"],"dhokla":["Steamed chickpea sponge"],"kadhi":["Chickpea yogurt soup"],"besan-laddoo":["Chickpea fudge balls"],"upma":["Savoury semolina"],"suji-halwa":["Semolina pudding"],"rava-idli":["Steamed semolina cakes","Rice cakes in a hurry."],"paneer":["Fresh cheese"],"paneer-tikka":["Grilled cheese skewers"],"palak-paneer":["Creamed spinach with cheese"],"matar-paneer":["Peas and cheese in sauce","Better the next day."],"paneer-butter-masala":["Cheese in tomato cream sauce","Bring extra bread."],"chilli-paneer":["Chilli cheese stir-fry","Sticky, hot and gone."],"curd":["Yogurt"],"tandoori-chicken":["Smoky red chicken"],"aloo-tikki-burger":["Potato cake burger"],"chikki":["Peanut brittle"],"bhutta":["Corn on the cob","Smoke, lemon, salt."],"coconut-chutney":["Coconut dip","Rice cakes love this."],"idli-chutney":["Rice cakes with coconut dip"],"raita":["Yogurt salad"],"tea":["Black tea"],"chai":["Milk tea"],"masala-chai":["Spiced milk tea"],"chai-pakora":["Tea and fritters","Best with rain on the window."],"mango-lassi":["Mango yogurt smoothie"],"banana-lassi":["Banana yogurt smoothie"],"strawberry-lassi":["Strawberry yogurt smoothie"],"sweet-lassi":["Sweet yogurt drink"],"chaas":["Yogurt drink"],"nimbu-pani":["Lemonade","Survives any summer afternoon."],"kulfi":["Milk ice pop"],"fruit-custard":["Fruit and cream","Every party table has one."],"rasgulla":["Cheese balls in syrup"],"gulab-jamun":["Syrup doughnut balls"],"jalebi-batter":["Swirl batter"],"jalebi":["Crispy syrup swirls"],"carrot-halwa":["Sweet carrot pudding"],"coconut-laddoo":["Coconut snowballs"],"barfi":["Milk fudge"]};
const NAMED={};for(const d of DISHES){const x=TITLE[d.id];if(x){d.n=x[0];d.note=x[1]||d.note}DISH[d.id]=DISH[d.id]||d;NAMED[slug(d.n)]=DISH[d.id]}
// Seasonings: allowed in any dish without changing it
const FREE=['water','salt','spice','butter','garlic','ginger','chilli'];
const low=s=>s.charAt(0).toLowerCase()+s.slice(1),cap=s=>s.charAt(0).toUpperCase()+s.slice(1),listOf=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const tagOf=d=>[...new Set(d.need.filter(x=>!x.opt).flatMap(x=>ING[x.any[0]]?ING[x.any[0]][3].split(''):[]))].filter(x=>!'wzl'.includes(x)).join('')+(['cup','glass','bowl'].includes(d.shape)?'l':'');
const info=it=>{if(it.made)return it.made;if(ING[it.k]){const[n,c,s,t]=ING[it.k];return{n,col:c,shape:s,tags:t}}const d=DISH[it.k];return{n:d.n,col:d.col,shape:d.shape,tags:tagOf(d),note:d.note,dish:true}};
/* ---- What state is it in? This decides what can be done to it.
   solid, pieces, small (peas, nuts), grain, powder, egg (raw), liquid, paste (smooth), mash, batter, dough, wet (a bowl of cooked food) */
const FORM={egg:'egg',peas:'small',corn:'small',peanuts:'small',strawberry:'small',curd:'liquid',butter:'solid',paneer:'solid','beaten-egg':'egg','mashed-potato':'mash','dough':'dough','raw-roti':'dough','stuffed-roti':'dough','whipped-cream':'paste','peanut-butter':'paste','coconut-chutney':'paste','tomato-ketchup':'paste','apple-jam':'paste','strawberry-jam':'paste',caramel:'liquid','cooked-rice':'grain','sour-milk':'liquid'};
const form=it=>{if(it.t.includes('freeze'))return'solid';if(it.t.includes('mash'))return'mash';if(!it.made&&['chocolate','butter'].includes(it.k)&&it.t.some(x=>['boil','fry','bake','steam','grill'].includes(x)))return'paste';if(it.made)return it.t.includes('cut')?'pieces':it.made.form||'solid';let f=FORM[it.k];if(!f){const sh=info(it).shape;f=ING[it.k]?({liquid:'liquid',powder:'powder',grain:'grain'}[sh]||'solid'):/batter/.test(it.k)?'batter':['cup','glass'].includes(sh)?'liquid':['bowl','curry'].includes(sh)?'wet':'solid'}
 if(f=='egg'&&it.t.some(x=>!['mix','rest'].includes(x)))f='solid';return it.t.includes('cut')&&['solid','small'].includes(f)?'pieces':f};
const HEAT=['boil','steam','fry','deep','bake','grill'],cooked=it=>it.t.some(x=>HEAT.includes(x))||!!it.made?.cooked||!!(DISH[it.k]&&!ING[it.k]&&!/raw|batter|dough|beaten|butter$|^curd|^paneer$/.test(it.k));
// ---- Words for what was done, the way a cook would say it
const BREADY=/bread|toast|cake|pizza|naan|roti|loaf|waffles|sandwich|pie/;
const word=(it,a)=>{const k=it.k,wet=!it.made&&FORM[k]!='egg'&&form({...it,t:[]})=='liquid'||it.made?.form=='liquid';if(a=='cut')return BREADY.test(k)?'sliced':['cheese','paneer'].includes(k)?'cubed':['cabbage','spinach'].includes(k)?'shredded':'chopped';if(a=='mash')return['garlic','ginger','chilli','peanuts','corn','peas'].includes(k)?'crushed':'mashed';if(wet&&['boil','fry'].includes(a))return'hot';if(['chocolate','cheese','butter'].includes(k)&&['boil','fry','bake','grill','steam'].includes(a))return'melted';if(k=='bread'&&['bake','grill','fry'].includes(a))return'toasted';if(['bake','grill'].includes(a)&&ING[k]?.[3].includes('v'))return a=='bake'?'roasted':'grilled';if(a=='rest')return/[mf]/.test(info(it).tags)||cooked(it)?'day-old':'rested';return low(ACT[a][1])};
const SALT={spice:'spiced',chilli:'spicy',garlic:'garlic',ginger:'ginger',butter:'buttery',lemon:'lemon',sugar:'sweet',salt:'salted'};
const flavour=s=>{const k=Object.keys(SALT).find(x=>s?.includes(x));return k?SALT[k]+' ':''};
// "Boiled potato", "Mashed boiled potato": the last two things done to it, except shaping, which goes in the detail line
const itemName=it=>{const b=info(it).n,t=it.t.filter(x=>x!='roll'&&x!='mix'&&x!='stack').slice(-2);let w=t.reverse().map(x=>word(it,x));if(w.length==2&&w[0]==w[1])w=[{chopped:'finely chopped',sliced:'thinly sliced',hot:'thickened',boiled:'overcooked'}[w[0]]||'twice-'+w[0].replace(/pan-|deep-/,'')];return cap((flavour(it.s)+[...w,low(b)].join(' ')).replace(/^(\w+) (.*)\b\1\b /,'$1 $2'))};
// the colour inside, once the skin is broken
const PULP={apple:'#f3dc9c',potato:'#f4e2a8',banana:'#fbeab4',strawberry:'#f58a98',lemon:'#f8f0a0',mushroom:'#e6d8c6',ginger:'#ecd48c',fish:'#f4d8c8'};
const mixCol=its=>{let r=0,g=0,b=0,n=0;for(const i of its){if(i.k=='water'&&!i.made||i.k=='salt')continue;const c=!i.made&&PULP[i.k]||info(i).col,w=info(i).tags.includes('z')?.35:1;r+=parseInt(c.slice(1,3),16)*w;g+=parseInt(c.slice(3,5),16)*w;b+=parseInt(c.slice(5,7),16)*w;n+=w}return n?'#'+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join(''):'#8fd8f0'};
// ---- Does this bowl match a known dish? A mixture only counts as its ingredient when it is that one thing, made smooth.
const SAUCY=['tomato','coconut','peanuts'],stand=(it,act)=>!it.made||it.made.one&&(SAUCY.includes(it.k)||['blend','mix','boil','freeze'].includes(act));
const spread=items=>items.flatMap(i=>[i,...(i.s||[]).filter(k=>!items.some(q=>q.k==k)).map(k=>({k,t:[]}))]);
function fits(d,bowl,act){if(!d.act.includes(act))return-1;const left=spread(bowl);let score=0;for(const q of d.need){const i=left.findIndex(it=>q.any.includes(it.k)&&stand(it,act)&&(q.done.length?q.done.every(o=>o.some(x=>it.t.includes(x))):it.t.every(x=>['cut','mash','roll','mix','stack'].includes(x)||it.k!=q.any[0]||ING[it.k]?.[2]=='liquid'||x=='boil'||x=='freeze'&&act=='blend')));if(i<0){if(!q.opt)return-1;continue}score+=q.opt?.5:q.done.length?2.5:q.must?2.2:FREE.includes(left[i].k)?1.6:2;left.splice(i,1)}
 return left.every(it=>FREE.includes(it.k)&&!it.made)?score+(left.length?-.1*left.length:0):-1}
const bestDish=(items,act)=>{let best=null,bs=0;for(const d of DISHES){const s=fits(d,items,act);if(s>bs){bs=s;best=d}}return best};
// ---- Bowls
const newBowl=()=>({items:[],log:[]});
const copy=i=>({...i,t:[...i.t],...(i.s?{s:[...i.s]}:{})});
const nameOf=b=>!b.items.length?'Empty bowl':b.items.map((i,n)=>n?low(itemName(i)):itemName(i)).join(' + ');
const step=(b,label,extra={})=>{const s={label,name:nameOf(b),items:b.items.map(copy),...extra};b.log.push(s);return s};
function addIng(b,k){const same=b.items.find(i=>i.k==k&&!i.t.length&&!i.made);if(same){same.q=(same.q||1)+1;return step(b,'add '+low(ING[k][0]),{detail:'Extra '+low(ING[k][0])+'.'})}if(b.items.length>=8)return null;b.items.push({k,t:[]});return step(b,'add '+low(ING[k][0]),{added:k})}
function putBack(b,dish){b.items.push({k:dish,t:[]});return step(b,'add '+low(DISH[dish].n))}
// ---- What a mixture is made of
const SEAS=['salt','sugar','spice','butter','garlic','ginger','chilli','lemon'],THIN=['water','milk'],DAIRY=['milk','cream','curd'],FLOUR=['flour','besan','suji'];
const SHORT={'cooked-rice':'rice','boiled-noodles':'noodles','raw-pasta':'pasta','mashed-potato':'potato','boiled-egg':'egg','beaten-egg':'egg','ice':'ice'};
const isSeas=i=>!i.made&&SEAS.includes(i.k),partsOf=i=>i.made?.parts||[SHORT[i.k]||i.k];
const called=k=>low((ING[k]||[DISH[k]?.n||cap(k)])[0]),tags=k=>ING[k]?ING[k][3]:DISH[k]?tagOf(DISH[k]):'';
const isFruit=k=>ING[k]&&tags(k).includes('u')&&k!='lemon',isVeg=k=>ING[k]&&tags(k).includes('v'),isMeat=k=>tags(k).includes('m');
function mixture(items){const seas=[...new Set(items.flatMap(i=>isSeas(i)?[i.k]:i.s||[]).concat(items.flatMap(i=>i.made?.seas||[])))],main=items.filter(i=>!isSeas(i)&&!(i.k=='water'&&!i.made)),water=items.some(i=>i.k=='water'&&!i.made),P=[...new Set(main.flatMap(partsOf))],all=[...P,...seas,...(water?['water']:[])],has=(...k)=>k.some(x=>all.includes(x)),F=main.map(form);
 const some=f=>P.filter(f),name=(ks,many='Everything')=>{const n=ks.filter(k=>!DAIRY.includes(k)&&k!='water'&&!FLOUR.includes(k)),u=n.length?n:ks;return u.length>3?many:listOf(u.map(called))};
 return{seas,main,water,P,has,F,some,name,fruit:some(isFruit),veg:some(isVeg),meat:some(isMeat),wet:water||main.some(i=>['liquid','wet','batter'].includes(form(i))),smooth:F.every(f=>['liquid','paste','mash','powder','batter','egg'].includes(f))}}
// ---- Things that cannot be done, and why. Returns '' when it is fine.
const SOFT=['cheese','banana','mango','strawberry','tomato','paneer','butter','lemon','garlic','ginger','chilli','peanuts','bread','peas','corn'],JUICY=['tomato','spinach','mushroom'];
const canCut=i=>['solid','pieces','dough'].includes(form(i))&&i.t.filter(x=>x=='cut').length<2||['strawberry','peanuts'].includes(i.k)&&form(i)=='small',canMash=i=>{const f=form(i);if(i.t.includes('freeze'))return false;return['solid','pieces','small'].includes(f)&&(SOFT.includes(i.k)&&!i.made||cooked(i))||f=='grain'&&cooked(i)};
const whole=i=>ING[i.k]&&!i.made&&form(i)=='solid'&&!cooked(i)&&/[vu]/.test(ING[i.k][3])&&i.k!='spinach'&&i.k!='lemon';
function why(items,act){if(!items.length)return'The bowl is empty.';
 const M=mixture(items),one=M.main[0]||items.find(i=>i.k!='water')||items[0],n=low(info(one).n),f=form(one),is=/[^s]s$/.test(n)&&!/less$/.test(n)?'are':'is';
 if(act=='boil'&&!M.wet&&!items.some(i=>JUICY.includes(i.k))&&!M.has('water'))return`Nothing to boil it in. Add water or milk first.`;
 const raw=act=='mix'&&items.length>1&&M.main.find(whole);if(raw)return`The ${low(info(raw).n)} just rolls around. Chop, mash or blend it first.`;
 if(bestDish(items,act))return'';
 const allLiq=items.every(i=>form(i)=='liquid'||isSeas(i)&&i.k!='butter');
 if(act=='cut'){if(items.some(canCut))return'';if(one.t.filter(x=>x=='cut').length>1)return`That is as small as ${n} gets.`;return{liquid:`You can’t chop ${n}. It’s a liquid.`,powder:`${cap(n)} ${is} already a powder.`,grain:`${cap(n)} ${is} far too small to chop.`,small:`${cap(n)} ${is} small enough already.`,egg:'Chop a raw egg and you get a mess. Boil it first.',paste:`${cap(n)} ${is} already smooth. Nothing left to chop.`,mash:`It’s already mashed. Nothing left to chop.`,batter:`${cap(n)} ${is} runny. A knife won’t help.`,wet:`${cap(n)} ${is} ready in the bowl. No chopping needed.`}[f]||'The knife can’t do much here.'}
 if(act=='mash'){if(items.some(canMash))return'';if(one.t.includes('freeze'))return'It’s frozen solid.';return{liquid:`You can’t mash ${n}. It’s a liquid.`,powder:`${cap(n)} ${is} already a powder.`,grain:`Dry ${n} won’t mash. Cook ${is=='are'?'them':'it'} first.`,egg:'Boil the egg first, then mash it.',paste:`${cap(n)} ${is} already smooth.`,mash:'No lumps left to mash.',batter:'It’s a batter. Cook it.',wet:'It’s already soft.',dough:'It’s dough. Knead it or roll it.'}[f]||`Raw ${n} ${is} too hard to mash. Boil it first, or use the blender.`}
 if(act=='mix'){if(items.length<2)return form(one)=='egg'?'':`There’s nothing to mix the ${n} with. Add something.`;const big=M.main.find(i=>form(i)=='solid'&&!['spinach','butter','noodles'].includes(i.k)&&(!cooked(i)||i.t.includes('freeze')||M.wet));if(big&&M.main.length+(M.water?1:0)>1)return`The ${low(info(big).n)} just rolls around. Chop, mash or blend it first.`;if(M.has('chocolate')&&M.wet&&!M.smooth&&M.P.every(POUR))return'Cold chocolate won’t melt into that. Blend it, or boil it.';if(M.water&&M.main.length&&M.F.every(x=>['pieces','small','grain','solid'].includes(x)))return`${cap(n)} won’t mix into cold water. Boil it instead.`;return''}
 if(act=='roll'){if(M.F.some(x=>['dough','mash'].includes(x))&&!M.water||one.k=='potato'&&cooked(one)||M.F.includes('grain')&&cooked(one)||M.F.includes('paste')&&M.main.length>1&&!M.F.includes('liquid'))return'';if(M.meat.length&&M.F.some(x=>['pieces','paste'].includes(x))&&!M.wet)return'';return f=='liquid'||M.water?'It runs straight off the table. Rolling needs a dough or a mash.':'It won’t hold a shape. Rolling needs a dough or a mash.'}
 if(act=='stack'){if(M.main.length<2)return'You need two things to put together.';if(allLiq)return'Liquids don’t stack. Mix or blend them.';if(M.water)return'The water runs everywhere. Leave it out, or boil it.';if(M.main.every(i=>['powder','liquid','batter','grain'].includes(form(i))&&!cooked(i)))return'That needs cooking or mixing first.';return''}
 if(act=='blend'){if(items.every(i=>i.t.includes('freeze')&&form(i)=='solid'&&info(i).shape=='liquid'))return'';if(M.main.length<2&&M.F.every(x=>['liquid','paste','powder','batter'].includes(x))&&!(M.water&&!M.F.includes('liquid'))&&!M.seas.length)return M.main.length?`${cap(n)} ${is} already smooth.`:'It’s just water. The blender is bored.';if(!M.main.length&&!M.seas.length)return'It’s just water. The blender is bored.';return''}
 if(act=='steam')return allLiq?`${cap(n)} would drip through the holes. Boil it instead.`:M.F.some(x=>x=='powder')&&M.main.length<2?'It would turn into glue. Make a batter first.':'';
 if(act=='grill')return allLiq||M.F.every(x=>['liquid','batter','powder','egg'].includes(x))?'It would fall through the bars. Try a pan.':'';
 if(act=='bake')return allLiq?'Nothing here can bake. Liquids just get hot.':'';
 if(act=='deep'){if(!M.main.length&&M.water)return'';return allLiq||M.F.every(x=>['liquid','paste','wet','powder'].includes(x))?`Never pour ${n} into hot oil. It needs a coating or a dough.`:''}
 return''}
// ---- Drinks: anything smooth in milk, curd or water
const POUR=k=>isFruit(k)||[...DAIRY,'chocolate','coffee','tea','peanuts','peanut-butter','coconut','ice','caramel','ice-cream','chocolate-ice-cream','mango-ice-cream','strawberry-ice-cream','tomato','carrot','spinach','water','whipped-cream'].includes(k)||/(juice|shake|lassi)$/.test(k);
function drink(M){const real=M.P.filter(k=>!DAIRY.includes(k)&&!['ice','water'].includes(k)).map(k=>k.replace(/-(juice|shake|lassi|ice-cream)$/,'')).map(k=>k=='peanut-butter'?'peanuts':k),milky=M.has('milk','cream')||M.P.some(k=>/shake|cream/.test(k)),sour=M.has('curd')||M.P.some(k=>/lassi/.test(k)),nm=[...new Set(real)];if(!M.P.every(POUR)||M.has('tomato')&&M.has(...DAIRY))return null;
 if(!nm.length)return sour?(milky?'Milky yogurt drink':M.seas.includes('sugar')?'Sweet yogurt drink':'Yogurt drink'):M.has('milk')?(M.seas.includes('sugar')?'Sweet milk':M.seas.includes('lemon')?'Curdled milk':M.has('cream')?'Creamy milk':'Watered-down milk'):null;
 const fr=nm.filter(isFruit),n=nm.length>2?(fr.length==nm.length?'Mixed fruit':'Mixed'):nm.map((k,i)=>cap(called(k)).replace('Peanuts','Peanut').replace('Tea leaves','Tea')).map((x,i)=>i?low(x):x).join(' and ');
 if(nm=='coffee'&&milky)return'Cold coffee';if(nm=='tea')return milky?'Cold milk tea':'Iced tea';const green=nm.some(k=>['spinach','carrot','tomato'].includes(k));return n+(sour&&milky?' smoothie':sour?' yogurt smoothie':milky?(green?' smoothie':' shake'):' juice')}
// ---- When no cookbook has it: name it by what it would really turn into. Returns [name, shape, form, note] or null.
function invent(M,act){const{P,has,fruit,veg,meat,name,seas}=M,sweet=has('sugar')||fruit.length>0||has('chocolate','caramel'),A=cap(sweet&&!has('spice','chilli')?'':flavour(seas.filter(k=>['spice','chilli','garlic'].includes(k)))),flour=has(...FLOUR)||P.some(k=>/batter/.test(k))||M.F.includes('batter'),dough=P.some(k=>/dough|roti$/.test(k))||M.F.includes('dough'),liquid=M.water||M.F.includes('liquid'),rice=has('rice'),noodle=has('noodles','pasta'),many=M.main.length>1||P.length>1,egg=has('egg'),
  body=P.filter(k=>!FLOUR.includes(k)&&!DAIRY.includes(k)&&!/batter|dough|raw-roti/.test(k)),bn=(ks=body,m)=>{const x=ks.length?ks:P;return name(x,m||(x.every(isFruit)?'mixed fruit':x.every(isVeg)?'mixed vegetable':'mixed'))},gravy=body.filter(k=>!['onion','tomato','coconut'].includes(k)),N=(s,sh,f,d,c=1)=>[cap(s.replace(/\s+/g,' ').replace(/\b(\w+) \1\b/g,'$1').replace(/lentils? (and lentil soup )?lentil/,'lentil').trim()),sh,f,d,c];
 if(!P.length){if(M.water&&(act=='mix'||act=='blend'))return N(has('sugar')?'sugar water':has('salt')?'salt water':(flavour(seas)||'flavoured ')+'water','glass','liquid','Stirred until it disappeared.',0);if(M.water&&act=='boil')return N(has('sugar')?'sugar syrup':(flavour(seas)||'')+'hot water','bowl','liquid','Clear and bubbling.');if(M.water&&act=='freeze')return N((flavour(seas)||'')+'ice','cubes','solid','Cold all the way through.',0);if(seas.length>1&&['mix','blend','mash'].includes(act))return N(has('sugar','butter')?'sweet butter':listOf(seas.map(called))+(has('butter','garlic','ginger','chilli','lemon')?' paste':' mix'),'bowl',has('butter','garlic','ginger','chilli','lemon')?'paste':'powder','A flavour bomb.',0);return null}
 if(act=='mix'||act=='blend'){const bl=act=='blend';
  if(!flour&&(liquid||P.some(k=>/ice-cream|^ice$/.test(k)))&&(M.smooth||bl)){const d=drink(M);if(d)return N(d,'glass','liquid',bl?'Whizzed until smooth.':'Stirred together until smooth.',0)}
  if(!flour&&has('tomato')&&has('cream','milk')&&M.smooth&&P.every(k=>isVeg(k)||DAIRY.includes(k)))return N(A+'creamy '+bn()+' sauce','bowl','paste','Smooth and pink. Warm it with some pasta.',0);
  if(!flour&&liquid&&bl&&has(...DAIRY)&&P.every(k=>isFruit(k)||isVeg(k)||DAIRY.includes(k)))return N(bn()+' smoothie','glass','liquid','Whizzed until smooth.',0);
  if(flour){if(liquid||egg||M.F.some(f=>['paste','mash','batter'].includes(f)))return N((sweet?(bn(fruit.concat(has('chocolate')?['chocolate']:[]).length?body.filter(k=>k!='egg'):['x']).replace(/^x$/,'sweet')):body.filter(k=>k!='egg').length?A+bn(body.filter(k=>k!='egg')):'savoury')+' batter','bowl','batter','Smooth enough to pour. Fry it or bake it.',0);if(M.main.every(i=>form(i)=='powder'))return N(sweet?'sweet flour mix':'flour mix','bowl','powder','Dry. It needs something wet.',0);return N(A+'floured '+bn(),'mound','pieces','Coated and ready for the oil.',0)}
  if(bl){if(meat.length)return N(A+bn()+' mince','mound','mash','Fine enough to shape.',0);if(M.main.every(i=>['grain','powder'].includes(form(i))&&!cooked(i))&&!liquid)return N(name(P)+' flour','mound','powder','Ground fine.',0);if(P.length==1&&P[0]=='bread')return N('breadcrumbs','mound','powder','Good for coating things.',0);if(fruit.length==P.length)return N(bn()+' purée','bowl','paste','Smooth. Add milk for a shake.',0);if(has('chilli','garlic','coconut','ginger')&&!cooked(M.main[0]))return N(bn()+' dip','bowl','paste','Sharp, fresh and a little dangerous.',0);if(M.main.some(cooked)&&liquid)return N(A+bn()+' soup','bowl','wet','Silky.');return N(bn()+(liquid&&P.every(isVeg)?' juice':P.some(k=>'peanuts chocolate'.includes(k))?' spread':' purée'),liquid&&P.every(isVeg)?'glass':'bowl',liquid&&P.every(isVeg)?'liquid':'paste','Very smooth.',0)}
  if(!many&&!liquid)return null;
  if(fruit.length&&has(...DAIRY)&&P.every(k=>isFruit(k)||DAIRY.includes(k)))return N(bn()+(has('curd')?' in yogurt':has('cream')?' and cream':' in milk'),'bowl','wet','Cold and fresh. Blend it for a shake.',0);
  if(has('curd')&&!meat.length&&!rice)return N(bn()+' yogurt salad','bowl','wet','Cool and crunchy.',0);
  if(M.F.every(f=>f=='paste')&&fruit.length==P.length)return N(bn()+' purée','bowl','paste','Smooth. Add milk for a shake.',0);
  if(rice)return N(A+bn(body.filter(k=>k!='rice'))+' rice','bowl','grain','Every grain dressed.',0);
  if(M.F.includes('mash')||M.F.includes('paste'))return N(A+bn()+(liquid?' dip':sweet?' mixture':' filling'),liquid?'bowl':'mound',liquid?'wet':'mash',sweet?'Roll it into sweet bites.':'Shape it, or stuff something with it.',0);
  if(has('cream')||liquid)return N(A+(has('cream')?'creamy ':'')+bn()+' salad','bowl','wet','Tossed together.',0);
  return N(A+bn()+(fruit.length==P.length?' fruit salad':' salad'),'mound','pieces','Tossed together.',0)}
 if(act=='boil'){
  if(dough||flour&&body.length)return N(A+bn(body.length?body:['x']).replace(/^x$/,'plain')+(flour&&!dough&&!sweet?' gravy':' dumplings'),flour&&!dough&&!sweet?'curry':'balls',flour&&!dough&&!sweet?'wet':'solid','They float when they are done.');
  if(flour)return N(sweet?(has('milk')?'sweet white sauce':'sweet porridge'):has('milk')?'white sauce':'porridge','bowl','wet','Stir, or it goes lumpy.');
  if(rice&&has('milk'))return N(bn(body.filter(k=>k!='rice'))+' rice pudding','bowl','wet','Slow and creamy.');
  if(rice)return body.length>1?N(A+bn(body.filter(k=>k!='rice'))+' pilaf','grain','grain','Fluffy, with something in every bite.'):null;
  if(has('lentils','dal')&&many)return N(A+bn(body.filter(k=>!/lentils|dal/.test(k)))+' lentil stew','bowl','wet','Thick and comforting.');
  if(noodle&&body.length>1)return N(A+bn(body.filter(k=>!/noodles|pasta/.test(k)))+(has('pasta')?' pasta soup':' noodle soup'),'bowl','wet','Slurp it.');
  if(fruit.length&&fruit.length==body.length){if(has('milk','cream'))return N(bn()+' milk pudding','bowl','wet','Simmered slowly in milk.');if(has('sugar'))return N(bn()+' jam','bowl','paste','It bubbled until it went sticky.');return N('stewed '+bn(),'bowl','wet','Soft and warm.')}
  if(M.F.every(f=>f=='liquid')&&!body.length)return seas.includes('sugar')?N('hot sweet milk','cup','liquid','Watch it, or it boils over.'):null;
  if(!many&&!M.F.some(f=>['paste','mash','wet','liquid'].includes(f)))return null;if(P.length==1&&M.F[0]=='liquid')return null;
  if(sweet&&!veg.length&&!meat.length)return N(bn()+' pudding','bowl','wet','Thick and sweet.');
  if(has('spice','coconut','cream','curd')||has('tomato')&&has('onion')&&gravy.length)return N((has('cream')?'creamy ':A)+bn(gravy.length?gravy:body)+' curry','curry','wet','It smells like someone’s home.');
  return N(A+bn()+' soup','bowl','wet','Hot and honest.')}
 if(act=='fry'){
  if(flour&&(M.F.includes('batter')||liquid||egg))return N((sweet?bn(fruit.length?fruit:has('chocolate')?['chocolate']:['x']).replace(/^x$/,'sweet')+' pancakes':A+bn(body.filter(k=>k!='egg').length?body.filter(k=>k!='egg'):['x']).replace(/^x$/,'plain')+' savoury pancake'),sweet?'stackd':'flat','solid','Golden on both sides.');
  if(dough)return body.length?N(A+bn()+' stuffed flatbread','disc','solid','Hot off the pan.'):null;
  if(rice&&many)return N(A+bn(body.filter(k=>k!='rice'))+' fried rice','grain','grain','Loud pan, fast hands.');if(noodle&&many)return N(A+bn(body.filter(k=>!/noodles|pasta/.test(k)))+(has('pasta')?' pasta':' noodles'),'noodle','solid','Tossed on a high flame.');
  if(egg&&many)return N(A+bn(body.filter(k=>k!='egg'))+' scramble','mound','solid','Soft eggs, busy pan.');
  if(fruit.length&&fruit.length==body.length&&!has(...DAIRY)){if(M.F.some(f=>['paste','mash'].includes(f)))return N(bn()+(has('sugar','butter')?' fudge':' sauce'),has('sugar','butter')?'mound':'bowl','paste','Cooked down until it left the sides of the pan.');if(has('sugar','butter'))return N('caramelised '+bn(),'chunks','solid','Sticky, golden edges.');return many?N('warm '+bn(),'chunks','solid','Soft and sweet.'):null}
  if(!many)return M.F[0]=='paste'?N(A+bn()+' sauce','bowl','paste','Cooked down and glossy.'):null;
  if(has('cream','curd','milk'))return sweet&&!veg.length&&!meat.length?N(bn()+' fudge','mound','paste','Stirred until thick.'):N((has('cream')?'creamy ':A)+bn(gravy.length?gravy:body)+' curry','curry','wet','Rich and glossy.');
  if(sweet&&!veg.length&&!meat.length)return N(bn()+' in caramel','chunks','solid','Sticky.');
  if(has('tomato')&&gravy.length)return N((has('spice')?'':A)+bn(gravy)+' in tomato sauce','curry','wet','The tomato became the gravy.');return has('spice')&&!meat.length?N('spiced '+bn(),'chunks','solid','Dry, spiced and homely.'):N(A+bn()+' stir-fry','chunks','solid','Fast, hot and crunchy.')}
 if(act=='deep'){if(dough)return N(A+(body.length?bn()+' fried pastry':'fried bread'),'balls','solid','Puffed and golden.');if(flour)return body.length?N(A+bn()+' fritters','balls','solid','Crisp coat, soft middle.'):N(sweet?'sweet batter puffs':'batter puffs','balls','solid','Little golden drops.');if(M.F.some(f=>['mash','paste'].includes(f)))return N(A+bn()+' croquettes','balls','solid','Crunch, then soft.');return many?N(A+'crispy '+bn(),'chunks','solid','Fried until it crackled.'):null}
 if(act=='bake'){if(flour&&(M.F.includes('batter')||liquid||egg))return N(sweet?bn(fruit.length?fruit:has('chocolate')?['chocolate']:['x']).replace(/^x$/,'sweet')+' cake':A+bn(body.filter(k=>k!='egg').length?body.filter(k=>k!='egg'):['x']).replace(/^x$/,'savoury')+' loaf',sweet?'cake':'loaf','solid','It rose. You are allowed to be proud.');if(flour&&fruit.length)return N(bn(fruit)+' crumble','mound','solid','Crumbly on top, soft below.');if(dough)return body.length?N(A+(sweet?bn()+' bun':bn()+' stuffed bread'),'loaf','solid','Something is hiding inside.'):null;if(!many)return null;if(has('cheese'))return N(A+'cheesy '+bn(body.filter(k=>k!='cheese'))+' bake','mound','solid','Bubbling at the edges.');if(rice||noodle)return N(A+'baked '+bn(),'mound','solid','Crisp on top.');if(has('cream','milk')&&veg.length)return N('creamy '+bn()+' bake','mound','solid','Golden top, soft inside.');return N(A+(sweet&&!veg.length&&!meat.length?'baked ':'roasted ')+bn(),'chunks','solid','Dark at the edges, soft inside.')}
 if(act=='grill'){if(has('bread','toast')&&many)return N(A+bn(body.filter(k=>!/^(bread|toast)$/.test(k)))+' toastie','sandwich','solid','Pressed until it crackled.');return many?N(A+'grilled '+bn()+' skewers','skewer','solid','Smoky.'):null}
 if(act=='steam')return dough&&body.length?N(A+bn()+' dumplings','balls','solid','Soft and shiny.'):flour&&(liquid||M.F.includes('batter'))?N((sweet?'sweet ':A)+'steamed cake','cubes','solid','Spongy.'):many?N(A+'steamed '+bn(),'chunks','solid','Bright and tender.'):null;
 if(act=='freeze'){const pour=M.smooth||M.F.every(f=>['liquid','wet','paste'].includes(f));if(!pour||flour)return many?N('frozen '+bn(),'chunks','solid','Solid as a brick.',0):null;const n=bn(body.length?body.map(k=>k.replace(/-(juice|shake|lassi)$/,'')):P);if(has('milk','cream')&&body.length)return N(n+' ice cream','scoops','solid','Stir it as it freezes and it stays soft.',0);if(M.F.every(f=>f=='paste')&&fruit.length)return N(n+' sorbet','scoops','solid','Just fruit and cold.',0);return body.length&&(sweet||many)?N(n+' ice pop','pop','solid','Drips on everything.',0):null}
 if(act=='roll'){if(dough)return body.length?N('raw '+A+bn()+' stuffed flatbread','disc','dough','Raw. Now it needs a pan.',0):null;if(M.F.includes('grain'))return N(A+(body.length>1?bn(body.filter(k=>k!='rice'))+' ':'')+'rice balls','balls','solid','Pressed tight.',0);if(sweet||has('coconut','peanuts'))return N(bn()+' bites','balls','solid','Round, more or less.',0);return many||meat.length?N(A+(meat.length?'raw ':'')+bn()+(meat.length?' patties':' balls'),'balls','mash','Shaped and waiting for heat.',0):null}
 if(act=='stack'){const rest=f=>body.filter(k=>!f.test(k)),on=(f,w,sh)=>P.some(k=>f.test(k))&&rest(f).length?N(A+bn(rest(f))+' '+w,sh,'solid','Assembled with care.',M.main.every(cooked)?1:0):null;return on(/^(bread|toast|butter-toast|loaf-of-bread)$/,'sandwich','sandwich')||on(/^(roti|naan|dosa|puri|butter-naan|garlic-naan)$/,'roll','roll')||on(/ice-cream$|^kulfi$/,'sundae','scoops')||on(/^(rice|cooked-rice|dal-chawal)$/,'with rice','plate')||N((P.length>3?'grand platter':(p=>p[0]+' with '+listOf(p.slice(1)))((body.length>1?body:P).map(called)))+'','plate','solid','A full plate.')}
 if(act=='rest'){if(M.F.includes('batter'))return N('fermented '+bn(body.length?body:['x']).replace(/^x$/,'')+' batter','bowl','batter','Bubbly and a little sour.',0);if((meat.length||veg.length||has('paneer'))&&has('curd','spice','lemon','garlic','chilli')&&!M.main.some(cooked))return N('marinated '+bn(),'chunks','pieces','The flavour has soaked in. Grill it.',0);return many?N('day-old '+bn(),'mound',M.F[0],'It waited for you.',0):null}
 return null}
// ---- Do it. A refused action returns {no: reason} and leaves the bowl alone.
const verb=a=>({cut:'chop it',mash:'mash it',mix:'mix it',roll:'roll it',stack:'put it together',blend:'blend it',boil:'boil it',steam:'steam it',fry:'pan fry it',deep:'deep fry it',bake:'bake it',grill:'grill it',freeze:'freeze it',rest:'leave it overnight'})[a];
const becomeDish=(b,d,act)=>{b.items=[{k:d.id,t:[]}];return step(b,verb(act),{dish:d,detail:d.note})};
// left on the heat too long: the last step is undone and there is charcoal instead
const char=k=>[{k,t:[],made:{n:'Charcoal',col:'#241a18',shape:'lump',tags:'',form:'solid',parts:[],burn:1}}];
function burnt(b,act,was){b.items=char((was.find(i=>i.k!='water')||was[0]).k);b.log.pop();return step(b,verb(act),{burnt:1,detail:'Charcoal. Undo gives you another go.'})}
function doAct(b,act){if(!b.items.length)return null;const no=why(b.items,act);if(no)return{no};
 const best=bestDish(b.items,act);if(best)return becomeDish(b,best,act);
 const M=mixture(b.items),main=M.main;
 if(!main.length&&M.water&&!M.seas.length){const n={boil:['Hot water','Bubbling. Add something to it.','#8fd8f0'],fry:['Hot water','The pan hissed at you.','#8fd8f0'],deep:['A small explosion','Never put water in hot oil. Everyone is fine.','#ffb04a'],rest:['Room-temperature water','A patient choice.','#8fd8f0']}[act]||['Water','','#8fd8f0'];if(act=='deep'){b.items=[{k:'water',t:[],made:{n:n[0],col:n[2],shape:'liquid',tags:'lw',form:'liquid',parts:['water']}}]}else b.items=[{k:'water',t:act=='rest'?[]:['boil']}];return step(b,verb(act),{detail:n[1]})}
 // chopping and mashing only touch the things that can be chopped or mashed
 if(act=='cut'||act=='mash'){let hit=b.items.filter(act=='cut'?canCut:canMash);if(act=='cut'&&hit.some(i=>!i.t.includes('cut')))hit=hit.filter(i=>!i.t.includes('cut'));for(const i of hit){if(act=='mash'&&i.k=='lemon'&&!i.made)Object.assign(i,{t:[],made:{n:'Lemon juice',col:'#f8f0a0',shape:'liquid',tags:'uz',form:'liquid',parts:['lemon'],one:1}});else i.t.push(act)}return step(b,verb(act),{detail:act=='cut'?(b.items.some(i=>form(i)=='liquid')?'Chopped on the board, then back in.':'In neat pieces.'):'Soft, with a few honest lumps.'})}
 // cooked to death
 if(HOT.includes(act)&&main.length&&main.every(i=>i.t.filter(x=>HOT.includes(x)).length>=2||i.made?.burn)){b.items=[{k:main[0].k,t:[],made:{n:'Charcoal',col:'#241a18',shape:'lump',tags:'',form:'solid',parts:[],burn:1}}];return step(b,verb(act),{detail:'It has been cooked beyond recognition. You can draw with it.'})}
 const r=invent(M,act);
 if(r){const sl=slug(r[0]),known=DISH[sl]||(NAMED[sl]?.act.includes(act)?NAMED[sl]:null);if(known)return becomeDish(b,known,act);const T=[...new Set(M.P.flatMap(k=>tags(k).split('')))],odd=M.meat.length>0&&(M.fruit.length>0||M.has('sugar','chocolate'))||M.P.includes('fish')&&M.has('milk','cream','cheese'),one=M.P.length==1&&act=='blend'&&/[uvnz]/.test(tags(M.P[0]));
  b.items=[{k:M.P[0]||M.seas[0]||'water',t:[],made:{n:r[0],col:mixCol(b.items),shape:r[1],form:r[2],tags:T.join('').replace(/[wz]/g,''),parts:M.P,seas:M.seas,cooked:r[4]||main.length&&main.every(cooked)?1:0,own:1,...(one?{one:1}:{})}}];
  return step(b,verb(act),{own:M.P.length>1||r[4]?true:undefined,odd,detail:odd?'This may be a crime somewhere.':r[3]})}
 // one thing on its own: it stays itself, and remembers what was done to it
 const it=main[0]||b.items.find(i=>i.k!='water')||b.items[0],liq=form(it)=='liquid',seas=b.items.filter(i=>i!=it&&isSeas(i)).map(i=>i.k);it.t.push(act);if(seas.length)it.s=[...new Set([...(it.s||[]),...seas])];b.items=[it,...b.items.filter(i=>i!=it&&!isSeas(i)&&i.k!='water')];
 const D={mix:'Seasoned all the way through.',roll:'Shaped into fingers.',stack:'Put together.',boil:liq?'Hot and steaming.':it.t.filter(x=>x=='boil').length>1?'It has gone soft and sad.':'Soft all the way through.',steam:'Gentle and healthy.',fry:liq?'Hot and steaming.':'Golden on one side.',deep:'Crisp all over.',bake:'Warm and browned.',grill:'Charred lines and all.',freeze:'Solid as a brick.',rest:info(it).tags.includes('m')?'Please do not eat this.':'It waited for you.',blend:'Smooth.'};return step(b,verb(act),{detail:D[act]})}
// ---- How to make a dish, in words
const needsWet=d=>d.act[0]=='boil'&&!d.need.some(x=>!x.opt&&x.any.every(k=>k=='water'||JUICY.includes(k)||['liquid','batter','wet'].includes(form({k,t:[]})))),needText=(x,mix)=>{const n=called(x.any[0]);if(mix&&whole({k:x.any[0],t:[]}))return n+' (chopped)';return x.done.length?n+' ('+x.done.map(o=>o[0]=='boil'?'boiled in water':low(ACT[o[0]][1])).join(', then ')+')':n};
const recipeOf=d=>{const w=d.need.filter(x=>!x.opt).map(x=>needText(x,d.act[0]=='mix'));if(needsWet(d))w.push('water');return cap(listOf(w))+'. Then '+low(ACT[d.act[0]][0])+'.'};
/* ---- Unlocking. Cooking a dish opens the recipes that grow out of it: first those that use it, then those that share its ingredients.
   The tree is worked out from the dishes, so new dishes join it by themselves. Nothing is saved except what was cooked. */
const STARTERS=['french-fries','chai','dough','cooked-rice','toast','fried-egg','mango-shake','salad','mashed-potato','curd'],PARENT={};
{const seen=[...STARTERS],kids={},deep={},left=new Set(Object.keys(DISH).filter(k=>!seen.includes(k))),bag=d=>d.need.filter(x=>!x.opt).flatMap(x=>x.any),give=(p,k)=>{PARENT[k]=p;deep[k]=(deep[p]||0)+1;kids[p]=(kids[p]||0)+1;left.delete(k);seen.push(k)},all=k=>DISHES.filter(d=>d.id==k);
 while(left.size){let moved=0;for(const p of[...seen])for(const k of[...left])if(all(k).some(d=>bag(d).includes(p))){give(p,k);moved=1}
  let best=null,bs=-1;for(const k of left)for(const p of seen){if((kids[p]||0)>=4)continue;const a=bag(DISH[k]),b=bag(DISH[p]),s=a.filter(x=>b.includes(x)&&x!='water').length*3+(DISH[k].shape==DISH[p].shape?1:0)+(DISH[k].act[0]==DISH[p].act[0]?1:0)-a.length*.3-(a.some(x=>DISH[x]&&!ING[x])?4:0)-(kids[p]||0)*.2-(deep[p]||0)*1.1;if(s>bs||best===null){bs=s;best=[p,k]}}
  if(best)give(...best);else if(!moved)give(seen[0],[...left][0])}}
const unlocked=(k,found)=>found.includes(k)||STARTERS.includes(k)||found.includes(PARENT[k]),opens=(k,found)=>Object.keys(PARENT).filter(x=>PARENT[x]==k&&!found.includes(x));
const RANKS=[[0,'Dishwasher'],[5,'Kitchen helper'],[15,'Line cook'],[35,'Sous chef'],[70,'Head chef'],[120,'Master chef']],rankOf=n=>RANKS.filter(r=>n>=r[0]).pop()[1],nextRank=n=>RANKS.find(r=>r[0]>n);
if(typeof module!='undefined')module.exports={ING,ACT,DISHES,DISH,burnt,newBowl,addIng,doAct,nameOf,putBack,info,form,why,whole,opens,nextRank,copy,mixture,recipeOf,needsWet,PARENT,STARTERS,unlocked,opens,rankOf,itemName,listOf,low,cap,isFruit,slug};
