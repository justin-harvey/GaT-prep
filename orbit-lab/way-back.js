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
 back:last?go[last]:['⏳ Time Machine',DOOR],DOOR,
 same:u=>u+tail(path),                                   // to the other side of the harbor: the way back stays the same
 pier:()=>last==='pier'?go.pier[1]:'pier.html'+tail(path),  // to the Fish Pier
 on:u=>u+tail([...path,'pier'])};                        // from the Fish Pier to somewhere else
})();
