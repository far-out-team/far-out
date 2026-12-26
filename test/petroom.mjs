// Your pet and your new hat, seen by a friend in the same room: node test/petroom.mjs
import{open,join,run,errs}from'./lib.mjs';run(async()=>{const ok=(n,v,x='')=>console.log(v?'ok  ':'FAIL',n,x),code='pr'+Math.random().toString(36).slice(2,10),[a,b]=await Promise.all([open('#room-'+code,{w:640,h:360}),open('#room-'+code,{w:640,h:360})]);await join(a,'Ann');await join(b,'Ben');await a.wait("__hub.Net.peers.size==1",15000);
await a.ev("__hub.eggs.ducks;__hub.S.look={...__hub.S.look,pal:2,hat:21};Net.set({l:__hub.S.look});1");
await b.wait("[...__hub.pals.all].some(([id,p])=>id!='me'&&p.kind==2&&p.g.visible)",15000);ok('Ben sees the duck of Ann',true);ok('and the new hat',await b.ev("[...__hub.others.values()][0].a.look.hat==21"));ok('Ben has no pet himself',await b.ev("!__hub.pals.all.has('me')"));
await a.ev("Net.set({l:{...__hub.S.look,pal:99,hat:99}});1");await b.wait("![...__hub.pals.all.keys()].length",9000);ok('nonsense from another player is ignored',await b.ev("[...__hub.others.values()][0].a.look.hat==0"));
console.log(errs(a),errs(b))},80000)
