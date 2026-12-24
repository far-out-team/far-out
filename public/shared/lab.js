// Loaded first by every lab. Gives the lab a way back to the planet and shares the planet's Claude link.
{
 const inside=window.parent!==window;
 // A lab opened inside the planet borrows the planet's connection to Claude, if there is one.
 if(inside)try{const c=window.parent.claude;if(c?.use)window.claude={use:n=>c.use(n)};if(window.parent.ONLINE)window.ONLINE=window.parent.ONLINE}catch{}
 const tell=t=>{try{window.parent.postMessage({planet:t},'*')}catch{}};
 window.LAB={inside,ready(){tell('ready')},leave(){inside?tell('leave'):location.href='../../index.html'}};
 addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.id='exit';b.textContent='Back outside';b.onclick=()=>LAB.leave();document.body.append(b);document.documentElement.classList.add('inlab')});
}
