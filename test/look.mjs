// Pictures of the planet: node test/look.mjs [x z yaw pitch dist name]...
import{open,join,run,errs,sleep}from'./lib.mjs';run(async()=>{const a=await open();await sleep(1500);await a.shot('test/l-start.png');await join(a,'Tester',1);await sleep(5500);await a.shot('test/l-land.png');
const V=process.argv.slice(2).map(s=>s.split(','));for(const[n,x,z,yaw,p,d]of V){await a.ev(`__hub.at.set(${x},__hub.P.ground(${x},9,${z}),${z});__hub.set({yaw:${yaw},pitch:${p},dist:${d}});1`);await sleep(900);await a.shot('test/l-'+n+'.png')}
console.log(errs(a),await a.ev("__hub.P.q+' '+__hub.P.ren.info.render.triangles+' calls '+__hub.P.ren.info.render.calls"))});
