// Every place is one entry in WORLDS: its sliders, its ready-made ideas, and make(), which builds it and returns tick() and read().
const WORLDS=[],PI=Math.PI,own=(g,m)=>new T.Mesh(g,m),one=(m,c,r=1)=>{const o=new T.InstancedMesh(new T.PlaneGeometry(2,2),m,1);o.setMatrixAt(0,new T.Matrix4);o.setColorAt(0,C(c));o.frustumCulled=false;o.scale.setScalar(r);o.tint=k=>{o.setColorAt(0,k);o.instanceColor.needsUpdate=true};return o};
// colour of something glowing at a given temperature
const heat=k=>{const t=clamp(k,1000,40000)/100;const r=t<=66?255:329.7*Math.pow(t-60,-.1332),g=t<=66?99.47*Math.log(t)-161.1:288.1*Math.pow(t-60,-.0755),b=t>=66?255:t<=19?0:138.5*Math.log(t-10)-305;return new T.Color(clamp(r,0,255)/255,clamp(g,0,255)/255,clamp(b,0,255)/255).convertSRGBToLinear()};
const big=n=>n>=1e12?(n/1e12).toFixed(n<1e13?1:0)+' trillion':n>=1e9?(n/1e9).toFixed(n<1e10?1:0)+' billion':n>=1e6?(n/1e6).toFixed(n<1e7?1:0)+' million':Math.round(n).toLocaleString('en');

const liveEarth=(data,cl)=>SM({extensions:{derivatives:true},uniforms:{map:{value:data},cl:{value:cl},sun:U.sun,t:U.t,T:{value:15},sea:{value:.5},boil:{value:0},cov:{value:1},steam:{value:0},glow:{value:0},life:{value:1},lum:{value:1},tide:{value:new T.Vector4(1,0,0,0)}},vertexShader:PV,fragmentShader:NOISE+`varying vec2 u;varying vec3 N,W,O,K,A;uniform sampler2D map,cl;uniform float t,T,sea,boil,cov,steam,glow,life,lum;uniform vec3 sun;uniform vec4 tide;
void main(){vec3 o=normalize(O);vec4 m=texture2D(map,u);float d1=fb3(o*55.),d2=fb3(o*170.),fine=d1*.6+d2*.4;float e=m.r+(fine-.5)*.028,lat=o.y;
 float tl=T+14.-45.*lat*lat-max(m.r-.52,0.)*60.+(d1-.5)*9.;
 float s=sea+tide.w*(1.5*pow(dot(o,tide.xyz),2.)-.5);s=mix(s,-.2,boil);float wet=1.-smoothstep(-.007,.007,e-s);float dep=max(s-e,0.);
 vec3 seaC=mix(vec3(.018,.12,.17),vec3(.004,.024,.09),smoothstep(0.,.13,dep));seaC=mix(seaC,vec3(.004,.016,.06),smoothstep(.12,.45,dep));
 float dry=clamp(m.b*1.12+smoothstep(27.,46.,tl)*1.1-smoothstep(.0,.03,s-e+.03)*.2,0.,1.);
 vec3 gr=mix(vec3(.030,.085,.020),vec3(.11,.13,.042),m.g);vec3 lc=mix(gr,vec3(.50,.32,.16),dry);lc=mix(lc,vec3(.19,.16,.11),smoothstep(5.,-4.,tl)*.85);lc=mix(lc,vec3(.27,.22,.17),smoothstep(.62,.8,m.r)*.7);
 lc=mix(lc,mix(vec3(.30,.17,.10),vec3(.17,.11,.08),m.g),smoothstep(55.,120.,tl));lc=mix(lc,mix(vec3(.46,.38,.27),vec3(.62,.57,.48),m.g),smoothstep(.505,.47,m.r)*(1.-.6*smoothstep(120.,300.,tl)));lc*=(.5+.95*fine)*(.72+.6*m.g);
 float ic=mix(smoothstep(-5.,-9.,tl),smoothstep(-10.5,-13.,tl),wet)*(1.-boil);vec3 icC=mix(vec3(.44,.52,.60),vec3(.30,.47,.62),smoothstep(.5,.68,d1)*wet)*(.8+.32*d2);
 vec3 col=mix(lc,seaC,wet);col=mix(col,icC,ic);float water=wet*(1.-ic);
 vec3 n=normalize(N),v=normalize(cameraPosition-W),l=normalize(sun-W);float raw=dot(n,l);
 vec3 E=normalize(cross(A,n)+1e-5),Nn=cross(n,E);float ew=1./2048.,cl_=max(length(cross(normalize(A),n)),.08);float h0=m.a,hx=texture2D(map,u+vec2(ew,0.)).a-texture2D(map,u-vec2(ew,0.)).a,hy=texture2D(map,u+vec2(0.,ew)).a-texture2D(map,u-vec2(0.,ew)).a;vec3 b=normalize(n-(E*hx/(12.566*ew*cl_)+Nn*hy/(6.283*ew))*.042*(1.-water)*(1.-.4*ic));
 float li=smoothstep(-.02,.25,raw)*max(dot(b,l),0.);
 vec2 q=u+vec2(t*.0007,0.);float c0=texture2D(cl,q).r,c=c0*c0*cov;float tk=smoothstep(.2,.75,fb(vec3(o.x*2.,o.y*6.,o.z*2.)+vec3(t*.012,0.,0.))+c0*.3);c=clamp(mix(c,.80+.2*tk,steam),0.,1.);float sh=texture2D(cl,q+vec2(.0022,.0014)).r*cov;li*=1.-.55*min(sh,1.)*(1.-c);
 vec3 sl=vec3(1.,.965,.91)*lum;vec3 x=col*(li*2.9*sl+vec3(.012,.015,.026));
 vec3 h=normalize(l+v);float sp=max(dot(n,h),0.);x+=water*sl*(pow(sp,420.)*.55+pow(sp,40.)*.085)*smoothstep(0.,.1,raw)*(1.-c);
 float nt=smoothstep(.06,-.12,raw)*(1.-water)*(1.-c)*life*(1.-ic)*step(.5,m.r);if(nt>0.){float d=smoothstep(.50,.72,fb3(o*9.))*pow(n3(o*150.),5.)*3.5+pow(n3(o*300.),12.)*4.;x+=vec3(1.,.62,.26)*d*nt*.55*(1.-m.b*.7);}
 if(glow>0.){float cr=pow(1.-abs(2.*fb(o*7.+fb(o*3.))-1.),7.);x+=vec3(1.,.16,.02)*glow*(cr*3.+.10+.25*(1.-smoothstep(.3,.5,m.r)));}
 vec3 cc=mix(vec3(.94,.97,1.),mix(vec3(.98,.80,.50),vec3(.86,.60,.30),tk),smoothstep(.5,1.,boil)*steam);x=mix(x,min(sl,vec3(1.25))*(max(raw,0.)*mix(1.25,.42+.62*tk*tk,steam)+.008)*cc,c*.95);
 float nv=max(dot(n,v),0.);float day=smoothstep(-.28,.35,raw);float tw=exp(-raw*raw/.0169);vec3 air=mix(vec3(.10,.30,.85),vec3(.95,.62,.28),smoothstep(.4,1.,boil));
 x+=air*(pow(1.-nv,2.6)*1.45+.028)*day*min(lum,1.4)+vec3(1.,.36,.12)*tw*pow(1.-nv,1.8)*.2;gl_FragColor=vec4(x,1.);}`});

const km=v=>big(Math.round(v/100)*100)+' km';
WORLDS.push({id:'earth',name:'Earth',sky:{a:'#26356e',b:'#6e2f35',k:.12,w:1,seed:3},view:{dist:3.1,az:.55,el:.12,min:1.35,max:14},
 params:[
  {k:'sun',name:'Distance from the Sun',lo:.45,hi:2.2,def:1,log:1,fmt:v=>`${Math.round(v*149.6)} million km`},
  {k:'co2',name:'Carbon dioxide in the air',lo:.02,hi:500,def:1,log:1,fmt:v=>v<.95?`${v.toFixed(2)} × today`:v<1.06?'Today’s amount':`${v<10?v.toFixed(1):Math.round(v)} × today`},
  {k:'sea',name:'Sea level',lo:-5000,hi:5000,def:0,fmt:v=>Math.abs(v)<60?'Today’s level':`${big(Math.abs(Math.round(v/50)*50))} m ${v<0?'lower':'higher'}`},
  {k:'moon',name:'Distance to the Moon',lo:12000,hi:800000,def:384400,log:1,fmt:km},
  {k:'day',name:'Length of a day',lo:1.6,hi:200,def:24,log:1,fmt:v=>v<10?`${v.toFixed(1)} hours`:v<72?`${Math.round(v)} hours`:`${(v/24).toFixed(1)} days`}],
 ideas:[['Snowball Earth',{sun:1.22,co2:.1}],['Turn it into Venus',{sun:.72,co2:300}],['Flood everything',{sea:4600}],['Break the Moon',{moon:15000}],['Bring the Moon close',{moon:24000}],['Spin it wildly',{day:1.7}]],
 make({baker,lo,find,boom}){const g=new T.Group,S=V(700,150,-30),ball=new T.SphereGeometry(1,lo?64:112,lo?44:80);
  const mat=liveEarth(baker.bake('edata',{m:5,raw:1},lo?1024:4096),baker.bake('clouds',{m:3,s:5.3},lo?1024:2048)),u=mat.uniforms,tilt=new T.Group,e=own(ball,mat);tilt.rotation.z=-.41;e.rotation.y=4.3;tilt.add(e);g.add(tilt);
  const am=airMat('#5b9dff'),air=own(ball,am);air.scale.setScalar(1.032);tilt.add(air);const sun=one(starMat(),'#fff1dc',6);sun.position.copy(S);g.add(sun);
  const moon=own(ball,planetMat(baker.bake('moon',{m:0,a:'#a7a29b',b:'#6a6663',c:'#c2bdb4',s:11,k:1.3},lo?1024:2048),{bump:.4}));moon.scale.setScalar(.273);g.add(moon);
  const ring=own(new T.RingGeometry(1.2,2.34,160,1),ringMat('#cfc6ba','#7d756c'));ring.rotation.x=-PI/2;ring.renderOrder=2;ring.material.uniforms.o.value=0;g.add(ring);
  const N=420,rk=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),planetMat(baker.bake('rock',{m:0,a:'#8b8178',b:'#5d544d',c:'#a89d90',s:4,k:1.1}),{bump:.3}),N),R=rng(3),bits=[...Array(N)].map(()=>({a:(R()-.5)*.22,r:(R()-.5)*.5,y:(R()-.5)*.24,s:.006+.026*Math.pow(R(),3),q:new T.Quaternion(R(),R(),R(),R()).normalize()}));{const w=C('#fff');for(let i=0;i<N;i++)rk.setColorAt(i,w)}rk.frustumCulled=false;rk.visible=false;g.add(rk);
  let Tc=15,boil=0,br=0,ma=.9,sea=.5,brA=0,spin=0;const M=new T.Matrix4,p=V(),sc=V(),iq=new T.Quaternion;
  const eq=(P,t)=>{const ice=clamp((5-t)/50),K=278.6*Math.pow(1-.3-.32*ice,.25)/Math.sqrt(P.sun),vap=clamp(Math.exp((t-15)*.022),.25,5);return K-273.15+33*(.35+.65*vap)*(1+.07*Math.log2(P.co2))+230*sst(55,110,t)};
  return{g,get T(){return Tc},settle(P){for(let i=0;i<4000;i++)Tc+=(eq(P,Tc)-Tc)*.05;boil=sst(70,130,Tc)},reset(){Tc=15;boil=0;br=0},
   tick(d,P){U.sun.value.copy(S);Tc+=(eq(P,Tc)-Tc)*(1-Math.exp(-d*.55));boil+=(sst(70,130,Tc)-boil)*(1-Math.exp(-d*.5));const hot=Tc-15;
    const melt=clamp(hot/12)*.008-clamp(-hot/40)*.02,goal=.5+(P.sea>0?P.sea/5000*.42:P.sea/5000*.46)+melt;sea+=(goal-sea)*(1-Math.exp(-d*2.5));
    spin=TAU/70*24/P.day;e.rotation.y+=spin*d;const fl=.4*Math.pow(1.6/P.day,2),sy=1-fl*.62,sx=1+fl*.42;e.scale.set(sx,sy,sx);air.scale.set(sx*1.032,sy*1.032,sx*1.032);
    // the Moon: closer means faster, and too close means pieces
    const r=P.moon/6371,close=P.moon<18400;ma+=d*clamp(.05*Math.pow(60.3/r,1.5),.004,.9);moon.position.set(Math.cos(ma)*r,Math.sin(ma)*r*.09,-Math.sin(ma)*r);moon.rotation.y=ma;
    if(close&&!br){br=1e-3;brA=ma;boom('crack');find('ring')}if(!close&&br){br=0}if(br)br+=d;moon.visible=!br;rk.visible=br>0&&br<26;ring.material.uniforms.o.value+=((br?sst(4,16,br):0)-ring.material.uniforms.o.value)*Math.min(1,d*3);ring.visible=ring.material.uniforms.o.value>.004;
    if(rk.visible){const sh=sst(0,14,br),fade=1-sst(12,25,br);for(let i=0;i<N;i++){const b=bits[i],rr=lerp(r+b.r*(.5+br*.1),1.4+.85*(b.r+.25),sh*.9),a=brA+b.a*(1+br*.4)+br*.9*Math.pow(2.6/rr,1.5);p.set(Math.cos(a)*rr,b.y*(1-sh*.9)+Math.sin(a)*rr*.09*(1-sh),-Math.sin(a)*rr);iq.copy(b.q);M.compose(p,iq,sc.setScalar(b.s*fade*Math.min(1,.3+br*2)*1.4));rk.setMatrixAt(i,M)}rk.instanceMatrix.needsUpdate=true}
    const tide=br?0:Math.min(.5,.00008*Math.pow(60.3/r,3)*.55);p.copy(moon.position).normalize();e.updateMatrixWorld();p.applyQuaternion(e.getWorldQuaternion(iq).invert());u.tide.value.set(p.x,p.y,p.z,tide*.42);
    u.T.value=Tc;u.sea.value=sea;u.boil.value=boil;u.steam.value=sst(48,95,Tc);u.cov.value=clamp(1+hot*.012,.35,1.5);u.glow.value=sst(300,460,Tc);const ok=Tc>-12&&Tc<44&&P.sea<2600;u.life.value+=((ok?1:0)-u.life.value)*Math.min(1,d*.6);
    const lm=clamp(Math.pow(P.sun,-1),.5,1.9);u.lum.value=lm;am.uniforms.k.value=lm;am.uniforms.c.value.lerpColors(C('#5b9dff'),C('#ffb25a'),sst(.4,1,boil));sun.scale.setScalar(7.2/P.sun);
    if(Tc<-35)find('snowball');if(boil>.9)find('venus');if(P.sea>4300)find('flood');if(P.day<1.75)find('spin');if(tide>.1)find('tide');if(Tc>19&&Tc<30&&Math.abs(P.sun-1)<.03&&P.co2>1.5)find('warm');this.alive=ok},
   read(P){const r=P.moon/6371,td=.5*Math.pow(60.3/r,3);let s=Tc<-35?'Frozen from pole to pole. The white ice reflects sunlight, which keeps it frozen.':Tc<0?'A deep ice age. Glaciers are marching toward the equator.':Tc<11?'An ice age. The ice sheets are growing.':Tc<18?'Comfortable. This is the Earth we know.':Tc<28?'The ice caps are melting and the sea is creeping up.':Tc<48?'Too hot to work outside for most of the world. Forests turn to desert.':Tc<100?'The oceans are steaming, and the steam traps even more heat.':Tc<330?'The oceans have boiled away under thick cloud, like Venus.':'Hot enough to melt lead. The rock itself is glowing.';
    if(Tc>0&&Tc<48&&P.sea>2600)s='Only the highest peaks are left above water.';else if(Tc>0&&Tc<48&&P.sea<-2600)s='You can walk between continents across the dry sea floor.';
    if(br)s+=' The Moon came too close, was pulled apart, and is now a ring.';else if(td>300)s+=` The Moon raises tides ${big(Math.round(td/100)*100)} m high.`;else if(P.day<3)s+=' It spins so fast that it bulges at the middle.';return{big:`${Math.round(Tc)} °C`,line:s}}}}});
