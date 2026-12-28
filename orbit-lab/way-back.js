// How he got here, so Back takes him there again. The address remembers it: harbor.html#from=plane.pier means plane, then pier, then here.
// No path at all means he opened the page from a link or from the Time Machine's front page, so Back goes to the front page.
(()=>{
'use strict';
const h=location.hash,m=/from=([a-z.]+)/.exec(h),OK=['boat','plane','pier'],PIER=/pier\.html/.test(location.pathname);
// the addresses from before still work
const path=(m?m[1].split('.'):/#sky/.test(h)?(PIER?['plane']:['plane','pier']):/#(sea|boat)/.test(h)?['boat']:[]).filter(q=>OK.includes(q)).slice(-3);
const tail=p=>p.length?'#from='+p.join('.'):'',last=path[path.length-1],DOOR='../time-machine/index.html';
const go={boat:['⛵ Back to the boat','ocean.html#here'],plane:['🛩️ Back to the plane','sky.html#here'],pier:['🐟 Back to the Fish Pier','pier.html'+tail(path.slice(0,-1))]};
window.WAYBACK={path,last,tail,by:path.includes('plane')?'sky':path.includes('boat')?'sea':'door',
 back:last?go[last]:window.FROMEXPLORE?['🧭 Back to Explore',FROMEXPLORE(PIER?'pier':'time')]:['⏳ Time Machine',DOOR],DOOR,
 same:u=>u+tail(path),                                   // to the other side of the harbor: the way back stays the same
 pier:()=>last==='pier'?go.pier[1]:'pier.html'+tail(path),  // to the Fish Pier
 on:u=>u+tail([...path,'pier']),
 // what to try after he finishes a machine (saved: Orbit Lab's save, here: harbor, shore or ages): the other side of Portland, then the whole world, then the Fish Pier, then Portland today
 all:(saved,k)=>{const q=saved&&saved[k]||{};return k==='pier'?!!q.all:Object.values(q.done||{}).filter(Boolean).length>=5},
 next(saved,here){const W=window.WAYBACK,did=k=>W.all(saved,k);if(here==='ages'){if(!did('harbor')&&!did('shore'))return SIDE.both();if(!did('harbor'))return SIDE.harbor();if(!did('shore'))return SIDE.shore();return did('pier')?SIDE.today():SIDE.pier()}
  const o=here==='shore'?'harbor':'shore';if(!did(o))return SIDE[o]();const both={badge:BADGE};return!did('ages')?{...both,...SIDE.ages()}:!did('pier')?{...both,...SIDE.pier()}:{...both,...SIDE.today()}}};
const PIC='../time-machine/',BADGE=PIC+'both-sides.svg',SIDE={
 harbor:()=>({img:PIC+'harbor-2.webp',say:'Now cross the water! See how Portland grew up.',go:'Go to Portland',url:'harbor.html'+tail(path)}),
 shore:()=>({img:PIC+'shore-2.webp',say:'There’s a giant fort across the water!',go:'Go to the fort',url:'shore.html'+tail(path)}),
 ages:()=>({img:PIC+'world-3.webp',say:'Now see the whole world! Ride back to the dinosaurs.',go:'Go to the dinosaurs',url:'ages.html'+tail(path)}),
 both:()=>({img:PIC+'harbor-1.webp',say:'Now ride through 200 years in Portland, Maine!',go:'Go to Portland',url:DOOR+'#portland'}),
 pier:()=>({img:'icons/pier.webp',say:'Next, step onto a real fishing boat!',go:'Go to the Fish Pier',url:window.WAYBACK.pier()}),
 today:()=>path.includes('plane')?{img:PIC+'harbor-4.webp',say:'See it all from the sky today!',go:'Back to the plane',url:'sky.html#here'}:{img:PIC+'harbor-4.webp',say:'Go see it all today!',go:'Sail there',url:path.includes('boat')?'ocean.html#here':'ocean.html#portland'}};                        // from the Fish Pier to somewhere else
})();
