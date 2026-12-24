// Anatomy: turns an animal's parts into a skeleton (bones) and soft tissue (tapered capsules), then meshes them.
// Axes: x forward, y up, z sideways. A human-sized animal is about 2.2 units long.
const V=(x,y,z=0)=>[x,y,z],lerp=(a,b,t)=>a+(b-a)*t,mixp=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)],clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// True length in metres; the very smallest are enlarged so they can be seen.
const LEN=[.12,.55,1.9,2.6,6,24],lengthOf=c=>c.len||LEN[c.a.size],scaleFor=(size,len)=>Math.max(len||LEN[size],.38)/2.3;

function anatomy(a,sea){
 a=bodyOf(a);const b=a.b,has=x=>x=='hollow'?a.bone=='hollow':a.extras.includes(x),L=a.limbs,sk=a.skin,hv=Math.min(a.size,4)/4,tiny=a.size==0?1:a.size==1?.4:0;
 const fl=[],bn=[],org=[],o={flesh:fl,bones:bn,organs:org,hard:[],fins:[],wings:null,claws:[],swim:0,tailX:-.5,float:0};
 let RG='';const F=(p,q,r1,r2,x={})=>fl.push({p,q,r1,r2:r2??r1,k:.09,zs:1,reg:RG,...x}),B=(p,q,r,x={})=>bn.push({p,q,r1:r,r2:r,k:.02,zs:1,...x});
 const both=f=>{f(1);f(-1)},m=(p,s)=>[p[0],p[1],p[2]*s];
 // a limb: joints, flesh radii, bone radius, stride phase
 const limb=(J,R,br,ph,x={})=>{const g={ph,py:J[0][1],...x};for(let i=0;i<J.length-1;i++){const sw=Math.min(1,.35+i*.4);F(J[i],J[i+1],R[i],R[i+1],{k:i?.045:.1,limb:{...g,sw},ext:i>=J.length-3?1:.35*i});B(J[i],J[i+1],br*(i>1?.7:1),{limb:{...g,sw}});F&&bn.push({p:J[i+1],q:J[i+1],r1:br*1.45,r2:br*1.45,k:.02,zs:1,limb:{...g,sw}})}};
 const feathered=sk=='feathers',cold=a.blood!='warm',legsy=['legs','runner','claws'].includes(L);
 const own=b.climb||b.glide||b.pil,sprawl=b.six||legsy&&cold&&!own&&['scales','shell','moist',null].includes(sk)&&L!='runner',biped=L=='wings'||(feathered&&legsy&&!b.six&&!own);const nk=b.neck||0,NL=nk>0?nk:0;if(b.up==null&&nk&&!biped&&legsy&&!sprawl){b.up=nk>0?.62*nk:-.13;b.fw=nk>0?.95:.68;b.nr=nk>0?.86:1.2}if(biped&&nk){if(nk>0)b.longneck=nk;else b.nk=.45}
 const ball=p=>{if(b.tk=='club'){const r=.12*(b.club||1);F(p,p,r,r,{k:.05,reg:'legs'});B(p,p,r*.6);for(let i=0;i<5;i++){const f=i/5*6.28;o.hard.push({t:'horn',pts:[[p[0],p[1]+Math.sin(f)*r*.7,p[2]+Math.cos(f)*r*.7],[p[0]-.03,p[1]+Math.sin(f)*r*1.35,p[2]+Math.cos(f)*r*1.35],[p[0]-.05,p[1]+Math.sin(f)*r*1.75,p[2]+Math.cos(f)*r*1.75]],r:[.035,.022,.002]})}}};
 // tail built from a style: base point, direction and length
 const tailOf=(p,L0,r)=>{const t=b.tk,l=L0*({none:0,balance:1.55,grip:1.35,club:1.15,bushy:1}[t]||1)*(b.tl||1),y=p[1];if(t=='none')return[[p,V(p[0]-.07,y-.01)],[r,r*.7]];if(t=='grip')return[[p,V(p[0]-.3*l,y+.02),V(p[0]-.6*l,y-.1),V(p[0]-.78*l,y+.06),V(p[0]-.72*l,y+.24),V(p[0]-.56*l,y+.24),V(p[0]-.54*l,y+.12)],[r,r*.72,r*.6,r*.52,r*.42,r*.32,r*.2]];if(t=='bushy'){const u=b.bu||1;return[[p,V(p[0]-.2*l,y+.06),V(p[0]-.45*l,y+.02),V(p[0]-.78*l,y-.08)],[r*.8,r*1.7*u,r*2.1*u,r*.4]]}return[[p,V(p[0]-.34*l,y-.03),V(p[0]-.68*l,y-.1),V(p[0]-l,y-.12)],[r,r*.7,r*.45,t=='club'?r*.6:r*.14]]};
 const styled=(p,L0,r)=>{const[T,Q]=tailOf(p,L0,r);for(let i=0;i<T.length-1;i++)F(T[i],T[i+1],Q[i],Q[i+1],{k:.05,fz:b.tk=='bushy'?1.5:.8,reg:b.tk=='bushy'&&i?'hair':''});ball(T[T.length-1]);return T};
 const fat=(has('sleep')?.045:0)+(sk=='blubber'?.05:0)+hv*.05;
 let H,spine,head,dir=[1,-.1],hs=1-hv*.12+tiny*.28,neckR=.12,ribs=[.45,-.1],tail=null,chest=.29+fat;
 const lw=({strong:1.14,lean:.9}[a.musc]||1)*({dense:1.1}[a.bone]||1)*(b.lw||1)*(.74+hv*.7)*(has('hollow')?.85:1)*(L=='runner'?.74:1);

 const mo0=a.mouth;if(b.stand){
  const hop=b.stand=='hop',lwS=lw*(b.arm||1);o.plan='stand';H=(hop?.66:.96)*(b.leg||1)+hv*.08;const lean=hop?.42:.02,up=nk>0?.5*nk:nk<0?-.08:0,ch=(b.ch||1)*({strong:1.12,lean:.92}[a.musc]||1);chest=(hop?.23:.215)*ch+fat*.7;
  const c0=V(lean*.45,H+.26),c1=V(lean+.01,H+(hop?.44:.54)),n1=V(lean+.07+(hop?.08:0),c1[1]+.2+up*.6);
  F(V(hop?-.06:0,H),c0,hop?.21:.165,.15*ch+fat*.6,{zs:1.12,k:.1});F(c0,c1,.16*ch+fat*.6,chest,{zs:1.14,k:.1});F(c1,n1,.13+(nk<0?.03:0),nk>0?.075:.09,{k:.1,reg:'neck'});
  head=V(n1[0]+.05,n1[1]+.1+up*.4);F(n1,head,.08,.1,{k:.08,reg:'neck'});neckR=.12;dir=hop?[1,-.22]:[1,-.06];hs*=hop?.84:.9;
  spine=[V(hop?-.14:-.09,H+.02),V(c0[0]-.12,c0[1]),V(c1[0]-.13,c1[1]),V(n1[0]-.05,n1[1]),V(head[0]-.04,head[1]-.03)];ribs=null;o.tailX=hop?-.2:-.12;
  for(let i=0;i<10;i++){const t=i/9,c=mixp(c1,c0,t*.92),w=lerp(chest,.15*ch,t)*(i?1:.7);both(s=>{let pr=V(c[0]-.12,c[1]+.04);for(let j=1;j<=6;j++){const g=j/6*2.75,q=V(c[0]-.12+w*.95*(1-Math.cos(g))/1.9*1.15,c[1]+.04-.07*j/6,w*1.02*Math.sin(g)*s);B(pr,q,.0105);pr=q}})}
  both(s=>{F(V(c1[0],c1[1]+.05,.1*s),V(c1[0],c1[1]+.02,.23*s*ch),.08,.085*lwS,{k:.07});B(V(c1[0]+.06,c1[1]+.05,.03*s),V(c1[0],c1[1]+.05,.22*s),.014);B(V(c1[0]-.12,c1[1]+.03,.08*s),V(c1[0]-.12,c1[1]-.14,.12*s),.035,{zs:.6});
   const S=V(c1[0],c1[1]+.0,.235*s*ch),A=hop?[S,V(S[0]+.04,S[1]-.17,S[2]*1.1),V(S[0]+.2,S[1]-.24,S[2]*.85)]:[S,V(S[0]-.05,S[1]-.3,S[2]*1.18),V(S[0]+.1,S[1]-.54,S[2]*1.12)],ph=(hop?0:s>0?Math.PI:0);
   limb(A,[.075*lwS,.05*lwS,.034*lwS],.019*lwS,ph,hop?{}:{});const h=A[2];for(let i=0;i<4;i++){const e=V(h[0]+.08+(hop?0:.01),h[1]-(hop?.05:.1)+i*.012,h[2]+(i-1.5)*.03);F(h,e,.028*lwS,.014,{k:.02,limb:{ph,py:S[1],sw:1},ext:1});B(h,e,.007,{limb:{ph,py:S[1],sw:1}});if(hop)o.claws.push([e,[1,-.5,0],.04])}if(!hop)F(h,V(h[0]+.07,h[1]-.03,h[2]*.93),.024*lwS,.013,{k:.02,limb:{ph,py:S[1],sw:1},ext:1});
   const lp=hop?0:s>0?0:Math.PI,J=hop?[V(-.08,H,.14*s),V(.24,H*.66,.2*s),V(-.2,H*.24,.17*s),V(-.08,.05,.17*s),V(.26,.035,.18*s)]:[V(0,H-.02,.095*s),V(.05,H*.53,.115*s),V(-.03,.1,.115*s),V(.04,.045,.12*s),V(.15,.03,.125*s)];
   limb(J,hop?[.2*lw**.5,.1*lw,.045*lw,.045*lw,.04*lw]:[.125*lw**.6,.072*lw,.045*lw,.05*lw,.036*lw],.028*lw,lp);if(!hop)F(V(-.05,H*.42,.115*s),V(-.05,H*.26,.115*s),.06*lw,.045*lw,{k:.06,limb:{ph:lp,py:H,sw:.75}});
   const f=J[4];for(let i=0;i<(hop?3:5);i++){const e=V(f[0]+.07-Math.abs(i-(hop?1:0))*.012,.02,f[2]+(i-(hop?1:2))*.026);F(f,e,.026*lw,.017,{k:.016,limb:{ph:lp,py:H,sw:1},ext:1});if(hop||mo0=='fangs')o.claws.push([e,[1,-.3,0],.04])}
   if(has('web'))o.fins.push({ribs:[-1,0,1].map(i=>[V(f[0]-.06,.03,f[2]),V(f[0]+.12,.018,f[2]+i*.07)]),web:1})});
  if(hop&&b.tk!='none'&&(!b.tk||b.tk=='balance'||b.tk=='club')){tail=[V(-.2,H-.02),V(-.52,H-.22),V(-.92,.14),V(-1.4*(b.tk=='balance'?1.2:1),.06)];const Q=[.13,.1,.07,.03];for(let i=0;i<3;i++)F(tail[i],tail[i+1],Q[i],Q[i+1],{k:.07});ball(tail[3])}else if(b.tk&&b.tk!='none')tail=styled(V(hop?-.2:-.13,H-.01),.85,.065);
 }else if(L=='arms'){
  o.plan='arms';o.swim=.45;o.float=sea?1:0;o.soft=1;H=.44;chest=.2+fat*.5;const al=b.arm||1;
  F(V(-.36,H+.34),V(-.12,H+.14),.17+fat*.5,.2+fat*.5,{k:.12});F(V(-.12,H+.12),V(.06,H),.17,.17,{k:.1,reg:'neck'});head=V(.06+NL*.2,H+.1+NL*.35);if(NL)F(V(.04,H+.05),head,.12,.12,{reg:'neck'});spine=[V(-.42,H+.3),V(-.2,H+.24),V(.0,H+.16),V(.1+NL*.2,H+.13+NL*.33)];ribs=null;dir=[1,-.12];hs*=.95;neckR=0;o.tailX=-.1;b.muz=.3*(b.muz||1);
  for(let i=0;i<8;i++){const f=(i+.5)/8*6.2832,dx=Math.cos(f),dz=Math.sin(f),N=9,P=[];for(let j=0;j<=N;j++){const t=j/N,r=(.09+.86*al*t)*(dx<0?1.12:1),w=Math.sin(t*5+i*1.7)*.09*t,y=Math.max(.035,(H-.06)*(1-t*2.1)**2*(t<.47?1:0)+.04)+(t>.72?(t-.72)*(.5+.5*Math.sin(i*2.3)):0);P.push(V(.02+dx*r-dz*w,y,dz*r+dx*w))}
   for(let j=0;j<N;j++){const r=t=>.075*(1-t)**.8*lw**.4+.011;F(P[j],P[j+1],r(j/N),r((j+1)/N),{k:j?.02:.08,ext:.7,limb:{ph:i*1.9,py:H,sw:.25+.12*j/N}});if(j%1==0&&j>0){const q=P[j],h=r(j/N);for(const k of[0,.5]){const u=mixp(P[j],P[j+1],k);o.suck=(o.suck||[]);o.suck.push([V(u[0]-dz*h*.5,u[1]-h*.55,u[2]+dx*h*.5),h*.32],[V(u[0]+dz*h*.5,u[1]-h*.55,u[2]-dx*h*.5),h*.32])}}}}
 }else if(biped){
  o.plan='biped';H=({wings:.62,runner:1.12,legs:.72,claws:.6}[L]+hv*.1)*(b.leg||1)*(b.thinleg?1.12:1);const T=L=='runner';
  chest=.25+fat;spine=[V(-.5,H+.06),V(-.25,H+.16),V(.05,H+.2),V(.3,H+.24)];
  F(V(-.42,H+.02),V(-.1,H+.04),.13,.23,{zs:.9});F(V(-.1,H+.04),V(.22,H+.1),.24+fat,.22+fat,{zs:.92});F(V(.1,H-.06),V(.32,H+.06),.16,.17,{zs:.8});
  const nk=T?[V(.32,H+.2),V(.5,H+.42),V(.5,H+.78),V(.6,H+1.0)]:[V(.3,H+.2),V(.45,H+.36),V(.5,H+.5),V(.56,H+.6)];
  if(b.longneck){nk[1]=V(.52,H+.34);nk[2]=V(.4,H+.95);nk[3]=V(.56,H+1.3)}if(b.nk)for(let i=1;i<4;i++)nk[i]=mixp(nk[0],nk[i],b.nk);
  for(let i=0;i<3;i++)F(nk[i],nk[i+1],[.15,.085,.07][i]*(T?.85:1.1),[.085,.07,.075][i]*(T?.85:1.1)*(b.longneck?.72:1),{fz:.6,reg:'neck'});
  spine.push(...nk.slice(1));head=nk[3];hs*=.72;dir=[1,-.12];
  tail=[V(-.5,H+.04),V(-.66,H+.03)];F(tail[0],tail[1],.09,.03);if(b.tk&&b.tk!='none'&&b.tk!='bushy'&&(!feathered||b.tk!='balance'))tail=styled(tail[0],.95,.07);
  const f=V(.02,0,.13);both(s=>{const J=[V(-.08,H,.12*s),V(.12,H*.66,.14*s),V(-.12,H*.34,.13*s),V(.02,.045,.13*s)];
   const tl=lw*(b.thinleg?.6:1);limb(J,[.15*tl,.075*tl,.03*tl,.026*tl],.02*tl,s>0?0:Math.PI);
   for(const an of[-.45,0,.45,Math.PI]){const l=an==Math.PI?.09:.17,e=V(.02+Math.cos(an)*l,.022,.13*s+Math.sin(an)*l);F(J[3],e,.024*lw,.015*lw,{k:.02,limb:{ph:s>0?0:Math.PI,py:H,sw:1},ext:1});o.claws.push([e,[Math.cos(an),-.25,Math.sin(an)],.05])}
   if(has('web'))o.fins.push({ribs:[-.45,0,.45].map(an=>[V(.02,.03,.13*s),V(.02+Math.cos(an)*.17,.02,.13*s+Math.sin(an)*.17)]),web:1})});
  const sp=L=='wings'&&!b.fold?1:0;
  both(s=>{const wg=b.wing||1,W=sp?[V(.2,H+.2,.15*s),V(-.02,H+.36,(.15+.33*wg)*s),V(.2,H+.5,(.15+.71*wg)*s),V(.02,H+.56,(.15+1.07*wg)*s)]:[V(.18,H+.16,.2*s),V(-.12,H+.08,.27*s),V(.06,H-.02,.27*s),V(-.1,H,.27*s)];
   for(let i=0;i<3;i++){F(W[i],W[i+1],[.085,.05,.03][i],[.05,.034,.014][i],{k:.05,wing:sp});B(W[i],W[i+1],[.022,.018,.012][i],{wing:sp});}
   (o.wings=o.wings||[]).push({W,s,sp})});
  ribs=[.28,-.18];o.tailX=-.45;
  B(V(.05,H-.1),V(.34,H-.02),.02);if(sp)B(V(.12,H-.2),V(.34,H-.02),.018); // keel
 }else if(L=='fins'){
  o.plan='fish';o.swim=1;o.float=1;H=.42;chest=.25+fat;const z=.62,SH=b.shark;
  F(V(.78,H),V(.38,H+.01),.13,.25+fat,{zs:z,k:.14});F(V(.38,H+.01),V(-.2,H+.02),.26+fat,.2+fat,{zs:z,k:.14});F(V(-.2,H+.02),V(-.78,H+.03),.2+fat*.6,.075,{zs:z,k:.14});F(V(-.78,H+.03),V(-.98,H+.03),.07,.055,{zs:.5});
  spine=[V(-1,H+.05),V(-.6,H+.07),V(-.1,H+.1),V(.35,H+.12),V(.62,H+.1)];head=V(.74,H+.02);hs*=.98;dir=[1,-.04];neckR=0;ribs=[.4,-.35];o.tailX=.35;
  const fan=(b1,b2,t1,t2,n,bow=.0)=>o.fins.push({ribs:Array.from({length:n},(_,i)=>{const t=i/(n-1),A=mixp(b1,b2,t),T=mixp(t1,t2,t);T[0]+=bow*Math.sin(Math.PI*t);return[A,T]})});
  fan(V(-.94,H+.075),V(-.94,H-.02),V(-1.4,H+(SH?.52:.42)),V(-1.4,H-.36),15,SH?.3:.24);if(SH){fan(V(.24,H+.24),V(-.12,H+.2),V(-.16,H+.64),V(-.2,H+.6),9);fan(V(-.62,H+.09),V(-.72,H+.07),V(-.78,H+.17),V(-.8,H+.16),5)}else fan(V(.22,H+.22+fat),V(-.42,H+.15),V(-.02,H+.52),V(-.58,H+.24),14);fan(V(-.3,H-.15),V(-.62,H-.07),V(-.44,H-.38),V(-.72,H-.14),9);
  both(s=>{fan(V(.42,H-.03,.15*s),V(.38,H-.12,.14*s),V(.08,H-.1,.46*s),V(.2,H-.32,.32*s),9);fan(V(.12,H-.21,.05*s),V(.02,H-.2,.05*s),V(-.06,H-.42,.14*s),V(-.12,H-.34,.1*s),6)});
  if(NL){const h=V(head[0]+.5*NL,head[1]+.16*NL);F(V(.6,H+.02),h,.17,.1,{zs:.7,k:.12,reg:'neck'});spine.push(V(h[0]-.08,h[1]+.04));head=h}ball(V(-1.02,H+.03));
 }else if(L=='flippers'){
  const whale=sk!='shell'&&(sea||a.mouth=='filter'||a.size>=4),big=whale&&a.mouth=='filter',sperm=whale&&(b.sperm||a.size==5&&!big);o.own=big||sperm;o.plan=whale?'whale':'seal';o.swim=whale?.6:.1;o.float=whale||sea?1:0;H=whale?.45:.34;chest=.3+fat;
  if(big){F(V(.6,H),V(.05,H),.21,.24+fat*.5,{k:.16});F(V(.05,H),V(-.55,H+.02),.24+fat*.5,.145,{k:.16});F(V(-.55,H+.02),V(-1.15,H+.06),.145,.045,{k:.14})}else if(sperm){F(V(.6,H+.02),V(.1,H),.26,.27+fat*.4,{k:.16});F(V(.1,H),V(-.5,H+.02),.27+fat*.4,.17,{k:.16});F(V(-.5,H+.02),V(-1.15,H+.06),.17,.05,{k:.14})}
  if(whale){if(!o.own){
   F(V(.62,H),V(.2,H),.25+fat,.31+fat,{k:.16});F(V(.2,H),V(-.4,H+.02),.31+fat,.2+fat*.6,{k:.16});F(V(-.4,H+.02),V(-1.1,H+.06),.2+fat*.6,.05,{k:.14})}
   spine=[V(-1.15,H+.07),V(-.7,H+.1),V(-.2,H+.14),V(.3,H+.17),V(.6,H+.14)];head=V(.72,H+.03);o.tailX=-.1;
   both(s=>F(V(-1.1,H+.06),V(-1.42,H+.08,.42*s),.05,.012,{k:.08,ys:.35,ext:1}));both(s=>F(V(-1.18,H+.06),V(-1.36,H+.07,.2*s),.05,.03,{k:.08,ys:.35,ext:1}));
   if(!sperm)F(V(big?-.72:-.36,H+(big?.13:.24)),V(big?-.86:-.58,H+(big?.2:.42)),big?.03:.07,.012,{zs:.35});
  }else{
   F(V(.42,H+.12),V(.05,H),.26+fat,.29+fat,{k:.16});F(V(.05,H),V(-.5,H-.1),.29+fat,.17+fat*.6,{k:.16});F(V(-.5,H-.1),V(-.98,.1),.17+fat*.5,.06,{k:.12});
   spine=[V(-1,.12),V(-.6,H-.02),V(-.1,H+.12),V(.35,H+.24),V(.6,H+.42)];head=V(.78,H+.5);F(V(.42,H+.14),V(.72,H+.46),.22+fat*.7,.13,{k:.12});o.tailX=-.6;
   both(s=>F(V(-.96,.1,.03*s),V(-1.34,.05,.2*s),.06,.02,{k:.06,ys:.4,ext:1}));
  }
  if(NL){const h=V(head[0]+.42*NL,head[1]+(whale?.2:.4)*NL);F(V(whale?.55:.62,H+(whale?.04:.36)),h,whale?.2:.16,.1,{k:.12,reg:'neck'});spine.push(V(h[0]-.08,h[1]));head=h}
  both(s=>{const J=whale?[V(.36,H-.12,.24*s),V(.22,H-.24,.46*s),V(.0,H-.32,.72*s)]:[V(.36,H-.04,.24*s),V(.32,.14,.42*s),V(.12,.04,.66*s)];
   F(J[0],J[1],.1,.075,{ys:.5,ext:.6});F(J[1],J[2],.085,.03,{ys:.32,ext:1});B(J[0],J[1],.03);for(let i=0;i<4;i++)B(J[1],[J[2][0]+(i-1.5)*.05,J[2][1],J[2][2]+(1.5-i)*.03*s],.011)});
  neckR=0;ribs=[.45,-.3];
 }else if(L=='slither'){
  o.plan='snake';o.swim=1.1;H=.1;chest=.095+fat*.3;spine=[];const n=22;
  for(let i=0;i<=n;i++){const t=i/n;spine.push(V(-1.55+2.2*t,.085+Math.max(0,t-.86)*1.7,.26*Math.sin(t*9)*(t>.86?1-(t-.86)*6:1)*(.6+.4*t)))}
  const R=t=>(.018+.085*Math.min(1,t*2.2))*(t>.85?1-(t-.85)*1.8:1)*(1+hv*.6);
  for(let i=0;i<n;i++)F(spine[i],spine[i+1],R(i/n)+fat*.3,R((i+1)/n)+fat*.3,{k:.03});
  head=[spine[n][0]+.05,spine[n][1]+.02,spine[n][2]];hs*=.62;dir=[1,-.08];neckR=0;ribs=null;o.tailX=.5;
 }else if(sprawl||!L){
  o.plan=L?'sprawl':'raw';H=L?.34+hv*.12:.27;const frog=sk=='moist';chest=.24+fat+(frog?.03:0);
  F(V(.42,H+.02),V(.05,H),chest,chest*1.04,{ys:.78});F(V(.05,H),V(-.48,H),chest*1.02,chest*.68,{ys:.8});
  spine=[V(-.5,H+.08),V(-.2,H+.13),V(.15,H+.15),V(.45,H+.13),V(.68,H+.12)];head=V((nk<0?.72:.8)+NL*.3,H+.08+NL*.5);if(NL)spine[4]=V(head[0]-.1,head[1]);dir=[1,-.05];hs*=frog?1.12:.98;
  F(V(.42,H+.03),V(head[0]-.04,head[1]-.01),chest*.8,.13,{reg:'neck'});ribs=[.4,-.25];
  if(L){both(s=>{
   const ph=s>0?0:Math.PI,g=L=='claws'?1.2:1;
   limb([V(.4,H,.17*s),V(.34,H+.05,.42*s),V(.46,.1,.5*s),V(.5,.035,.52*s)],[.1*lw*g,.062*lw*g,.045*lw,.045*lw],.022*lw,ph);
   const hk=frog?V(-.1,H+.12,.44*s):V(-.36,H+.08,.42*s);
   limb([V(-.46,H,.13*s),hk,V(frog?-.52:-.56,.13,.46*s),V(-.44,.035,.5*s)],[.13*lw*(frog?1.25:1),.08*lw*(frog?1.1:1),.05*lw,.045*lw],.025*lw,ph+Math.PI);if(b.six)limb([V(-.03,H,.17*s),V(-.03,H+.1,.46*s),V(-.03,.1,.6*s),V(.0,.035,.64*s)],[.09*lw,.055*lw,.04*lw,.04*lw],.022*lw,ph+Math.PI);
   for(const[c,p]of[[V(.5,.035,.52*s),ph],[V(-.44,.035,.5*s),ph+(b.six?0:Math.PI)],...(b.six?[[V(.0,.035,.64*s),ph+Math.PI]]:[])]){const R=[];for(let i=0;i<5;i++){const an=(-.75+i*.38)*s,l=(.13+.03*Math.sin(i/4*3.1))*(frog?1.4:1),e=V(c[0]+Math.cos(an)*l,.016,c[2]+Math.sin(an)*l+.02*s);F(c,e,.026*lw,.014*lw,{k:.02,limb:{ph:p,py:H,sw:1},ext:1});R.push([c,e]);if(!frog)o.claws.push([e,[Math.cos(an),-.3,Math.sin(an)],L=='claws'?.1:.05])}
    if(has('web')||frog)o.fins.push({ribs:R,web:1})}})}
  if(L&&!(frog&&!has('venom')))tail=[V(-.5,H+.02),V(-.85,H-.06),V(-1.25,H*.45),V(-1.7,.05,.12)];else if(!L)tail=[V(-.5,H),V(-.72,H-.08)];
  if(L&&b.tk){tail=null;const T=styled(V(-.5,H+.02),1.05,.11);if(b.tk!='none')tail=T}else if(tail)for(let i=0;i<tail.length-1;i++)F(tail[i],tail[i+1],L?[.14,.09,.05][i]:.1,L?[.09,.05,.012][i]:.04,{k:.07});
 }else{
  // upright four-legged body
  const R=L=='runner',D=L=='claws';o.plan='quad';H=((R?1.02:D?.56:.76)+hv*.12)*(b.leg||1);chest=((R?.27:.29)+fat)*(b.ch||1)*({strong:1.06,lean:.93}[a.musc]||1);const lo=R?.42:.33,big=a.size==4;
  const pred=a.mouth=='fangs',bar=R?.0:.02;
  F(V(.44,H+.02),V(.05,H+.04),chest,chest*.95,{zs:.82});F(V(.05,H+.05),V(-.42,H+.1),chest*.9,chest*(R?.62:.78),{zs:.86});F(V(-.42,H+.1),V(-.6,H+.08),.21+fat*.6,.17+fat*.5,{zs:.92});
  F(V(.5,H-.02),V(.6,H+.06),.17,.14,{zs:.8}); // brisket
  F(V(.3,H+.22),V(.46,H+.26),.09,.1,{zs:.7}); // withers
  const up=(R?.62:big?.2:D?.14:.3)+(b.up||0)+(R?0:.05),fw=(R?.42:.46)*(b.fw||1),nr=b.nr||1;if(b.wither)F(V(.28,H+.28),V(.4,H+.36),.12,.13,{zs:.6});head=V(.6+fw*.9,H+.18+up);
  spine=[V(-.62,H+.2),V(-.3,H+.24),V(.1,H+.23),V(.42,H+.25),V(.66,H+.28+up*.35),V(head[0]-.1,head[1]-.02)];
  F(V(.48,H+.14),V(.72,H+.16+up*.45),.2*nr*(b.ch||1)+fat*.5,.135*nr+fat*.4,{zs:.72,k:.12,fz:1,reg:'neck'});F(V(.72,H+.16+up*.45),V(head[0]-.03,head[1]-.02),.135*nr+fat*.4,.11*(b.head||1)+fat*.3,{zs:.8,k:.1,fz:1,reg:'neck'});
  if(a.hair=='mane'){const u=b.ruff||1;F(V(.62,H+.12+up*.4),V(head[0]-.12,head[1]-.03),.29*u,.25*u,{reg:'hair',k:.1,mane:1});F(V(.6,H-.06),V(.72,H+.1+up*.3),.17*u,.2*u,{reg:'hair',k:.1,mane:1})}
  dir=[1,R?-.42:big?-.45:-.2];
  both(s=>{const ph=s>0?0:Math.PI,z=.17*s;
   F(V(.34,H+.18,.13*s),V(.52,H-.06,.17*s),.11,.12,{zs:.7});F(V(.36,H-.1,.16*s),V(.42,H-.24,.17*s),.1,.07,{zs:.8}); // scapula, triceps
   B(V(.32,H+.24,.12*s),V(.52,H-.02,.17*s),.03,{zs:.5});
   limb(b.pil?[V(.47,H-.02,z),V(.46,H*.62,z*1.06),V(.45,H*lo,z*1.05),V(.45,.09,z*1.05),V(.49,.04,z*1.05)]:[V(.5,H-.02,z),V(.38,H*.64,z*1.06),V(.45,H*lo,z*1.03),V(.45,.09,z),V(.54,.04,z)],[.12*lw,.075*lw*(D?1.3:1),.05*lw*(D?1.35:1),.042*lw*(D?1.35:1),.055*lw*(D?1.25:1)],.027*lw,ph);
   limb(b.pil?[V(-.5,H+.02,.13*s),V(-.46,H*.6,z*1.05),V(-.5,H*lo,z*1.05),V(-.5,.09,z*1.05),V(-.46,.04,z*1.05)]:[V(-.5,H+.04,.13*s),V(-.32,H*.62,z*1.05),V(-.64,H*lo*1.08,z),V(-.55,.09,z),V(-.46,.04,z)],[.19*lw**.5,.095*lw,.045*lw,.042*lw,.055*lw],.03*lw,ph+Math.PI);
   F(V(-.6,H+.06,.12*s),V(-.5,H*.72,.16*s),.13,.09,{zs:.75}); // hamstrings
   for(const[x,p]of[[.54,ph],[-.46,ph+Math.PI]]){const g={ph:p,py:H,sw:1};
    if(b.pd)F(V(x-.01,.045,z),V(x+.07,.03,z),.075*b.pd*lw**.5,.07*b.pd*lw**.5,{k:.03,ys:.6,limb:g,ext:1});
    if(b.climb){for(let i=0;i<4;i++){const e=V(x+.17*(b.arm||1)-Math.abs(i-1.5)*.02,.025,z+(i-1.5)*.04);F(V(x-.02,.05,z),e,.034,.018,{k:.018,limb:g,ext:1});B(V(x-.02,.05,z),e,.009,{limb:g})}F(V(x-.02,.05,z),V(x+.06,.025,z*.62),.03,.018,{k:.018,limb:g,ext:1})}
    else if(R||b.pil||(big&&!pred)||a.mouth=='grazer'&&!b.glide){for(const d of[-1,1])o.hard.push({t:'hoof',at:V(x+.02,.035,z+d*.026*lw),r:.036*lw,limb:g})}
    else for(let i=0;i<4;i++){const e=V(x+.075-Math.abs(i-1.5)*.02,.03,z+(i-1.5)*.036*lw);F(V(x,.045,z),e,.034*lw,.026*lw,{k:.018,limb:g,ext:1});o.claws.push([[e[0]+.02,e[1]+.005,e[2]],[1,-.35,0],D?.13:.05]);if(has('web')&&i<3)o.fins.push({ribs:[[V(x,.03,z),e],[V(x,.03,z),V(e[0],.02,z+(i-.5)*.036*lw)]],web:1})}}});
  ribs=[.42,-.12];const tl=R?.45:.8,tk=b.tail??1,bu=b.bush?2.1*b.bush:1;tail=[V(-.7,H+.16),V(-.7-.2*Math.min(1,tk+.2),H+.16-.12*tk),V(-.7-.3*tk-.02,H+.14-.34*tk),V(-.7-(.25+.12*tl)*tk-.03,H+.12-(.32+.28*tl)*tk)];if(b.bush)tail=[V(-.68,H+.14),V(-.86,H+.06),V(-1.06,H-.06),V(-1.28,H-.1)];
  if(b.glide)both(s=>o.fins.push({mem:1,ribs:Array.from({length:13},(_,i)=>{const t=i/12,m=1+.0*t,u=b.mem||1;return[V(lerp(.46,-.52,t),H+.05,.2*s),V(lerp(.45,-.56,t),H*lerp(.3,.36,t)+.13*Math.sin(t*Math.PI),(.2+.17*u*Math.sin(t*Math.PI)**.6)*s)]})}));
  if(b.tk){tail=styled(V(-.66,H+.15),.95,.062);if(b.tk=='none')tail=null}else for(let i=0;i<3;i++)F(tail[i],tail[i+1],[.06,.036*bu,.028*bu][i],[.036*bu,.028*bu,.022][i]*(i==2&&b.tuft?2.2:1),{k:.05,fz:i==2?1.3:.7,reg:i==2?'hair':''});
 }

 // skull and jaws
 hs*=b.head||1;RG='face';const d=dir,n=Math.hypot(...d),u=[d[0]/n,d[1]/n],at=(f,h,z=0)=>[head[0]+(u[0]*f-u[1]*h)*hs,head[1]+(u[1]*f+u[0]*h)*hs,head[2]*1+z*hs];
 const mo=a.mouth;if(o.plan=='whale'&&!o.own)hs*=1.2;o.at=at;o.hs=hs;const big0=o.plan=='whale'&&mo=='filter',bird=biped&&mo=='beak',rep=['scales','shell','moist'].includes(sk)||['sprawl','snake'].includes(o.plan),fish=o.plan=='fish';
 const ml=(b.muz||1)*(b.trunk?.7:1)*{grazer:.32,fangs:rep?.32:.235,beak:.1,filter:o.plan=='whale'?.62:.4}[mo]||.2,me=(b.me||1)*{grazer:.09,fangs:rep?.078:.09,beak:.075,filter:o.plan=='whale'?.12:.1}[mo]||.09,wz=rep&&!bird&&!fish?1.25:.9;
 if(o.own){if(mo=='filter'){F(at(-.1,.0),at(ml,.0),.2,.075,{k:.12,ys:.8,zs:.95});F(at(-.1,-.05),at(ml*.98,-.05),.215,.09,{k:.05,reg:'belly',ys:.85})}else{F(at(-.12,.02),at(.42,.05),.27,.23,{k:.14,zs:.8});F(at(-.02,-.21),at(.4,-.2),.05,.03,{k:.04,reg:'belly'})}}else{
 F(at(-.02,.035),at(.06,.035),.158+(has('smart')?.035:0),.13,{k:.07,zs:wz*.95,fz:.5});if(has('smart'))F(at(-.04,.12),at(.05,.13),.12,.11,{k:.07,fz:.5});
 if(neckR==0&&o.plan!='snake')F([head[0]-.12,head[1],0],at(.05,0),.2,.14,{k:.14,zs:fish?.7:.95});
 F(at(.08,-.005),at(ml,-.035),big0?.17:.115,me,{k:.07,zs:wz*.86,fz:.12,muz:1}); // upper jaw
 F(at(.02,-.075),at(ml*.96,-.105),.075,me*.62,{k:.045,zs:wz*.86,fz:.12,muz:1}); // lower jaw
 both(s=>{F(at(.03,-.03,.075*s),at(.1,-.07,.075*s),.07+(mo=='fangs'?.016:0)+(has('venom')?.03:0),.055,{k:.05,fz:.4});F(at(.07,.085,.07*s),at(.15,.075,.085*s),.03,.022,{k:.04,fz:.2});F(at(.12,.02,.075*s),at(.2,-.01,.06*s),.035,.03,{k:.04,fz:.15})}); // jaw muscle, brow, cheekbone
 }if(a.hair=='mane'&&o.plan=='quad'){const u=b.ruff||1;if(u>=1)F(at(-.12,.02),at(-.04,.03),.215,.2,{reg:'hair',k:.05,mane:1})}
 if(b.trunk){const y0=at(ml,-.02),T=[at(ml*.6,.0),[y0[0]+.1,y0[1]-.1,0],[y0[0]+.16,y0[1]-.36,0],[y0[0]+.12,y0[1]-.64,0],[y0[0]+.16,y0[1]-.84,0],[y0[0]+.28,y0[1]-.9,0]];for(let i=0;i<5;i++)F(T[i],T[i+1],[.14,.11,.085,.066,.055][i],[.11,.085,.066,.055,.045][i],{k:.05,trunk:1})}
 if(b.tusk)both(s=>{const w=o.plan=='seal',A=at(ml*.72,-.1,.085*s),l=b.tusk*.3;o.hard.push({t:'horn',tusk:1,pts:w?[A,[A[0]+.03,A[1]-l*.5,A[2]*1.05],[A[0]+.02,A[1]-l,A[2]*.95]]:[A,[A[0]+l*.55,A[1]-l*.42,A[2]*1.4],[A[0]+l*1.15,A[1]-l*.36,A[2]*1.5],[A[0]+l*1.5,A[1]-l*.08,A[2]*1.3]],r:w?[.026,.02,.003]:[.036,.032,.022,.004]})})
 if(has('sonar')&&(fish||o.float)&&!o.own)F(at(.12,.1),at(ml*.6,.08),.12,.08,{k:.08});
 if(o.own)both(s=>F(at(mo=='filter'?.06:.0,mo=='filter'?-.03:-.165,.2*s),at(ml*.96,mo=='filter'?-.03:-.165,(mo=='filter'?.075:.1)*s),.007,.007,{neg:1,k:.02,dark:.8}));if(mo&&mo!='beak'&&!o.own)both(s=>{F(at(ml*.42,-.082,me*wz*1.02*s),at(ml+.02,-.075,me*.8*wz*s),.006,.006,{neg:1,k:.02,dark:.7});F(at(ml+.02,-.075,me*.8*wz*s),at(ml+me*.94,-.07),.006,.006,{neg:1,k:.02,dark:.7})});
 if(!fish&&mo!='beak'&&!o.own)both(s=>F(at(ml+me*.86,.0,.03*s),at(ml+me*1.05,.01,.036*s),.011,.011,{neg:1,k:.012,dark:1}));
 const er=(b.eye||1)*(has('night')?.05:a.size>=2?.034:.041)*(1+tiny*.25-hv*.25)*(sk=='moist'?1.08:1);let ex=o.own?.02:fish||rep?.13:.135,ez=(fish?.074:rep?.088*wz*.86:.098)+(has('smart')?.012:0)-er*.12+(o.own?.105:0);const ey0=o.own?-.075:rep&&o.plan!='snake'?.085:.055,fr=b.eyes=='front'&&!o.own&&!fish&&o.plan!='snake',stk=b.eyes=='stalk'?.17*(b.stk||1):0,ey=ey0+stk;if(b.eyes=='none')o.blind=1;
 if(fr){ex+=rep||o.plan=='snake'?.02:.035;ez*=rep||o.plan=='snake'?.85:.66}if(stk)both(s=>F(at(ex-.02,ey0,ez*.7*s),at(ex,ey-.01,ez*1.1*s),.035,.03,{k:.03,fz:.1}));if(stk)ez*=1.1;o.eye={r:er*hs,front:fr,pos:o.blind?[]:[1,-1].map(s=>at(ex,ey,ez*s))};if(!o.blind)both(s=>{F(at(ex,ey,(ez+.004)*s),at(ex,ey,(ez+.004)*s),er*1.12,er*1.12,{k:.04,fz:.1});F(at(ex+(fr?er*1.0:.012),ey,(ez+er*(fr?.8:1.3))*s),at(ex+(fr?er*1.0:.012),ey,(ez+er*(fr?.8:1.3))*s),er*1.02,er*.98,{neg:1,k:.014,dark:.8})});
 if(a.breath=='gills')both(s=>{for(let i=0;i<4;i++){const f=-.13-i*.055,z=(fish?.165:.15)+.02;F(at(f,.06,z*s),at(f-.03,-.1,z*.94*s),.009,.009,{neg:1,k:.02,dark:1,gill:1})}});
 // ears
 const mam=!fish&&!bird&&!rep&&!['whale'].includes(o.plan)&&(sk=='fur'||a.blood=='warm'&&!feathered);
 if(b.fan)both(s=>o.hard.push({t:'fan',s}));else if(has('ears')||(mam&&sk=='fur')){const e=(b.ear||1)*(has('ears')?.34:.12)+(o.plan=='quad'&&L=='runner'?.06:0);both(s=>o.hard.push({t:'ear',a:at(-.02,.1,.085*s),b:at(-.07-e*.25,.12+e,(.1+e*.45)*s),w:e*.36,s}))}
 if(b.ossi)both(s=>o.hard.push({t:'horn',ossi:1,pts:[at(.0,.14,.05*s),at(-.03,.24,.06*s),at(-.04,.3,.062*s)],r:[.022,.018,.026]}));
 if(b.horn=='antler')both(s=>{const A=[at(.0,.14,.05*s),at(-.12,.32,.16*s),at(-.12,.56,.26*s),at(.04,.8,.24*s)];o.hard.push({t:'horn',pts:A,r:[.024,.021,.016,.005]});for(const[i,x,y]of[[1,.2,.1],[1,-.12,.12],[2,.18,.1],[2,-.14,.14]])o.hard.push({t:'horn',pts:[A[i],[A[i][0]+x*.6,A[i][1]+y*.5,A[i][2]],[A[i][0]+x,A[i][1]+y*1.3,A[i][2]+.03*s]],r:[.015,.011,.003]})});
 else if(b.horn=='long')both(s=>o.hard.push({t:'horn',pts:[at(.02,.14,.04*s),at(-.1,.42,.07*s),at(-.26,.72,.1*s),at(-.42,.98,.12*s)],r:[.028,.022,.014,.003]}));
 else if(has('horns'))both(s=>{const hn=b.horns||1,P=[[.03,.13,.05],[-.03,.26,.09],[-.13,.38,.13],[-.18,.5,.12],[-.13,.6,.09]].map(p=>at(p[0]*hn,.13+(p[1]-.13)*hn,p[2]*s));o.hard.push({t:'horn',pts:P,r:[.036,.032,.025,.015,.003].map(x=>x*hs*(1+hv*.3))})});
 if(b.chk)both(s=>F(at(.09,-.05,.085*s),at(.14,-.06,.08*s),.075*b.chk,.06*b.chk,{k:.04,fz:.4}));if(b.blow)F(at(-.03,.13),at(.0,.14),.045,.03,{k:.03,fz:.1}),F(at(-.015,.18),at(-.005,.18),.016,.016,{neg:1,k:.01,dark:1});if(has('pits'))both(s=>F(at(ex+.07,ey0-.055,ez*.92*s),at(ex+.07,ey0-.055,ez*.92*s),.012,.012,{neg:1,k:.012,dark:1}));
 if(b.wk&&!o.own)both(s=>{for(let i=0;i<5;i++){const l=.24*b.wk,f=(i-2)*.16,A=at(ml*.9,-.03+(i-2)*.008,me*.8*s);o.hard.push({t:'line',pts:[A,at(ml*.9-.02,-.035+f*l*.6,(me*.8+l*.6)*s),at(ml*.9-.08,-.06+f*l,(me*.8+l)*s)],r:[.005,.0035,.001],c:'#efe6d2'})}});
 if(b.tongue)o.hard.push({t:'line',pts:[at(ml,-.075),at(ml+.16*b.tongue,-.1),at(ml+.3*b.tongue,-.19),at(ml+.4*b.tongue,-.17)],r:[.02,.018,.016,.012],c:'#e8577a'});if(b.sip)o.hard.push({t:'line',pts:[at(ml*.8,-.04),at(ml+.16,-.09),at(ml+.36,-.2)],r:[.024,.015,.003],c:'#3a2a2c'});
 if(b.fr)o.hard.push({t:'frill',f:b.fr});
 if(has('hump')&&!b.nohump){RG='';const y=spine[Math.floor(spine.length*.45)][1];F(V(-.02,y-.03),V(.06,y+.16*(b.hump||1)),.2*Math.sqrt(b.hump||1),.13*(b.hump||1),{k:.14,zs:.7,fz:1.2})}
 if(has('salt'))both(s=>F(at(.16,.09,.04*s),at(.23,.06,.04*s),.022,.018,{k:.03}));
 if(has('glow'))o.hard.push({t:'lure',pts:[at(.06,.14),at(.08,.36),at(.28,.46),at(.44,.38)]});
 if(!bird&&!fish&&mo!='beak'&&o.plan!='snake'&&!rep&&o.plan!='whale')o.nose=at(ml+me*.8,.012);
 // teeth and beak
 if(mo=='fangs'&&!o.own&&(sk!='moist'||fish||has('venom')))both(s=>{const w=me*wz*.8,big=(has('venom')?.095:.05)*(b.tooth||1);o.hard.push({t:'tooth',a:at(ml*.93,-.07,w*.78*s),b:at(ml*.91,-.07-big,w*.8*s),r:.013});for(let i=0;i<(b.shark||b.jaw?7:0);i++){const f=ml*(.86-i*(rep||fish?.055:.09));o.hard.push({t:'tooth',a:at(f,-.07,(w+(ml-f)*.09)*s),b:at(f,-.108,(w+(ml-f)*.09)*s),r:.008})}});
 if(mo=='beak'&&o.plan!='arms'){const l=(bird?.3:.22)*(b.beak||1);o.hard.push({t:'beak',up:[at(.13,.005),at(.13+l*.5,.0),at(.13+l*.9,-.045),at(.13+l,-.085)],lo:[at(.12,-.06),at(.12+l*.5,-.062),at(.12+l*.82,-.07)]})}
 if(mo=='filter'&&!o.own)both(s=>{for(let i=0;i<22;i++){const f=ml*(.4+i*.026),w=me*wz*.93;o.hard.push({t:'baleen',a:at(f,-.055,w*s),b:at(f-.01,-.12,w*.94*s),r:.006})}});
 if(sk=='shell'){const y=H+.02,sn=o.plan=='snake';if(!sn){const len=.62;o.shell=o.plan=='stand'?{c:V(b.stand=='hop'?.12:-.03,H+.16),r:[chest+.16,.44*(b.dome||1),chest+.12]}:o.plan=='arms'?{c:V(-.24,H+.16),r:[.3,.36*(b.dome||1),.29]}:{c:V(-.02,y+.02),r:[len,(chest+.13)*(o.plan=='quad'?1.05:1.15)*(b.dome||1),chest*1.32+.02]}}}
 if(o.shell&&o.plan=='biped')o.shell.r[0]=.45;
 o.ml=ml;o.H=H;o.head=head;o.spine=spine;o.chest=chest;o.tail=tail;

 // skeleton: vertebrae, ribs, skull
 const full=(tail&&o.plan!='biped'?[...tail].reverse():[]).concat(spine);
 for(let i=0;i<full.length-1;i++){const A=full[i],C=full[i+1],l=Math.hypot(C[0]-A[0],C[1]-A[1],C[2]-A[2]),k=Math.max(1,Math.round(l/.062));for(let j=0;j<k;j++){const p=mixp(A,C,j/k),q=mixp(A,C,(j+.62)/k),t=(i+j/k)/(full.length-1),r=(.012+.018*Math.sin(Math.min(1,t*1.4)*Math.PI*.8))*(o.plan=='snake'?.8:1);B(p,q,r);if(t>.25&&!fish)B(mixp(p,q,.5),[p[0]-.03,p[1]+r+.045,p[2]],.008);if(o.plan=='snake'&&t>.12&&t<.92)both(s=>B(p,[p[0]-.01,p[1]-.06,p[2]+.055*s],.006));if(fish&&t<.86)both(s=>B(p,[p[0]-.08,p[1]+.13*s*(1.2-t*.3)*Math.sin(Math.min(1,.25+t)*2.2),0],.006))}}
 if(ribs){const N=o.plan=='raw'?9:12,ySp=x=>{for(let i=0;i<spine.length-1;i++)if(x>=spine[i][0]&&x<=spine[i+1][0])return lerp(spine[i][1],spine[i+1][1],(x-spine[i][0])/(spine[i+1][0]-spine[i][0]));return spine[1][1]};
  for(let i=0;i<N;i++){const x=lerp(ribs[0],ribs[1],i/(N-1)),y0=ySp(x),dp=(y0-H+chest*.72)*(1-.25*(i/N)**2)*(fish?.72:1),w=chest*(fish?.42:o.plan=='sprawl'||o.plan=='raw'?.8:.68)*(1-.18*(i/N));both(s=>{let pr=V(x,y0,0);for(let j=1;j<=6;j++){const t=j/6*2.7,q=V(x-.10*Math.sin(t/2.7*1.6),y0-dp*(1-Math.cos(t))/1.9,w*Math.sin(t)*s);B(pr,q,.0105);pr=q}})}
  if(!fish)B(V(ribs[0]+.02,H-chest*.62),V(ribs[1]+.12,H-chest*.62),.018)}
 if(!['fish','whale','snake','arms'].includes(o.plan)){const p=spine[0];const hip=bn.filter(c=>c.limb&&c.p!=c.q&&c.p[0]<.05&&c.limb.sw<.4).map(c=>c.p);both(s=>{const h=hip.find(z=>z[2]*s>0)||[p[0]-.02,p[1]-.16,.13*s];B([p[0]+.12,p[1]+.02,.035*s],h,.042,{zs:.55});B(h,[h[0]-.14,h[1]-.02,.06*s],.026,{zs:.6})})}
 const S=(p,q,r1,r2,x={})=>bn.push({p,q,r1:r1*hs,r2:r2*hs,k:.03,zs:1,...x});
 S(at(-.02,.03),at(.06,.03),.108+(has('smart')?.045:0),.092);S(at(.1,.0),at(ml*.98,-.03),.07,me*.6,{zs:.85});both(s=>{S(at(.0,-.05,.07*s),at(ml*.95,-.115,.025*s),.02,.016);S(at(.0,-.05,.072*s),at(-.0,.02,.075*s),.018,.012);S(at(.04,-.01,.088*s),at(.16,-.0,.08*s),.012,.012)});
 if(!o.blind)both(s=>{S(at(ex+.01,ey0*.7,.09*s),at(ex+.01,ey*.7,.09*s),.05,.05,{neg:1,k:.01})});S(at(ml*.9,-.0),at(ml*.98,-.0),.018,.018,{neg:1,k:.008});
 // organs
 const st=o.plan=='stand',cx=ribs?ribs[0]-.1:.0,lie=o.plan=='snake',base=lie?spine[15]:st?V(spine[2][0]+.13,spine[2][1]-.02):o.plan=='arms'?V(-.2,H+.2):V(cx,H),hr={big:1.6,small:.7}[b.heart]||1,O=(t,p,q,r1,r2,x)=>org.push({t,p,q,r1,r2:r2??r1,k:.03,zs:1,...x}),q=lie?.35:1;
 O('heart',[base[0]+.02,base[1]-.05*q,base[2]+.015],[base[0]+.06*q,base[1]-.11*q,base[2]],.062*q*hr*(a.blood=='warm'?1.15:.85),.03*q*hr);
 if(['lungs','sacs','skin'].includes(a.breath)){const r=(a.breath=='skin'?.05:.09)*q;both(s=>{if(lie&&s<0)return;O('lung',[base[0]-.02,base[1]+.07*q,base[2]+(lie?0:.1*s)],[base[0]-(lie?.3:.24),lie?spine[13][1]:base[1]+.06,lie?spine[13][2]:.1*s],r*(st?.8:1),r*.8);if(a.breath=='sacs')O('sac',[base[0]-.36,base[1]+.02,.08*s],[base[0]-.5,base[1]+.03,.06*s],.07,.05)})}
 if(a.breath=='gills')both(s=>O('gill',at(-.14,.04,.09*s),at(-.3,-.05,.09*s),.045,.05,{zs:.5}));
 if(mo){const g=lie?spine[11]:st?V(spine[1][0]+.12,spine[1][1]-.02):V(cx-.42,H-.03);O('gut',g,lie?spine[8]:[g[0]-.16,g[1]+.02,.03],lie?.035:mo=='grazer'?.15:.1,lie?.03:.08)}
 if(st)for(const g of org)if(g.t=='lung'){g.q[0]=g.p[0];g.q[1]=g.p[1]-.2}if(has('volt'))both(s=>O('volt',[base[0]-(st?.0:.25),base[1]-(st?.2:.02),.1*s],[base[0]-(st?.02:.6),base[1]-(st?.36:.0),.07*s],.045*q,.03*q));if(has('ink'))O('ink',[base[0]-(st?.02:.2),base[1]-(st?.3:.1),0],[base[0]-(st?.02:.28),base[1]-(st?.36:.1),0],.055*q);if(has('valves')){const p=spine[spine.length-1],c=spine[spine.length-2];for(let i=0;i<4;i++){const m=mixp(c,p,.15+i*.24);O('valve',[m[0]+.03,m[1]-.07,m[2]],[m[0]+.03,m[1]-.07,m[2]],.024)}}if(has('cushion'))O('valve',at(.09,.05),at(.1,.02),.05*hs,.04*hs);
 O('brain',at(-.03,.045),at(.03,.045),(has('smart')?.085:cold?.034:.055)*hs,(has('smart')?.08:cold?.03:.05)*hs);
 if(b.claw)for(const c of o.claws)c[2]*=b.claw;if(b.fin)for(const f of o.fins)if(!f.web)for(const r of f.ribs)for(let i=0;i<3;i++)r[1][i]=r[0][i]+(r[1][i]-r[0][i])*b.fin;
 if(b.tall||b.thin||b.slim){const ty=b.tall||b.thin||.82,tz=b.thin||(b.slim?.8:.8),f=p=>[p[0],H+(p[1]-H)*ty,p[2]*tz],seen=new Set(),g=p=>{if(!seen.has(p)){seen.add(p);const n=f(p);p[0]=n[0];p[1]=n[1];p[2]=n[2]}};
  for(const l of[fl,bn,org])for(const c of l){g(c.p);g(c.q);c.ys=(c.ys||1)*ty;c.zs=(c.zs||1)*tz}for(const h of o.hard){for(const k of['a','b'])if(h[k])g(h[k]);for(const k of['pts','up','lo'])if(h[k])h[k].forEach(g)}for(const n of o.fins)for(const r of n.ribs)r.forEach(g);o.eye.pos.forEach(g);if(o.nose)g(o.nose)}
 return o}

// Distance to a tapered capsule, with optional squash in z or y.
function pd(c,x,y,z){const zs=c.zs||1,ys=c.ys||1,bx=c.q[0]-c.p[0],by=(c.q[1]-c.p[1]),bz=(c.q[2]-c.p[2]);let l=bx*bx+by*by+bz*bz,t=l>1e-9?clamp(((x-c.p[0])*bx+(y-c.p[1])*by+(z-c.p[2])*bz)/l):0;const dx=x-c.p[0]-bx*t,dy=(y-c.p[1]-by*t)/ys,dz=(z-c.p[2]-bz*t)/zs;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(c.r1+(c.r2-c.r1)*t)}

// Smoothly unions the capsules on a grid and extracts the surface (surface nets).
function meshOf(prims,cell){
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const c of prims)if(!c.neg){const r=Math.max(c.r1,c.r2)+.05;for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],c.p[i]-r,c.q[i]-r);hi[i]=Math.max(hi[i],c.p[i]+r,c.q[i]+r)}}
 const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cell)+3),[nx,ny,nz]=n,f=new Float32Array(nx*ny*nz).fill(1),sx=1,sy=nx,sz=nx*ny;for(let i=0;i<3;i++)lo[i]-=cell;
 for(const pass of[0,1])for(const c of prims){if(!!c.neg!=!!pass)continue;const m=Math.max(c.r1,c.r2)+c.k+cell*2.5,a=[],b=[];for(let i=0;i<3;i++){a[i]=Math.max(0,Math.floor((Math.min(c.p[i],c.q[i])-m-lo[i])/cell));b[i]=Math.min(n[i]-1,Math.ceil((Math.max(c.p[i],c.q[i])+m-lo[i])/cell))}
  const k=c.k;for(let z=a[2];z<=b[2];z++)for(let y=a[1];y<=b[1];y++){let i=a[0]+y*sy+z*sz;for(let x=a[0];x<=b[0];x++,i++){let d=pd(c,lo[0]+x*cell,lo[1]+y*cell,lo[2]+z*cell);const g=f[i];if(pass){d=-d;const h=Math.max(k-Math.abs(g-d),0)/k;f[i]=Math.max(g,d)+h*h*k*.25}else{const h=Math.max(k-Math.abs(g-d),0)/k;f[i]=Math.min(g,d)-h*h*k*.25}}}}
 const id=new Int32Array(f.length).fill(-1),P=[],N=[],I=[];const co=[0,sx,sy,sx+sy,sz,sx+sz,sy+sz,sx+sy+sz],ed=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const i=x+y*sy+z*sz;let mask=0;for(let c=0;c<8;c++)if(f[i+co[c]]<0)mask|=1<<c;if(!mask||mask==255)continue;
  let c=0,ax=0,ay=0,az=0;for(const[u,v]of ed){const A=f[i+co[u]],B=f[i+co[v]];if((A<0)==(B<0))continue;const t=A/(A-B);ax+=(u&1)+((v&1)-(u&1))*t;ay+=(u>>1&1)+((v>>1&1)-(u>>1&1))*t;az+=(u>>2)+((v>>2)-(u>>2))*t;c++}
  ax/=c;ay/=c;az/=c;id[i]=P.length/3;P.push(lo[0]+(x+ax)*cell,lo[1]+(y+ay)*cell,lo[2]+(z+az)*cell);
  const F=j=>f[i+co[j]],l=(a,b,t)=>a+(b-a)*t;let gx=l(l(F(1)-F(0),F(3)-F(2),ay),l(F(5)-F(4),F(7)-F(6),ay),az),gy=l(l(F(2)-F(0),F(3)-F(1),ax),l(F(6)-F(4),F(7)-F(5),ax),az),gz=l(l(F(4)-F(0),F(5)-F(1),ax),l(F(6)-F(2),F(7)-F(3),ax),ay);const g=Math.hypot(gx,gy,gz)||1;N.push(gx/g,gy/g,gz/g)}
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)};
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=x+y*sy+z*sz,s=f[i]<0;if(s!=f[i+1]<0)quad(id[i],id[i-sy],id[i-sy-sz],id[i-sz],!s);if(s!=f[i+sy]<0)quad(id[i],id[i-sz],id[i-sz-1],id[i-1],!s);if(s!=f[i+sz]<0)quad(id[i],id[i-1],id[i-1-sy],id[i-sy],!s)}
 return{P,N,I}}
