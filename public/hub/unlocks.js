// Clothes and pets you earn on the planet. Each line: what it is (its list in WEAR and its place there), what to do, whether it is done, and how far you are.
// Anything not listed here is free for everybody. Don't add something that used to be free, or people lose what they wear.
const duckN=S=>(S.ducks||[]).length,DUCKHAT=5,// about three quarters of the seven ducks
 medalIn=(id,k)=>S=>{const p=PLAY.find(q=>q.id==id),m=medalOf(p,id=='hoops'?S.best?.['Hoop dash']:S.top?.[id]);return m>=0&&m<=k},
 medalFor=(id,k)=>{const p=PLAY.find(q=>q.id==id);return`${MEDALS[k]} in ${p.name}: ${p.dur?p.medal[k]+' points':p.medal[k]+' seconds or less'}`},
 bestIn=id=>S=>{const v=id=='hoops'?S.best?.['Hoop dash']:S.top?.[id];return v?'Best: '+(id=='hoops'?v.toFixed(1)+'\u00a0s':v):''},
 medal=(id,k)=>[medalFor(id,k),medalIn(id,k),bestIn(id)],wins=S=>S.top?.football|0;
const EARNED={
 'hat.3':['Find every star shard',(S,P)=>S.shards.length>=P.shards.length,(S,P)=>`${S.shards.length} of ${P.shards.length}`],
 'hat.18':[`Find ${DUCKHAT} golden ducks`,S=>duckN(S)>=DUCKHAT,S=>`${duckN(S)} of ${DUCKHAT}`],
 'hat.19':['Find all ten secrets',S=>(S.eggs||[]).length>=SECRETS.length,S=>`${(S.eggs||[]).length} of ${SECRETS.length}`],
 'hat.24':['Win a football match on your own against Blue',S=>wins(S)>0],
 'hat.25':medal('bop',2),'hat.26':medal('stars',2),
 'face.12':['Gold in any mini game',S=>PLAY.some(p=>medalIn(p.id,0)(S))],
 'back.11':medal('hoops',2),'feet.8':medal('hoops',1),
 'pal.2':['Find all seven golden ducks',S=>duckN(S)>=DUCKS.length,S=>`${duckN(S)} of ${DUCKS.length}`],
 'pal.3':medal('bop',0),'pal.4':medal('stars',0),'pal.5':medal('hoops',0),
 'pal.6':['Win 3 football matches on your own against Blue',S=>wins(S)>2,S=>`${wins(S)} of 3`]};
const lockedOf=(k,i,S,P)=>{const e=EARNED[k+'.'+i];return e&&!e[1](S,P)?e:null};

/* Tells you when something new is waiting. What you were told is kept in S.extra.un. H: {S, P, toast, tone, save, busy()} */
function makeUnlocks(H){const{S,P}=H;let look=3,wait=0,due=[];const quiet=['hat.3','hat.19'],// these two have a message of their own
 X=()=>S.extra=S.extra&&typeof S.extra=='object'&&!Array.isArray(S.extra)?S.extra:{},told=id=>{const L=X().un||[];if(!L.includes(id))X().un=[...L,id]},nameOf=id=>{const[k,i]=id.split('.');return WEAR[k][i]};
 return{told,tick(dt){if((look-=dt)<0){look=.6;if(!Array.isArray(X().un)){X().un=[];if(duckN(S)>=DUCKS.length)told('hat.18')}const L=Object.keys(EARNED).filter(id=>!X().un.includes(id)&&EARNED[id][1](S,P));if(L.length){for(const id of L)told(id);H.save();const N=L.filter(id=>!quiet.includes(id));if(N.length){due.push(...N);wait=5}}}
  if(due.length&&(wait-=dt)<0&&!H.busy()){const N=due.map(nameOf);due=[];H.toast(N.length>1?`${N.length} new things unlocked`:'Unlocked: '+N[0].toLowerCase(),(N.length>1?N.slice(0,3).join(', ')+(N.length>3?' and more':'')+'. ':'')+'Waiting in the dressing room.',5000);[659,784,988,1319].forEach((f,i)=>H.tone(f,.4,.08,'triangle',i*.08))}}}}
