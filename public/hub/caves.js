// The caves under the Flipside. Where they are is in CAVES (labs/labs.js), and everything here is measured from the middle of the Flipside.
// CAVERN answers questions about the shape: how far inside the rock you are, the floor and the roof. buildCaves makes the picture of the same shape.
// A mouth is an open ramp: the land is cut away there, and the roof starts where the ramp is deep enough.
const CAVERN=(()=>{const W=2.9,TALL=5.4,K=1.4,Y0=.3,P=[];
 const mouths=CAVES.mouths.map(([a,b])=>{const l=Math.hypot(b[0]-a[0],b[2]-a[2]);return{x:a[0],z:a[2],len:l,dx:(b[0]-a[0])/l,dz:(b[2]-a[2])/l}});
 for(const L of[...CAVES.mouths,...CAVES.paths])for(let i=1;i<L.length;i++)P.push({a:L[i-1],b:L[i]});
 const lake=CAVES.rooms.find(r=>r.lake);
 // the ramp seen from its start: s metres along it, u metres to the side
 const ramp=(x,z)=>{for(const m of mouths){const s=(x-m.x)*m.dx+(z-m.z)*m.dz,u=(x-m.x)*m.dz-(z-m.z)*m.dx;if(s>-W-3&&s<m.len+1&&Math.abs(u)<W+2)return{m,s,u}}return null};
 // d: metres to the nearest wall, below 0 is rock. y floor, top roof, open: no roof here
 const at=(x,z)=>{let sw=0,y=0,h=0,c=0;for(const q of P){const X=q.b[0]-q.a[0],Z=q.b[2]-q.a[2],t=clamp(((x-q.a[0])*X+(z-q.a[2])*Z)/(X*X+Z*Z)),d=W-Math.hypot(x-q.a[0]-X*t,z-q.a[2]-Z*t);if(d<-6)continue;const w=Math.exp(K*d);sw+=w;y+=w*lerp(q.a[1],q.b[1],t);h+=w*TALL;c+=w*2.7}
  for(const q of CAVES.rooms){const d=q.r*(1+.09*Math.sin(Math.atan2(z-q.at[1],x-q.at[0])*3+q.r))-Math.hypot(x-q.at[0],z-q.at[1]);if(d<-6)continue;const w=Math.exp(K*Math.min(d,30));sw+=w;y+=w*q.y;h+=w*q.h;c+=w*Math.min(9,q.r*.62)}
  if(!sw)return{d:-9,y:0,top:0,open:false};y/=sw;h/=sw;c/=sw;let d=Math.log(sw)/K;const r=ramp(x,z),open=!!r&&r.s>=0&&r.s<=r.m.len&&Math.abs(r.u)<=W;if(r&&r.s<0)d=-9;
  // the floor is not flat, and there is a basin under the lake
  if(!open)y+=(fb(x*.33+5,z*.33)-.5)*1.1*sst(-5,-9,y);if(lake)y-=3.3*sst(lake.lake,lake.lake*.45,Math.hypot(x-lake.at[0],z-lake.at[1]));
  const p=clamp(d/c),top=y+h*Math.sqrt(1-(1-p)*(1-p))*(.84+.3*fb(x*.22+31,z*.22));return{d,y,top,open}};
 // a step away from the walls, until d is at least m
 const inside=(x,z,m)=>{for(let i=0;i<5;i++){const d=at(x,z).d;if(d>=m||d<-7)break;const e=.15,gx=(at(x+e,z).d-at(x-e,z).d)/(2*e),gz=(at(x,z+e).d-at(x,z-e).d)/(2*e),l=gx*gx+gz*gz;if(l<.01)break;const k=Math.min(1.5,(m-d)/l);x+=gx*k;z+=gz*k}return[x,z]};
 // the land above: level around the ramps, and high enough over the rooms
 const land=(x,z,h)=>{for(const q of CAVES.rooms){const d=Math.hypot(x-q.at[0],z-q.at[1]);if(d<q.r+7)h=lerp(Math.max(h,q.y+q.h*1.14+1.6),h,sst(q.r*.7,q.r+7,d))}for(const m of mouths){const X=x-m.x,Z=z-m.z,s=clamp(X*m.dx+Z*m.dz,-3,m.len+7),d=Math.hypot(X-m.dx*s,Z-m.dz*s);h=lerp(Y0,h,sst(W+1.4,W+8,d))}return h};
 return{W,Y0,mouths,ramp,at,inside,land,lake,level:lake.y-.5,water:(x,z)=>Math.hypot(x-lake.at[0],z-lake.at[1])<lake.lake+1&&at(x,z).y<lake.y-.5}})();

// ---- crystals. One cluster is one metre high, and grows with its size
const crystalKit=(T,P,R)=>{const V=(...a)=>new T.Vector3(...a);
 // six sides, a little uneven, and a slanted point
 const one=(r,h,rnd=R)=>{const p=[],ix=[],n=6,a0=rnd()*TAU,tx=(rnd()-.5)*r*.7,tz=(rnd()-.5)*r*.7;for(let k=0;k<3;k++)for(let i=0;i<n;i++){const a=a0+i/n*TAU,q=r*[.72,1,.9][k]*(1+.16*Math.sin(i*2.4+a0*9)),y=k<2?[0,h*.24][k]:h*(.74+.09*Math.sin(i*1.9+a0*5));p.push(Math.cos(a)*q,y,Math.sin(a)*q)}p.push(tx,h,tz);
  for(let k=0;k<2;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}for(let i=0;i<n;i++)ix.push(2*n+i,3*n,2*n+(i+1)%n);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
 const cluster=n=>{const L=[P.paint(one(.15,1),'#ffffff')];for(let i=1;i<n;i++){const a=i*2.4+R()*.6,t=.22+R()*.55,h=.34+R()*.42,g=one(.06+.09*h+R()*.02,h);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),V(Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t)))));g.translate(Math.cos(a)*.12,-.02,Math.sin(a)*.12);L.push(P.paint(g,'#ffffff'))}return P.merge(L)};
 // light collects at the foot and along the edges
 /* fine: how fine the stripes inside are. Small for shapes that are not one metre high */const mat=(o={},fine=1)=>{const m=new T.MeshStandardMaterial({roughness:.14,metalness:.05,envMapIntensity:.75,flatShading:true,...o});m.onBeforeCompile=s=>{s.uniforms.fq={value:fine};s.vertexShader='varying vec3 cP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncP=position;');s.fragmentShader='varying vec3 cP;uniform float fq;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float f=1.-abs(dot(normalize(normal),normalize(vViewPosition))),b=fq<1.?.35:smoothstep(.75,.0,cP.y);vec3 q=cP*fq;float v=.5+.5*sin(q.x*31.+q.y*17.+sin(q.z*23.+q.y*9.)*2.);totalEmissiveRadiance+=diffuseColor.rgb*(.12+.34*b*b+.12*v)+(diffuseColor.rgb+vec3(.02,.16,.30))*pow(f,2.8)*.75;}')};return m};
 return{one,cluster,mat}};
const BLUES=['#0f49f0','#1f78ff','#0c36c8','#2f9dff','#1a62ee','#2f4cf0'];

/* K: {T, sc, C, P, U, R, V, land (group), group (group), F, vc, std, lit, add, many, glow, tubeG, anim, solids, gem (crystal material), clumps (three cluster shapes), NOISE, END, at}. Returns the steps to build it */
function buildCaves(K){const{T,C,P,U,R,V,group:G,F,vc,lit,add,many,glow,tubeG,anim,solids,gem,clumps,NOISE,END,at}=K,Q=CAVERN,lights=[],shine=(x,y,z,c,r)=>{const q=C(c);lights.push([x,y,z,q.r,q.g,q.b,r])},ME={value:V(0,-99,0)},Y=(x,z)=>Q.at(x,z).y;
 const chunk={},near=[];
 const rooms=Object.fromEntries(CAVES.rooms.map(r=>[r.id,r])),paths=[];
 // spots along the ways, every few metres, left and right in turn
 for(const L of[...CAVES.mouths,...CAVES.paths])for(let i=1;i<L.length;i++){const[a,b]=[L[i-1],L[i]],l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(l/4.6));for(let j=0;j<n;j++){const t=(j+.5)/n;paths.push({x:lerp(a[0],b[0],t),z:lerp(a[2],b[2],t),nx:(b[2]-a[2])/l,nz:-(b[0]-a[0])/l,i:paths.length})}}
 // rock: its own simple light, baked into the corners from the crystals nearby, so no lamp has to be drawn
 const rock=new T.ShaderMaterial({side:T.FrontSide,uniforms:{t:U,me:ME,fc:{value:C('#0a2350')},day:{value:C('#7fb0f0')},lk:{value:new T.Vector4(rooms.lake.at[0],Q.level,rooms.lake.at[1],rooms.lake.lake)}},vertexShader:'attribute vec3 glo;attribute float cut;varying vec3 p,w,g,n;varying float ct;void main(){p=position;g=glo;ct=cut;n=normal;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',extensions:{derivatives:true},fragmentShader:NOISE+`varying vec3 p,w,g,n;varying float ct;uniform float t;uniform vec3 me,fc,day;uniform vec4 lk;
  void main(){if(ct>.5)discard;vec3 f=normalize(cross(dFdx(w),dFdy(w))),N=normalize(mix(normalize(n),f,.55));vec2 q=abs(N.y)>.6?p.xz:vec2(p.x+p.z,p.y*1.3);float a=fb(q*.8),b=fb(q*2.6+4.),s=.5+.5*sin(p.y*2.4+a*7.);
   vec3 c=mix(vec3(.10,.13,.27),vec3(.30,.36,.56),a*.8+s*.25)*(.55+.75*b);c=mix(c,vec3(.36,.30,.60),smoothstep(.62,.8,fb(q*.35+9.))*.5);
   float v=abs(ns(q*.9+b)-.5),ve=smoothstep(.035,.0,v)*smoothstep(.45,.7,ns(q*.3+2.));
   float dy=smoothstep(-13.,1.,p.y),sh=.62+.38*N.y;vec3 L=vec3(.10,.13,.24)+g+day*dy*dy*(.35+.65*max(0.,N.y));float m=length(me-w);L+=vec3(.55,.68,.95)*1.1/(1.+m*m*.09)*(.45+.55*max(0.,dot(N,(me-w)/max(m,.1))));
   c*=L*(.6+.4*sh);c+=vec3(.12,.50,1.2)*ve*(.55+.35*sin(t*1.1+p.x*.6+p.z*.5));
   /* light from the water plays on the roof */float l=length(p.xz-lk.xz);if(l<lk.w+7.){float k=ns(p.xz*1.1+vec2(t*.5,-t*.35)),k2=ns(p.xz*1.3-vec2(t*.4,t*.45)+7.);c+=vec3(.15,.55,.85)*smoothstep(.12,.0,abs(k-k2))*smoothstep(lk.w+7.,lk.w-3.,l)*(p.y>lk.y?.55:.9);}
   float d=length(cameraPosition-w);c=mix(c,fc,(1.-exp(-pow(d*.017,1.5)))*(1.-dy*.6));gl_FragColor=vec4(c,1.);${END}`});
 const mesh=(p,ix,cut)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal,o=new Float32Array(p.length);for(let i=0;i<p.length;i+=3){let r=0,s=0,b=0;for(const l of lights){const x=l[0]-p[i],y=l[1]-p[i+1],z=l[2]-p[i+2],d=x*x+y*y+z*z,R2=l[6]*l[6];if(d>R2*9)continue;const e=Math.sqrt(d)||1,k=(.35+.65*Math.max(0,(x*n.getX(i/3)+y*n.getY(i/3)+z*n.getZ(i/3))/e))/(1+d/R2*3.2)*(1-d/(R2*9));r+=l[3]*k;s+=l[4]*k;b+=l[5]*k}o[i]=r;o[i+1]=s;o[i+2]=b}g.setAttribute('glo',new T.BufferAttribute(o,3));g.setAttribute('cut',new T.Float32BufferAttribute(cut||new Float32Array(p.length/3),1));const m=add(g,rock,G,0,0,0,0);return m};
 // the pieces of floor and roof, in squares of 90 cm. Corners outside are pulled to the wall, where floor and roof meet
 const S=.9,cells=(x0,x1,z0,z1)=>()=>{const key=new Map,p=[],ix=[],cut=[],D=(i,j)=>{const k=i+','+j;let v=chunk[k];if(!v){const x=i*S,z=j*S;v=chunk[k]={x,z,d:Q.at(x,z).d}}return v};
  const put=(i,j,up)=>{const v=D(i,j),k=i+','+j+(up&&v.d>0?'u':'');let q=key.get(k);if(q==null){let x=v.x,z=v.z;if(v.d<=0)[x,z]=Q.inside(x,z,.015);const c=Q.at(x,z);q=p.length/3;p.push(x,up&&v.d>0?c.top:c.y,z);const r=Q.ramp(x,z);cut.push(r&&r.s<r.m.len-.02?1:0);key.set(k,q)}return q};
  for(let i=Math.round(x0/S);i<Math.round(x1/S);i++)for(let j=Math.round(z0/S);j<Math.round(z1/S);j++){const c=[D(i,j),D(i+1,j),D(i+1,j+1),D(i,j+1)];if(!c.some(q=>q.d>0))continue;for(const up of[0,1]){const a=put(i,j,up),b=put(i+1,j,up),e=put(i+1,j+1,up),f=put(i,j+1,up);up?ix.push(a,b,e,a,e,f):ix.push(a,e,b,a,f,e)}}
  if(ix.length)mesh(p,ix,cut)};
 // the open ramps: a floor, two walls up to the land, and the rock face over the way in
 const ramps=()=>{for(const m of Q.mouths){const p=[],ix=[],n=26,U0=[[-1.02,1],[-1,.55],[-.95,.12],[-.8,0],[-.3,0],[.3,0],[.8,0],[.95,.12],[1,.55],[1.02,1]],X=(s,u)=>[m.x+m.dx*s+m.dz*u,m.z+m.dz*s-m.dx*u];
   for(let i=0;i<=n;i++){const s=i/n*m.len;U0.forEach(([u,k],j)=>{const[x,z]=X(s,u*Q.W),[fx,fz]=X(Math.max(.01,s),0),f=Q.at(fx,fz).y,w=k>0&&k<1?(fb(x*.9,z*.9+j)-.45)*.5:0,[x2,z2]=X(s,u*Q.W+Math.sign(u)*w);p.push(x2,lerp(f,FLAND(x,z)+.04,k),z2);if(i&&j){const a=i*U0.length+j;ix.push(a,a-1,a-U0.length-1,a,a-U0.length-1,a-U0.length)}})}
   const h=p.length/3,k=16,w=Q.W+1.3;for(let i=0;i<=k;i++){const u=lerp(-w,w,i/k),[x,z]=X(m.len,u),[x1,z1]=X(m.len+.03,u),c=Q.at(x1,z1),lo=c.d>0?c.top:c.y;for(let j=0;j<4;j++){const y=lerp(lo,FLAND(x,z)+.05,j/3),b=j%3?(fb(u*.8+m.x,y*.8)-.5)*.7:0;p.push(x-m.dx*Math.max(0,b),y,z-m.dz*Math.max(0,b));if(i&&j){const a=h+i*4+j;ix.push(a,a-1,a-5,a,a-5,a-4)}}}
   mesh(p,ix).material.side=T.DoubleSide}};
 const tall=[],inst=(list,j,cols)=>{const L=list.filter((q,i)=>i%3==j);if(L.length)many(clumps[j],gem,L.length,i=>{const q=L[i];return q&&Object.assign([q.x,q.y,q.z,q.s,0,q.a||0,0],q.q?{q:q.q}:{})},G,cols||BLUES)};
 // which way the rock faces at a place on the wall or the roof
 const face=(x,z)=>{const e=.25,a=Q.at(x,z).top,nx=(Q.at(x+e,z).top-a)/e,nz=(Q.at(x,z+e).top-a)/e;return V(nx,-1,nz).normalize()},UP=V(0,1,0),turn=n=>new T.Quaternion().setFromUnitVectors(UP,n);
 const singers=[];
 const place=()=>{// ---- crystals first, because the rock takes its light from them
  const put=(x,z,s,c,o={})=>{const q={x,z,y:Y(x,z)-.08*s,s,a:R()*TAU,...o};tall.push(q);shine(x,q.y+s*.45,z,c||'#2f86ff',2.2+s*1.25);if(s>1.1&&!o.q)solids.push([F.x+x,F.z+z,s*.2,F.y+q.y+s]);return q};
  const ring=(r,n,d0,d1,s0,s1,c)=>{for(let i=0,k=0;i<n&&k<n*9;k++){const a=(i+R()*.7)/n*TAU,q=r.r-lerp(d0,d1,R()),x=r.at[0]+Math.cos(a)*q,z=r.at[1]+Math.sin(a)*q;if(paths.some(p=>Math.hypot(p.x-x,p.z-z)<2.6)||Q.at(x,z).d<.5){i+=.34;continue}put(x,z,lerp(s0,s1,R()**1.4),c);i++}};
  ring(rooms.hall,17,1.4,4.6,2.4,6.5);ring(rooms.hall,9,5,8,.7,1.6);ring(rooms.lake,13,1,2.6,1.8,4.6,'#39a8ff');ring(rooms.deep,9,1,2.2,1.2,3);ring(rooms.worms,7,.9,1.8,.6,1.5);ring(rooms.geode,8,1,2.4,1,2.6,'#6a5cff');
  // the biggest one, alone in its room
  put(...rooms.deep.at,8.6,'#48b0ff');near.push(rooms.deep.at);
  for(const p of paths){if(Q.ramp(p.x,p.z)&&p.i%2)continue;const e=p.i%2?1:-1,x=p.x+p.nx*2.35*e,z=p.z+p.nz*2.35*e;if(CAVES.rooms.some(r=>Math.hypot(r.at[0]-x,r.at[1]-z)<r.r))continue;put(x,z,.5+R()*.9,'#2f7dff')}
  // hanging from the roof of the hall and the lake
  for(const[r,n,s]of[[rooms.hall,12,3.4],[rooms.lake,9,2.6]])for(let i=0;i<n;i++){const a=i/n*TAU+R(),q=r.r*(.25+.5*R()),x=r.at[0]+Math.cos(a)*q,z=r.at[1]+Math.sin(a)*q,k=s*(.5+.6*R()),t=Q.at(x,z).top;tall.push({x,z,y:t+.12*k,s:k,q:turn(V((R()-.5)*.4,-1,(R()-.5)*.4).normalize())});shine(x,t-k*.5,z,'#3f9bff',2+k)}
  // the geode: small ones all over, pointing inwards
  {const r=rooms.geode;for(let i=0,k=0;i<150&&k<900;k++){const a=R()*TAU,q=r.r*Math.sqrt(R()),x=r.at[0]+Math.cos(a)*q,z=r.at[1]+Math.sin(a)*q,c=Q.at(x,z);if(c.d<.3||c.top-c.y<2.6)continue;const n=face(x,z);tall.push({x:x-n.x*.1,z:z-n.z*.1,y:c.top-n.y*.1,s:.6+R()**2*1.5,q:turn(n),v:1});i++}for(let i=0;i<6;i++){const a=i/6*TAU;shine(r.at[0]+Math.cos(a)*6,r.y+4,r.at[1]+Math.sin(a)*6,i%2?'#7a4bff':'#3f7bff',6)}}
  // lanterns the diggers left on the ramps, warm against all the blue
  for(const p of paths)if(p.y=Y(p.x,p.z),p.y>-14.2&&p.i%2)shine(p.lx=p.x+p.nx*2.2,p.ly=p.y+2.5,p.lz=p.z+p.nz*2.2,'#ffb45a',3.6);shine(rooms.lake.at[0],Q.level+.4,rooms.lake.at[1],'#1f9fe0',9)};
 const decor=()=>{const L=tall.filter(q=>!q.v),W=tall.filter(q=>q.v);for(const j of[0,1,2]){inst(L,j);inst(W,j,['#6a4bff','#3f7bff','#9a5cff','#46b4ff','#b06cff'])}
  {const A=[],B=[];for(const p of paths)if(p.lx!=null){A.push(P.paint(tubeG([[p.lx,p.y-.1,p.lz],[p.lx,p.ly+.35,p.lz],[p.lx-p.nx*.35,p.ly+.4,p.lz-p.nz*.35]],.05,6,5),'#f2dc55'));const e=new T.SphereGeometry(.17,10,8);e.translate(p.lx-p.nx*.35,p.ly+.1,p.lz-p.nz*.35);B.push(e);glow('#ffb45a',2.6,G,p.lx-p.nx*.35,p.ly+.1,p.lz-p.nz*.35,.45)}add(P.merge(A),vc(.6),G);add(P.merge(B),lit('#ffe0a0',1.8),G,0,0,0,0)}
  // long beams that lean across the hall
  {const r=rooms.hall,B=[];for(let i=0;i<7;i++){const a=i/7*TAU+.35,b=a+Math.PI*(.72+.4*R()),p=(q,h,y)=>{const x=r.at[0]+Math.cos(q)*r.r*h,z=r.at[1]+Math.sin(q)*r.r*h,c=Q.at(x,z);return V(x,y?c.top+.6:c.y-.6,z)},A=p(a,.74,0),E=p(b,.42,1),d=E.clone().sub(A),l=d.length(),g=K.one(.55+.4*R(),1);const s=new T.Matrix4().compose(A,turn(d.normalize()),V(1,l,1));if(paths.some(q=>Math.hypot(q.x-A.x,q.z-A.z)<3))continue;g.applyMatrix4(s);g.computeVertexNormals();B.push(P.paint(g,BLUES[i%6]));solids.push([F.x+A.x,F.z+A.z,1,F.y+A.y+4])}const m=K.beam;add(P.merge(B),m,G,0,0,0,0)}
  // stalactites and stalagmites
  {const g=new T.ConeGeometry(.26,1,7,3),q=g.attributes.position;for(let i=0;i<q.count;i++){const k=1+.35*Math.sin(q.getY(i)*14+i);q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k)}g.computeVertexNormals();const any=()=>{if(R()<.55){const r=CAVES.rooms[Math.floor(R()*CAVES.rooms.length)],a=R()*TAU,e=Math.sqrt(R())*r.r;return[r.at[0]+Math.cos(a)*e,r.at[1]+Math.sin(a)*e]}const p=paths[Math.floor(R()*paths.length)],e=(R()-.5)*4.4;return[p.x+p.nx*e,p.z+p.nz*e]};
   const st=K.std('#46598c',.75);g.translate(0,.5,0);many(g,st,230,()=>{const[x,z]=any(),c=Q.at(x,z);if(c.d<.4||c.open||c.top-c.y<3.4||c.y>-9)return;const s=.5+R()**2*(c.top-c.y>8?3.6:1.3);return Object.assign([x,c.top+.15,z,s,0,0,0,s],{q:turn(V(0,-1,0))})},G);
   many(g,st,70,()=>{const[x,z]=any(),c=Q.at(x,z);if(c.d<.3||c.d>1.5||c.open||c.y>-9||Q.water(x,z))return;const s=.4+R()*1.1;return[x,c.y-.1,z,s,0,R()*6,0]},G)}
  // the lake
  {const r=rooms.lake,g=new T.CircleGeometry(r.lake+1.6,64);g.rotateX(-Math.PI/2);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U},vertexShader:'varying vec3 w,p;void main(){p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:NOISE+`varying vec3 w,p;uniform float t;void main(){vec2 q=p.xz;float a=ns(q*.9+vec2(t*.35,-t*.2)),b=ns(q*1.2-vec2(t*.25,t*.4)+5.),k=smoothstep(.10,.0,abs(a-b));vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(0.,v.y),3.),r=length(q)/${(r.lake+1.6).toFixed(1)};vec3 c=mix(vec3(.01,.10,.42),vec3(.03,.34,.80),r)+vec3(.15,.60,1.)*k*.45+vec3(.12,.30,.75)*f*(.35+.5*a);gl_FragColor=vec4(c,mix(.62,.9,f)*smoothstep(1.,.93,r));${END}`});add(g,m,G,r.at[0],Q.level,r.at[1],0).renderOrder=1}
  // glow-worms on threads
  {const r=rooms.worms,B=[],A=[];for(let i=0;i<150;i++){const a=R()*TAU,e=Math.sqrt(R())*r.r*.9,x=r.at[0]+Math.cos(a)*e,z=r.at[1]+Math.sin(a)*e,c=Q.at(x,z);if(c.d<.4)continue;const l=.3+R()*1.5,g=new T.SphereGeometry(.055,6,5),h=new T.CylinderGeometry(.008,.008,l,3);g.translate(x,c.top-l,z);h.translate(x,c.top-l/2,z);B.push(g);A.push(h)}add(P.merge(B),lit('#8fffe8',1.9),G,0,0,0,0);add(P.merge(A),lit('#3f8fa8',.8),G,0,0,0,0)}
  // small crystals that sing when you walk past
  {const r=rooms.hall,N=[262,294,330,392,440,523,587,659];N.forEach((f,i)=>{const a=i/8*TAU+.2,x=r.at[0]+Math.cos(a)*5.4,z=r.at[1]+Math.sin(a)*5.4;const o=new T.Mesh(clumps[i%3],K.sing());o.material.color=C(['#46e0ff','#5cc4ff','#7a9bff','#a08cff'][i%4]);o.position.set(x,Y(x,z)-.05,z);o.scale.setScalar(1.05);G.add(o);singers.push({x,z,f,o,was:false,k:0})})}
  const g1=glow('#3f9bff',26,G,rooms.deep.at[0],rooms.deep.y+4,rooms.deep.at[1],.3);anim.push(s=>{g1.material.opacity=.24+.1*Math.sin(s*.9);ME.value.copy(at);ME.value.y+=2.2})};
 const steps=[place];const X=[-104,-52,0,52,104],Z=[-70,-34,2,38,104];for(let i=0;i<4;i++)for(let j=0;j<4;j++)steps.push(cells(X[i],X[i+1],Z[j],Z[j+1]));steps.push(ramps,decor);
 return{steps,singers,rock,rooms}}
