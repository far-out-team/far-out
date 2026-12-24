// Frames a player gets on the planet in front of the museum: [SITE=...] node test/planetperf.mjs [w h dpr]
import{open,join,run,errs,sleep}from'./lib.mjs';const[w=1536,h=864,dpr=1.25]=process.argv.slice(2).map(Number);
run(async()=>{const s=Date.now(),a=await open('',{w,h,dpr,mobile:w<820});console.log('opened in',Date.now()-s,'ms');await join(a,'Tester',1);await sleep(5500);
for(const[n,x,z,yaw]of[['landing',0,-20,0],['near',0,-42,0]]){await a.ev(`__hub.at.set(${x},__hub.P.ground(${x},9,${z}),${z});__hub.set({yaw:${yaw},pitch:.1,dist:9});1`);await sleep(1500);console.log(n,await a.ev("(async()=>{const T=[];let l=performance.now(),e=l+4000;while(l<e){await new Promise(requestAnimationFrame);const n=performance.now();T.push(n-l);l=n}T.sort((a,b)=>a-b);return JSON.stringify({fps:Math.round(1000/(T.reduce((a,b)=>a+b)/T.length)),worst:Math.round(T.at(-1)),q:__hub.P.q,ratio:__hub.P.ren.getPixelRatio()})})()"))}
console.log(errs(a))},80000);
