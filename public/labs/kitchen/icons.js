/* Pictures for the buttons, and which shelf each ingredient lives on. */
const TOOLPIC=(()=>{const P={
 cut:'<path d="M3 15 17 3c3 3 3 7 0 10l-6 5z"/><path d="m9 16 4 4"/>',
 mash:'<path d="M12 2v11"/><path d="M5 13h14v4H5z"/><path d="M8 17v4M12 17v4M16 17v4"/>',
 mix:'<path d="m3 21 7-7"/><path d="M10 14c-1-5 4-11 10-10 1 6-5 11-10 10z"/><path d="M10 14c1-4 5-8 10-10"/>',
 roll:'<path d="m7 11 6-6 6 6-6 6z" transform="rotate(0 12 12)"/><path d="m16 8 4-4M8 16l-4 4"/><path d="m7 11 6 6"/>',
 stack:'<path d="M4 9c0-4 4-6 8-6s8 2 8 6z"/><path d="M3 13h18"/><path d="M4 17h16v1c0 2-1 3-3 3H7c-2 0-3-1-3-3z"/>',
 blend:'<path d="M6 2h12l-2 13H8z"/><path d="M8 15h8l2 7H6z"/><path d="M7 7h10"/>',
 boil:'<path d="M4 10h16v7c0 2-2 4-4 4H8c-2 0-4-2-4-4z"/><path d="M1 12h3M20 12h3"/><path d="M8 6c-1-1 1-2 0-4M12 6c-1-1 1-2 0-4M16 6c-1-1 1-2 0-4"/>',
 steam:'<path d="M3 15h18v3c0 2-1 3-3 3H6c-2 0-3-1-3-3z"/><path d="M3 11h18v4H3z"/><path d="M8 8c-2-2 2-3 0-6M15 8c-2-2 2-3 0-6"/>',
 fry:'<circle cx="9" cy="13" r="7"/><path d="m14 8 8-6"/><circle cx="9" cy="13" r="2.5"/>',
 deep:'<path d="M3 9h14l-2 11H5z"/><path d="M17 9l5-6"/><path d="M8 9v11M12 9v11M4 14h12"/>',
 bake:'<path d="M3 3h18v18H3z"/><path d="M6 10h12v8H6z"/><path d="M7 6.500h.01M12 6.500h.01M17 6.500h.01"/>',
 grill:'<path d="M3 9h18c0 5-4 8-9 8s-9-3-9-8z"/><path d="m8 16-3 6M16 16l3 6"/><path d="M8 5c-1-1 1-2 0-3M12 5c-1-1 1-2 0-3M16 5c-1-1 1-2 0-3"/>',
 freeze:'<path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17"/><path d="m9 3 3 3 3-3M9 21l3-3 3 3"/>',
 rest:'<path d="M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10z"/><path d="M15 3h5l-5 5h5"/>',
 undo:'<path d="M8 4 3 9l5 5"/><path d="M3 9h11a6 6 0 0 1 0 12H9"/>',clear:'<path d="M4 7h16M9 7V3h6v4"/><path d="M6 7l1 14h10l1-14"/>',keep:'<path d="M3 14v6h18v-6"/><path d="M12 3v11"/><path d="m7 10 5 5 5-5"/>',
 bell:'<path d="M3 17a9 9 0 0 1 18 0z"/><path d="M2 21h20"/><path d="M12 8V4M9 4h6"/>',book:'<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2z"/><path d="M12 6v15"/>',duel:'<path d="m4 3 11 11M20 3 9 14"/><path d="m12 17 5-5M12 17l-5-5"/><path d="m16 15 4 5M8 15l-4 5"/>'};
 return k=>{const s=document.createElement('span');s.className='pic';s.setAttribute('aria-hidden','true');s.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg>`;return s}})();
// shelf: [label, what sits on it]
const SHELVES={veg:['Veg',['potato','onion','tomato','carrot','peas','corn','cabbage','spinach','mushroom','cauliflower']],fruit:['Fruit',['apple','banana','strawberry','mango','lemon','coconut']],dairy:['Eggs, meat, dairy',['egg','chicken','fish','milk','cheese','butter','cream','curd','paneer']],grain:['Grains',['flour','rice','bread','noodles','lentils','besan','suji']],extra:['Flavours',['salt','sugar','spice','chilli','garlic','ginger','chocolate','peanuts','tea','coffee']]};
// what the tool buttons say, when the full name is too long for a button
const TOOLSAY={mix:'Mix',roll:'Roll',stack:'Assemble',rest:'Overnight'};
const shelfOf=k=>k=='water'?'water':Object.keys(SHELVES).find(s=>SHELVES[s][1].includes(k))||'extra';
const SHELFORDER=['water',...Object.values(SHELVES).flatMap(s=>s[1])];
