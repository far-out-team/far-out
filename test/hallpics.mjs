// Places in the museum hall: node test/hallpics.mjs name,x,z,yaw,pitch,dist ...  Pictures in test/k-*.png
import{open,join,run,errs,sleep,lab}from'./lib.mjs';run(async()=>{const a=await open();await join(a,'Tester',1);await a.ev("__hub.goIn(LABS.find(l=>l.id=='animals'))");await a.wait("lab.classList.contains('ready')",45000);await sleep(+process.env.W||9000);
for(const v of process.argv.slice(2)){const[n,x,z,y,p,d]=v.split(',');await lab(a,`__hall.at.x=${x};__hall.at.z=${z};Object.assign(__hall.view,{yaw:${y},pitch:${p||.1},dist:${d||6}});1`);await sleep(1900);await a.shot('test/k-'+n+'.png')}
console.log(errs(a),await lab(a,"JSON.stringify(__hall.info())"))});
