/* The labs on the planet. To add one:
   1. put its page in labs/<id>/index.html and load ../../shared/lab.js first in its <head>
   2. give an entry here an id, name, line, page, place [x, z] and shape
   duel names the match two people can play there. Give it only to a lab that calls Match.invited() when it opens.
   r is how far its grounds reach (11 if left out) and k makes the building bigger.
   Shapes: 'museum' (hub/museum.js), 'dome', 'pot', 'site' (a building site, for labs still to come).
   Places without a page are part of the planet itself: 'wardrobe' (hub/closet.js), 'park' (hub/park.js) 'music' (hub/music.js) 'field' (hub/games.js) and 'stars' (hub/starstruck.js).
   room marks one you go into like a lab. sky marks the gate to the island in space. */
const LABS=[
 {id:'animals',name:'Unnatural Selection',line:'Build an animal that survives',page:'labs/animals/index.html',duel:'Animal fight',at:[0,-80],r:31,shape:'museum',glow:'#8dff9a'},
 {id:'space',name:'Universe in a tank',line:'Change the rules of space and watch',page:'labs/space/index.html',duel:'Copy that world',at:[-54,-24],r:16,k:1.45,shape:'dome',glow:'#8fb8ff'},
 {id:'kitchen',name:'Recipe for Disaster',line:'Throw things in, see what you made',page:'labs/kitchen/index.html',duel:'Cook-off',at:[52,-26],shape:'pot',glow:'#ffb04a'},
 {id:'wardrobe',name:'Dressing room',line:'Try on outfits, hats and wings',room:true,at:[27,-37],shape:'wardrobe',glow:'#ff8fc8'},
 {id:'park',name:'Playground',line:'Super slides, swings and a pool',at:[-66,34],r:27,shape:'park',glow:'#2fc4d8'},
 {id:'music',name:'Music garden',line:'Play the plants, dance with friends',at:[62,38],r:17,shape:'music',glow:'#c98aff'},
 {id:'field',name:'Football field',line:'Alien football, first to 5 goals',at:[-62,-68],r:17,shape:'field',glow:'#8fd45f'},
 {id:'starstruck',name:'Starstruck',line:'Lie down on an island in space and watch the stars',sky:true,at:[92,14],shape:'stars',glow:'#8f9cff'}];
