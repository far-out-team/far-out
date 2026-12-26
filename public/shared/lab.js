// Loaded first by every lab. Gives the lab a way back to the planet and shares the planet's Claude link.
{
 const inside=window.parent!==window;
 // A lab opened inside the planet borrows the planet's connection to Claude, if there is one.
 if(inside)try{const c=window.parent.claude;if(c?.use)window.claude={use:n=>c.use(n)};if(window.parent.ONLINE)window.ONLINE=window.parent.ONLINE}catch{}
 const tell=t=>{try{window.parent.postMessage({planet:t},'*')}catch{}};
 window.LAB={inside,ready(){tell('ready')},leave(){inside?tell('leave'):location.href='../../index.html'}};
 addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.id='exit';b.textContent='Back outside';b.onclick=()=>LAB.leave();document.body.append(b);document.documentElement.classList.add('inlab');
  // While a window is open the browser ignores every button behind it. This one can still be seen, so it still has to work.
  const over=e=>{if(e.target.tagName!='DIALOG')return false;const d=e.target.getBoundingClientRect(),r=b.getBoundingClientRect(),x=e.clientX,y=e.clientY,on=q=>x>=q.left&&x<=q.right&&y>=q.top&&y<=q.bottom;return r.width>0&&on(r)&&!on(d)};
  document.addEventListener('click',e=>{if(over(e)){e.preventDefault();e.stopImmediatePropagation();LAB.leave()}},true);document.addEventListener('pointermove',e=>{if(e.target.tagName=='DIALOG')e.target.style.cursor=over(e)?'pointer':''})});
}
