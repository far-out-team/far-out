// A friend in the room gets the new version of an animal you edit, and loses one you delete: node test/share.mjs
import{open,join,run,errs,sleep,H,lab,lw,all as P}from'./lib.mjs';const ok=(n,v)=>console.log(v?'pass':'FAIL',n);run(async()=>{
const a=await join(await open(),'old:pri'),c=await join(await open((await a.ev("ONLINE.link()")).slice(H.length)),'Ben');await a.wait("Net.peers.size==1",20000);
for(const p of P){await p.ev("__hub.goIn(LABS.find(l=>l.id=='animals'))");await p.wait("document.querySelector('#lab iframe')?.contentWindow.__fight&&lab?.classList.contains('ready')",60000)}
await lab(a,"document.querySelector('[data-v=zoo]').click()");await lab(c,"document.querySelector('[data-v=zoo]').click()");
const id=await lab(a,"document.querySelector('#zlist [data-ed]').dataset.ed"),was=await lab(a,`document.querySelector('#zlist [data-i="${id}"]').getAttribute('aria-label')`);ok('Ben sees it before: '+was,await lab(c,`document.querySelector('#zlist [data-i="${id}"]')?.getAttribute('aria-label')`)==was);
await lab(a,`document.querySelector('#zlist [data-ed="${id}"]').click()`);await lab(a,"ename.value='Edited beast';ename.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('esave').click()");
await lw(c,`document.querySelector('#zlist [data-i="${id}"]')?.getAttribute('aria-label')=='Look at Edited beast'`,15000);ok('Ben sees the edited one, once',await lab(c,"document.querySelectorAll('#zlist [aria-label=\"Look at Edited beast\"]').length")==1);
ok('Ben can’t edit it',!await lab(c,`!!document.querySelector('#zlist [data-ed="${id}"]')`));await sleep(2500);ok('it is in the saved progress',await a.ev("Object.keys(localStorage).some(k=>/far-out-save-animals/.test(k)&&JSON.parse(localStorage[k]).v.mine.some(m=>m.name=='Edited beast'))"));
await lab(a,`document.querySelector('[data-zf=mine]').click();document.querySelector('#zlist [data-del="${id}"]').click();document.querySelector('#dlg [data-sure]').click()`);await lw(c,`!document.querySelector('#zlist [data-i="${id}"]')`,15000);ok('and when it is deleted, Ben no longer sees it',1);
for(const p of P)console.log(errs(p))},100000);
