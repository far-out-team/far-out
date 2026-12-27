/* The places on the planet, laid out like the Crossroads design: everybody lands in the middle, and the three games are at the end of three equal roads.
   To add a place:
   1. put its page in labs/<id>/index.html and load ../../shared/lab.js first in its <head>
   2. give an entry here an id, name, line, page, place [x, z] and shape
   duel names the match two people can play there. Give it only to a lab that calls Match.invited() when it opens.
   r is how far its grounds reach (11 if left out) and k makes the building bigger.
   road: 1 is a road from the landing spot, 2 a dashed one. short is what a game's sign says from far away.
   Shapes: 'museum' (hub/museum.js), 'globe' (hub/globe.js), 'pot', 'site' (a building site) and 'plot' (a fenced piece of ground), for places still to come.
   Places without a page are part of the planet itself: 'wardrobe' (hub/closet.js), 'park' (hub/park.js) 'music' (hub/music.js), 'art' (hub/art.js) 'field' (hub/games.js) and 'stars' (hub/starstruck.js).
   room marks one you go into like a lab. sky marks the gate to the island in space. dig marks the tunnel to the other side (hub/flipside.js). */
const LABS=[
 {id:'animals',name:'Unnatural Selection',line:'Build an animal that survives',short:'Build an animal',page:'labs/animals/index.html',duel:'Animal fight',at:[10,-80],r:31,road:1,shape:'museum',glow:'#8dff9a'},
 {id:'space',name:'Universe in a tank',line:'Change the rules of space and watch',short:'Play with space',page:'labs/space/index.html',duel:'Copy that world',at:[0,76],r:16,k:1.45,road:1,shape:'globe',glow:'#8fb8ff'},
 {id:'kitchen',name:'Recipe for Disaster',line:'Throw things in, see what you made',short:'Cook something strange',page:'labs/kitchen/index.html',duel:'Cook-off',at:[-100,1],r:26,k:2.3,road:1,shape:'pot',glow:'#ffb04a'},
 {id:'wardrobe',name:'Dressing room',line:'Try on outfits, hats and wings',room:true,at:[69,-53],shape:'wardrobe',glow:'#ff8fc8'},
 {id:'park',name:'Playground',line:'Super slides, swings and a pool',at:[47,57],r:27,shape:'park',glow:'#2fc4d8'},
 {id:'music',name:'Music garden',line:'Play the plants, dance with friends',at:[-80,-70],r:17,shape:'music',glow:'#c98aff'},
 {id:'field',name:'Football field',line:'Alien football, first to 5 goals',at:[-103,49],r:17,shape:'field',glow:'#8fd45f'},
 {id:'starstruck',name:'Starstruck',line:'Lie down on an island in space and watch the stars',sky:true,at:[74,19],r:7,k:.6,road:2,shape:'stars',glow:'#8f9cff'},
 {id:'art',name:'Drawing garden',line:'Draw on giant flowers with friends',at:[88,-23],r:14,shape:'art',glow:'#ffb04a'},
 {id:'tunnel',name:'The tunnel',line:'Jump in and fall right through the planet',dig:true,at:[56,-21],r:14,shape:'tunnel',glow:'#f2dc55'}];
/* The Flipside: the other side of the planet, where the tunnel comes out (hub/flipside.js). FLIP is where it is: x and z of its middle, y of its ground, H metres from the ground to the core, R how far you can walk.
   Its places are in FLIPSIDE, with at measured from the middle. They are all still to come. Shapes: 'site' (crane), 'tower', 'wheel', 'dome' and 'rails'. */
const FLIP={x:-300,y:140,z:-300,H:140,R:82};
const FLIPSIDE=[
 {id:'flip1',name:'New area 1',line:'Coming soon',at:[4,-52],shape:'site',glow:'#f2dc55'},
 {id:'flip2',name:'New area 2',line:'Coming soon',at:[51,-14],shape:'wheel',glow:'#ff8f7a'},
 {id:'flip3',name:'New area 3',line:'Coming soon',at:[34,43],shape:'dome',glow:'#5fd0c0'},
 {id:'flip4',name:'New area 4',line:'Coming soon',at:[-27,47],shape:'rails',glow:'#b48cf0'},
 {id:'flip5',name:'New area 5',line:'Coming soon',at:[-51,-10],shape:'tower',glow:'#7cc4ff'}];
// The five coloured zones, as directions from the landing spot in degrees (0 is +x, 90 is +z). dots draws a dotted line where the zone starts.
const ZONES=[{name:'Universe in a tank',hue:'#7cc4ff',from:40.4,to:131.6,dots:1},{name:'Fun areas',hue:'#ff8fc8',from:131.6,to:189.1,dots:1},{name:'Recipe for Disaster',hue:'#ff8a45',from:189.1,to:226.4},{name:'Unnatural Selection',hue:'#7fe3a0',from:226.4,to:321.3,dots:1},{name:'Under construction',hue:'#f2dc55',from:321.3,to:400.4,dots:1}];
// The ground right around a game always has the colour of that game.
const zoneAt=(x,z)=>{const k=LABS.find(l=>l.id=='kitchen');if(k&&Math.hypot(x-k.at[0],z-k.at[1])<k.r+15)return ZONES[2];let a=Math.atan2(z,x)*180/Math.PI;while(a<40.4)a+=360;return ZONES.find(q=>a>=q.from&&a<q.to)||ZONES[0]};
