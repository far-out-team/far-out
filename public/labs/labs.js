/* The places on the planet, laid out like the Crossroads design: everybody lands in the middle, and the three games are at the end of three equal roads.
   To add a place:
   1. put its page in labs/<id>/index.html and load ../../shared/lab.js first in its <head>
   2. give an entry here an id, name, line, page, place [x, z] and shape
   duel names the match two people can play there. Give it only to a lab that calls Match.invited() when it opens.
   col is its column in the lobby's list of matches won, and wins the name of that number in what the game publishes ('wins' if left out).
   r is how far its grounds reach (11 if left out) and k makes the building bigger.
   road: 1 is a road from the landing spot, 2 a dashed one. short is what a game's sign says from far away.
   Shapes: 'museum' (hub/museum.js), 'globe' (hub/globe.js), 'pot', 'site' (a building site) and 'plot' (a fenced piece of ground), for places still to come.
   Places without a page are part of the planet itself: 'wardrobe' (hub/closet.js), 'park' (hub/park.js) 'music' (hub/music.js), 'art' (hub/art.js) 'field' (hub/games.js) and 'stars' (hub/starstruck.js).
   room marks one you go into like a lab. sky marks the gate to the island in space. dig marks the tunnel to the other side (hub/flipside.js). */
const LABS=[
 {id:'animals',name:'Unnatural Selection',line:'Build an animal that survives',short:'Build an animal',page:'labs/animals/index.html',duel:'Animal fight',col:'Animals',wins:'w',at:[10,-80],r:31,road:1,shape:'museum',glow:'#8dff9a'},
 {id:'space',name:'Universe in a tank',line:'Change the rules of space and watch',short:'Play with space',page:'labs/space/index.html',duel:'Copy that world',col:'Space',at:[0,76],r:16,k:1.45,road:1,shape:'globe',glow:'#8fb8ff'},
 {id:'kitchen',name:'Recipe for Disaster',line:'Throw things in, see what you made',short:'Cook something strange',page:'labs/kitchen/index.html',duel:'Cook-off',col:'Cooking',at:[-100,1],r:30,k:3.4,road:1,shape:'pot',glow:'#ffb04a'},
 {id:'wardrobe',name:'Dressing room',line:'Try on outfits, hats and wings',room:true,at:[69,-53],shape:'wardrobe',glow:'#ff8fc8'},
 {id:'park',name:'Playground',line:'Super slides, swings and a pool',at:[47,57],r:27,shape:'park',glow:'#2fc4d8'},
 {id:'music',name:'Music garden',line:'Play the plants, dance with friends',at:[-80,-70],r:17,shape:'music',glow:'#c98aff'},
 {id:'field',name:'Football field',line:'Alien football, first to 5 goals',at:[-103,49],r:17,shape:'field',glow:'#8fd45f'},
 {id:'starstruck',name:'Starstruck',line:'Lie down on an island in space and watch the stars',sky:true,at:[74,19],r:7,k:.6,road:2,shape:'stars',glow:'#8f9cff'},
 {id:'art',name:'Drawing garden',line:'Draw on giant flowers with friends',at:[88,-23],r:14,shape:'art',glow:'#ffb04a'},
 {id:'tunnel',name:'The tunnel',line:'Jump in and fall right through the planet',dig:true,at:[56,-21],r:14,shape:'tunnel',glow:'#f2dc55'}];
/* The Flipside: the other side of the planet, where the tunnel comes out (hub/flipside.js). FLIP is where it is: x and z of its middle, y of its ground, H metres from the ground to the core, R how far you can walk.
   Its places are in FLIPSIDE, with at measured from the middle. The middle stays open, with the big buildings around it: keep it calm. Shapes: 'plain' (nothing yet, only flat ground), 'site' (crane), 'tower' (the tallest building ever), 'wheel', 'dome' and 'rails' (the station of the rollercoaster, whose track runs over the south and the east). */
const FLIP={x:-300,y:140,z:-300,H:140,R:94};
const FLIPSIDE=[
 {id:'flip1',name:'The tallest building ever',line:'Take the lift to the top',at:[49,29],shape:'tower',glow:'#7cc4ff'},
 {id:'history',flip:1,name:'History Lab',line:'Change one moment and watch the world after it',short:'Change history',page:'labs/history/index.html',duel:'Race through time',col:'History',at:[48,-42],r:27,door:22,h:62,shape:'ages',glow:'#ff8f7a',
  map:'<g stroke="#5a2a63" stroke-width="6" stroke-linejoin="round"><path d="M-120 118L-92 58H92L120 118Z" fill="#e6b072"/><path d="M-74 58V4H74V58Z" fill="#c8503c"/><path d="M-52 58V4M-18 58V4M18 58V4M52 58V4" stroke="#fff4e4" stroke-width="11"/><path d="M-62 4V-44H-46V-34H-30V-44H-10V-34H10V-44H30V-34H46V-44H62V4Z" fill="#8f86b8"/><path d="M-40-36V-100H40V-36Z" fill="#b0503f"/><circle cy="-68" r="25" fill="#fff4e4"/><path d="M0-68V-84M0-68L11-60" stroke-linecap="round"/><path d="M-24-102H24L5-122 24-142H-24L-5-122Z" fill="#ffd55a"/><path d="M-26 118V74Q0 48 26 74V118Z" fill="#ff8f7a"/></g>'},
 {id:'wheel',name:'Ferris wheel',line:'See it all from above',at:[0,-70],r:12,shape:'wheel',glow:'#8fc4ff'},
 {id:'flip4',name:'Rollercoaster',line:'Hold on tight',at:[-46,43],shape:'rails',glow:'#b48cf0'},
 {id:'plants',flip:1,name:'Root of All Evil',line:'Grow a plant that can survive anything',short:'Grow a killer plant',page:'labs/plants/index.html',duel:'Turf war',col:'Plants',at:[-48,-42],r:26,door:20,h:63,shape:'root',glow:'#b6e85a',
  map:'<g stroke="#5a2a63" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M-112 118C-80 60-50 88-30 58H30C50 88 80 60 112 118C70 96 50 112 0 112S-70 96-112 118Z" fill="#c25a78"/><path d="M-17 64C-32 10 16-10-7-62H17C34-10-8 14 21 64Z" fill="#3f9c5a"/><path d="M-12 14C-60 12-90-10-104-40C-60-44-26-26-10-2Z" fill="#7fd06a"/><path d="M14 2C56 6 88-14 104-46C64-50 30-34 14-12Z" fill="#7fd06a"/><path d="M4-78C-46-52-66-88-62-112C-36-116-18-104 4-82C-14-116 4-140 8-146C24-128 24-104 8-82C32-106 54-112 74-106C74-80 48-56 4-78Z" fill="#ff5a7a"/><circle cx="6" cy="-80" r="14" fill="#ffd24a"/><circle cy="86" r="29" fill="#ffd24a"/><circle cy="86" r="17" fill="#7a1f52"/></g>'}];
// A game on the Flipside has flip:1 and a page there. door is how far from its middle you walk in, h how high its sign hangs. Its building is a shape in hub/flipside.js.
const EVERY=[...LABS,...FLIPSIDE.filter(l=>l.page)];
/* The frozen pool on the Flipside where you skate (hub/rink.js), measured from its middle: r is how wide the ice is. */
const RINK={at:[25,61],r:13.5};
/* The caves under the Flipside (hub/caves.js), measured from its middle too. Points are [x, height, z], and 0 is the ground.
   mouths: the open ramps you walk down. paths: the tunnels. rooms: r how wide, y the floor, h how high; lake is the width of the water in it. */
const CAVES={
 mouths:[[[3,.3,24],[5,-6.6,42]],[[24,.3,-2],[42,-6.6,0]],[[-24,.3,0],[-42,-6.6,2]]],
 paths:[[[5,-6.6,42],[8,-11.2,53],[12,-15,64]],[[42,-6.6,0],[53,-11.2,3],[63,-15,7]],[[-42,-6.6,2],[-53,-11.2,4],[-63,-15,7]],
  [[22,-15,72],[42,-16.4,62],[60,-16.4,42],[72,-15,22]],[[4,-15,78],[-22,-16,72],[-38,-16,60],[-56,-16.2,40],[-72,-15,16]],[[74,-15,2],[62,-17,-24],[38,-17.6,-46],[14,-17,-46]],[[-72,-15,0],[-58,-17,-26],[-34,-17.6,-44],[2,-17,-45]]],
 rooms:[{id:'lake',name:'The blue lake',at:[14,77],r:16,y:-15,h:12.5,lake:10.5},{id:'hall',name:'The crystal hall',at:[77,10],r:15.5,y:-15,h:13},{id:'geode',name:'Inside a geode',at:[-74,8],r:11.5,y:-15,h:9.5},{id:'worms',name:'The glow-worm cave',at:[-34,65],r:8.5,y:-16,h:7},{id:'deep',name:'The biggest crystal',at:[8,-45],r:11,y:-17,h:11.5}]};
// The five coloured zones, as directions from the landing spot in degrees (0 is +x, 90 is +z). dots draws a dotted line where the zone starts.
const ZONES=[{name:'Universe in a tank',hue:'#7cc4ff',from:40.4,to:131.6,dots:1},{name:'Fun areas',hue:'#ff8fc8',from:131.6,to:189.1,dots:1},{name:'Recipe for Disaster',hue:'#ff8a45',from:189.1,to:226.4},{name:'Unnatural Selection',hue:'#7fe3a0',from:226.4,to:321.3,dots:1},{name:'Under construction',hue:'#f2dc55',from:321.3,to:400.4,dots:1}];
// The ground right around a game always has the colour of that game.
const zoneAt=(x,z)=>{const k=LABS.find(l=>l.id=='kitchen');if(k&&Math.hypot(x-k.at[0],z-k.at[1])<k.r+15)return ZONES[2];let a=Math.atan2(z,x)*180/Math.PI;while(a<40.4)a+=360;return ZONES.find(q=>a>=q.from&&a<q.to)||ZONES[0]};
