// Makes public/, the game as server.mjs hands it out. Usage: node build.mjs [game folder]
// carried/ holds copies of what was saved in the Claude version (one JSON document per line).
// No longer used: public/ is the real source now, and this would empty it first.
if(!process.argv.includes('--old-setup')){console.error('Not run. Edit the files in public/ directly. See CLAUDE.md.');process.exit(1)}
import fs from'fs';const game=process.argv[2]||'../unnatural-selection-multiplayer/game',out='public',lines=f=>fs.readFileSync('carried/'+f,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l));
if(fs.existsSync(out))for(const f of fs.readdirSync(out))fs.rmSync(out+'/'+f,{recursive:true,force:true});fs.cpSync(game,out,{recursive:true});fs.copyFileSync('rooms.js',out+'/shared/rooms.js');for(const f of['shared/p2p.js','README.md'])fs.rmSync(out+'/'+f,{force:true});
const saves=Object.fromEntries(lines('claude-saves.txt').map(d=>[d.id,d.data])),all=lines('claude-creatures.txt').map(d=>({id:d.id,...d.data})),[acct]=lines('claude-players.txt'),shelf=lines('claude-shelf-animals.txt')[0]?.data||{};
const strip=({by,...c})=>c,blank={neck:'normal',tail:'plain',heart:'normal',eyes:'side',bone:'solid',musc:null,diet:null,social:'solo',pat:'plain',hair:'none',pal:{},skin:null,limbs:null,breath:null,blood:null,mouth:null,birth:null,size:1,extras:[],invs:[],ad:{},color:0};
const players=[];for(const[slot,rec]of[['',acct.data],...Object.entries(acct.data).filter(([k])=>/^p_/.test(k)).map(([k,v])=>[k.slice(2),v])]){
 const record=Object.fromEntries(Object.entries(rec).filter(([k])=>!/^p_/.test(k))),S={};for(const g of['planet','animals','kitchen','space']){const s=saves['save-'+g+(slot?'-'+slot:'')];if(s)S[g]=s}
 // The main player's animals were saved in the shared world rather than in a personal save, so they are collected here.
 const own=slot?JSON.parse(shelf['p_'+slot]?.j||'{"list":[]}').list:[...(shelf.j?JSON.parse(shelf.j).list:[]),...all.filter(c=>c.by===acct.id).map(strip)];
 const v=S.animals?.v||{g:{biome:'savanna',a:blank,base:blank,gen:0,test:false,bonus:0,phase:'play',last:null},tab:'bone',mine:[],gone:[],wins:{},pvp:null,at:0},have=new Set((v.mine||[]).map(m=>m.id)),mine=[...(v.mine||[]),...own.filter(c=>!have.has(c.id)&&have.add(c.id))].sort((a,b)=>b.at-a.at);
 S.animals={v:{...v,mine},at:S.animals?.at||Date.now()};players.push({name:rec.name,record,saves:S,shelves:mine.length?{animals:{j:JSON.stringify({list:mine.map(({id,name,home,a,at})=>({id,name,home,a,at}))}),at:Date.now()}}:{}})}
const world=all.map(strip);for(const p of players)for(const m of p.saves.animals.v.mine)if(!world.some(c=>c.id===m.id))world.push(m);
fs.writeFileSync(out+'/shared/carried.js','// Saved in the Claude version and carried over by build.mjs.\nwindow.CARRIED='+JSON.stringify({players,creatures:world}).replace(/</g,'\\u003c')+';\n');
let h=fs.readFileSync(out+'/index.html','utf8');const at='<script src="shared/player.js"></script>';if(h.split(at).length!=2)throw new Error('index.html changed: player.js not found');
h=h.replace(at,'<script src="shared/carried.js"></script><script src="shared/rooms.js"></script>'+at).replace(/<meta name="claude:search"[^>]*>\n?/,'<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">\n');fs.writeFileSync(out+'/index.html',h);
console.log('Built public/ with',players.map(p=>p.name+': '+p.saves.animals.v.mine.length+' animals, '+(p.saves.kitchen?.v.found?.length||0)+' recipes').join('; '),'and',world.length,'animals in the shared world');
