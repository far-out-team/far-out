// Everything that is built on the Flipside shares one small set of colours, so the buildings belong together and still stand out from the land.
// tone(colour): the nearest one of the set. Light stays light and dark stays dark. Grey and blue become crystal and ivory, the rest coral, gold or mint.
const ice=(()=>{const SET={blue:['#1a2050','#2f4fae','#4f97f0','#a9dcf4','#fff4e6'],coral:['#451536','#a02f58','#ee6459','#ffac8c','#ffe6d6'],gold:['#46282c','#a4622f','#efa63c','#ffd274','#fff2cc'],mint:['#0f3548','#14726f','#2db892','#8ee4b6','#e2fbe6']},
 at=[.06,.28,.52,.78,1],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kept={},mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
 return h=>{if(typeof h!='string'||h[0]!='#')return h;if(kept[h])return kept[h];const f=h.length<6?'#'+[...h.slice(1,4)].map(c=>c+c).join(''):h.slice(0,7),c=rgb(f),[r,g,b]=c,l=(r*.3+g*.59+b*.11)/255,M=Math.max(r,g,b),m=Math.min(r,g,b),s=M-m,q=s?M==r?((g-b)/s+6)%6:M==g?(b-r)/s+2:(r-g)/s+4:4,deg=q*60;
  /* pale walls are ivory and violet ones crystal, so only the details have a colour of their own */const S=SET[s<26||s/M<.16?'blue':deg<24||deg>=318?'coral':deg<66?l>.7&&s<130?'blue':'gold':deg<178?'mint':'blue'].map(rgb);let i=1;while(i<4&&l>at[i])i++;const p=mix(S[i-1],S[i],clamp((l-at[i-1])/(at[i]-at[i-1])));
  return kept[h]='#'+mix(p,c,.18).map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')+h.slice(7)}})();
/* K: what a building is made with ({T, C, P, std, lit, glow, vc, k, tubeG, ...}). Returns the same, in the colours of the Flipside */
const frosted=K=>{const T=K.T,P=Object.create(K.P,{paint:{value:(g,h)=>K.P.paint(g,ice(h))}}),C=h=>K.C(ice(h));
 return{...K,P,C,vc:(r=.7,o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:Math.max(.22,r*.75),envMapIntensity:.45,...o}),std:(c,r=.7,o={})=>K.std(ice(c),r*.8,o),lit:(c,k)=>K.lit(ice(c),k),glow:(c,...q)=>K.glow(ice(c),...q),k:digKit(T,P.paint,K.tubeG)}};
