/* The labs on the planet. To add one:
   1. put its page in labs/<id>/index.html and load ../../shared/lab.js first in its <head>
   2. give an entry here an id, name, line, page, place [x, z] and shape
   duel names the match two people can play there. Give it only to a lab that calls Match.invited() when it opens.
   r is how far its grounds reach (11 if left out) and k makes the building bigger.
   Shapes: 'museum' (hub/museum.js), 'dome', 'pot', 'site' (a building site, for labs still to come). */
const LABS=[
 {id:'animals',name:'Unnatural Selection',line:'The museum of animals you can change',page:'labs/animals/index.html',duel:'Animal fight',at:[0,-80],r:31,shape:'museum',glow:'#8dff9a'},
 {id:'space',name:'Universe in a tank',line:'Change the rules of space and watch',page:'labs/space/index.html',duel:'Copy that world',at:[-54,-24],r:16,k:1.45,shape:'dome',glow:'#8fb8ff'},
 {id:'kitchen',name:'Recipe for Disaster',line:'Throw things in, see what you made',page:'labs/kitchen/index.html',duel:'Cook-off',at:[52,-26],shape:'pot',glow:'#ffb04a'},
 {id:'soon1',name:'Under construction',line:'A new lab will open here',at:[56,34],shape:'site',glow:'#e6f564'},
 {id:'soon2',name:'Under construction',line:'A new lab will open here',at:[-54,30],shape:'site',glow:'#e6f564'}];
