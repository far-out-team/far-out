// Everything that is built on the Flipside is made of ice and crystal. frosted() turns the colours of a building into ice, and lets snow lie on it.
// ice(colour): the same colour, frozen. Light stays light and dark stays dark. What was warm turns a little violet, what was green a little turquoise.
const ice=(()=>{const RAMP=[[0,14,24,80],[.22,28,56,158],[.45,48,100,222],[.68,92,156,248],[.88,152,204,255],[1,224,242,255]],kept={},mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
 return h=>{if(typeof h!='string'||h[0]!='#')return h;if(kept[h])return kept[h];const f=h.length<6?[...h.slice(1,4)].map(c=>c+c).join(''):h.slice(1,7),[r,g,b]=[0,2,4].map(i=>parseInt(f.slice(i,i+2),16)),l=(r*.3+g*.59+b*.11)/255;let i=1;while(i<RAMP.length-1&&l>RAMP[i][0])i++;const p=RAMP[i-1],q=RAMP[i];let c=mix(p.slice(1),q.slice(1),clamp((l-p[0])/(q[0]-p[0])));
  const warm=clamp((r-b)/200),green=clamp((g-Math.max(r,b))/90);c=mix(c,[142,122,255],warm*.5*(1-l*.55));c=mix(c,[70,214,236],green*.5);return kept[h]='#'+c.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')+h.slice(7)}})();
/* K: what a building is made with ({T, C, P, std, lit, glow, vc, k, tubeG, ...}). Returns the same, but frozen. snow: how much of it lies on top, 0 to 1 */
const frostMat=(m,snow=1)=>{m.onBeforeCompile=s=>{s.uniforms.snow={value:snow};s.vertexShader='varying vec3 fN,fP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 mat4 fM=modelMatrix;
 #ifdef USE_INSTANCING
 fM=modelMatrix*instanceMatrix;
 #endif
 fN=mat3(fM)*normal;fP=(fM*vec4(position,1.)).xyz;`);
 s.fragmentShader='varying vec3 fN,fP;uniform float snow;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float fS=smoothstep(.62,.82,normalize(fN).y*(gl_FrontFacing?1.:-1.)+.10*sin(fP.x*2.3+sin(fP.z*1.7)*2.)*sin(fP.z*2.9))*snow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.90,1.),fS);`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));float v=.5+.5*sin(fP.x*1.9+fP.y*1.1+sin(fP.z*1.6+fP.y*.7)*2.);totalEmissiveRadiance+=diffuseColor.rgb*(.05+.10*v)*(1.-fS)+vec3(.16,.42,.85)*pow(f,2.6)*.55;}`)};m.customProgramCacheKey=()=>'frost';return m};
const frosted=(K,snow=1)=>{const T=K.T,P=Object.create(K.P,{paint:{value:(g,h)=>K.P.paint(g,ice(h))}}),C=h=>K.C(ice(h)),vc=(r=.7,o={})=>frostMat(new T.MeshStandardMaterial({vertexColors:true,roughness:Math.max(.16,r*.42),envMapIntensity:.8,...o,metalness:(o.metalness||0)*.4}),snow);
 return{...K,P,C,vc,std:(c,r=.7,o={})=>K.std(ice(c),r*.6,o),lit:(c,k)=>K.lit(ice(c),k),glow:(c,...q)=>K.glow(ice(c),...q),k:digKit(T,P.paint,K.tubeG),frost:m=>frostMat(m,snow),
  // icicles under an edge. L: [x, y, z] of each, and how long
  icicles:L=>L.map(([x,y,z,l])=>{const e=new T.ConeGeometry(.1+l*.11,l,5);e.rotateX(Math.PI);e.translate(x,y-l/2,z);return K.P.paint(e,'#d8efff')})}};
