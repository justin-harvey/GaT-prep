/* Waffle Works: which facts to ask, when to ask them again, and how to explain them.
   No page code here, so tests.js can run it on its own.

   Every fact is kept once: 6 × 7 and 7 × 6 are the same waffle, turned. A fact sits in a box from 0 to 6:
     0 new · 1-2 learning · 3 knows it · 4-6 memorized
   A quick right answer moves it up, but past box 3 only on a later day, because remembering after a break
   is what makes it stick. A miss sends it back to learning. Higher boxes come back less often. */
(function(root){
'use strict';
const ORDER=[2,10,5,1,3,4,9,6,7,8];           // easy tables first, so each later one has fewer new facts
const HOUR=36e5,DAY=24*HOUR,WAIT=[0,0,0,16*HOUR,3*DAY-8*HOUR,8*DAY-8*HOUR,30*DAY-8*HOUR];
const SHIFT=12,GAP=3;                          // orders in a shift; other orders before a missed fact returns
const key=(a,b)=>a<=b?a+'x'+b:b+'x'+a, parts=k=>k.split('x').map(Number);
const ALL=[];for(let a=1;a<=10;a++)for(let b=a;b<=10;b++)ALL.push(key(a,b));
const row=t=>Array.from({length:10},(_,i)=>key(t,i+1));
const HOME={};ORDER.forEach(t=>row(t).forEach(k=>{if(!(k in HOME))HOME[k]=t;}));   // the table that first brings in a fact
const fresh=t=>row(t).filter(k=>HOME[k]===t);
const box=(f,k)=>f[k]?f[k].b:0;
const level=b=>b>=4?3:b===3?2:b>0?1:0;         // 0 new, 1 learning, 2 knows it, 3 memorized
const dayOf=now=>{const d=new Date(now);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};

/* res: {right, quick, helped} for the first try. Changes f[k] and returns [level before, level after]. */
function mark(f,k,res,now){
  const r=f[k]||(f[k]={b:0,d:0,y:0,n:0,w:0}),was=level(r.b),today=dayOf(now),first=!r.n;r.n++;
  if(!res.right||res.helped){if(!res.right)r.w++;r.b=r.b>=4?2:1;r.d=now;}
  else if(!res.quick){if(r.b<2)r.b=2;r.d=r.b>=3?now+WAIT[3]:now;}
  else if(r.b<3){r.b=first?3:r.b+1;if(r.b===3)r.y=today;r.d=now+WAIT[r.b];}
  else{if(r.y!==today&&r.b<6){r.b++;r.y=today;}r.d=now+WAIT[r.b];}
  return [was,level(r.b)];
}
const tableDone=(f,t)=>row(t).every(k=>box(f,k)>=3), tableGold=(f,t)=>row(t).every(k=>box(f,k)>=4);
const nextTable=f=>ORDER.find(t=>!tableDone(f,t))||0;
function counts(f){const c=[0,0,0,0];ALL.forEach(k=>c[level(box(f,k))]++);return c;}
const due=(f,now)=>ALL.filter(k=>box(f,k)>=3&&f[k].d<=now);

/* A shift asks one fact at a time. s = newShift(table or 0); pick(f,s,now) gives the next fact; took(s,k,ok) records it. */
const newShift=focus=>({focus:focus||0,i:0,last:{},times:{},back:[],fresh:0});
function pick(f,s,now,rnd=Math.random){
  const some=a=>a[Math.floor(rnd()*a.length)],rested=k=>!(k in s.last)||s.i-s.last[k]>=GAP,mine=s.focus?row(s.focus):ALL;
  const ready=s.back.find(x=>s.i>=x.at&&rested(x.k));
  if(ready){s.back.splice(s.back.indexOf(ready),1);return ready.k;}
  const ok=k=>rested(k)&&(s.times[k]||0)<3&&!s.back.some(x=>x.k===k);
  const learning=mine.filter(k=>box(f,k)>0&&box(f,k)<3&&ok(k)).sort((a,b)=>(s.times[a]||0)-(s.times[b]||0));
  const learnN=ALL.filter(k=>box(f,k)>0&&box(f,k)<3).length;
  const review=due(f,now).filter(k=>ok(k)&&!s.times[k]).sort((a,b)=>f[a].d-f[b].d);
  const t=s.focus||nextTable(f),news=t&&s.fresh<8&&learnN<5?row(t).filter(k=>box(f,k)===0&&ok(k)):[];
  const known=mine.filter(k=>box(f,k)>=3&&ok(k)).sort((a,b)=>(s.times[a]||0)-(s.times[b]||0)||f[a].d-f[b].d);
  const lists=s.i%2?[news.slice(0,1),learning,review,known]:[learning,review,news.slice(0,1),known];
  for(const l of lists)if(l.length){const n=(s.times[l[0]]||0);return l===news?l[0]:some(l.filter(k=>(s.times[k]||0)===n).slice(0,3));}
  // nothing rested is left (the very first shifts): bring in one more new fact, or the one asked longest ago
  const spare=t?row(t).filter(k=>box(f,k)===0&&!(k in s.last)):[];
  return spare[0]||mine.slice().filter(k=>box(f,k)>0).sort((a,b)=>(s.last[a]??-9)-(s.last[b]??-9))[0]||key(2,2);
}
function took(s,k,ok,wasNew){s.last[k]=s.i;s.times[k]=(s.times[k]||0)+1;if(wasNew)s.fresh++;s.i++;if(!ok)s.back.push({k,at:s.i+GAP});}

/* How to work a fact out from easier ones. rows is the number that gets cut up. cut: [rows above, rows below];
   ghost: extra rows drawn faintly that were taken away. sum is what to work out at the end. */
const EASY=[10,1,2,5,9,3,4,6,7,8];
function trick(a,b){
  const rows=EASY.find(x=>x===a||x===b),n=rows===a?b:a,p=rows*n,t={rows,n,p};
  const cut=(x,y,say)=>Object.assign(t,{cut:[x,y],sum:`${x*n} + ${y*n}`,say});
  if(rows===10)return Object.assign(t,{sum:`${n} tens`,say:`Ten rows of ${n} is ${n} tens. Put a zero after the ${n}.`});
  if(rows===1)return Object.assign(t,{sum:`1 row of ${n}`,say:`Just one row. One times any number is that number.`});
  if(rows===2)return cut(1,1,`Two rows: double ${n}.`);
  if(rows===5)return Object.assign(t,{ghost:5,sum:`half of ${10*n}`,say:`Ten rows would be ${10*n}. Five rows is half of that.`});
  if(rows===9)return Object.assign(t,{ghost:1,sum:`${10*n} − ${n}`,say:`Ten rows would be ${10*n}. Take one row of ${n} away.`});
  if(rows===3)return cut(2,1,`Two rows is ${2*n}. Add one more row of ${n}.`);
  if(rows===4)return cut(2,2,`Two rows is ${2*n}. Double it for four rows.`);
  if(rows===6)return cut(5,1,`Five rows is ${5*n}. Add one more row of ${n}.`);
  if(rows===7)return cut(5,2,`Five rows is ${5*n}. Two more rows is ${2*n}.`);
  return cut(4,4,`Four rows is ${4*n}. Double it for eight rows.`);
}
const SECRET={2:'Double it. 2 × 8 is 8 + 8.',10:'Put a zero after it. 10 × 7 is 70.',5:'Half of the tens. 10 × 6 is 60, so 5 × 6 is 30.',1:'It stays the same. 1 × 9 is 9.',
  3:'Double it, then add one more. 3 × 7 is 14 + 7.',4:'Double, then double again. 4 × 6: 12, then 24.',9:'One less than the tens. 9 × 6 is 60 − 6. The digits of the answer add up to 9!',
  6:'Five of them, plus one more. 6 × 7 is 35 + 7.',7:'Five of them, plus two more. 7 × 8 is 40 + 16.',8:'Double, double, double. 8 × 3: 6, 12, 24.'};

/* The Big Order at the end of a shift: a story that uses a fact he knows and often needs a second step. */
const STORY=[
  {n:2,make:(a,b,e)=>[`Gizmo packs <b>${a} boxes</b> with <b>${b} waffles</b> in each. Captain Waffle eats <b>${e}</b>. How many waffles are left?`,a*b-e,`${a} × ${b} = ${a*b}, then ${a*b} − ${e} = ${a*b-e}`]},
  {n:2,make:(a,b,e)=>[`There are <b>${a} tables</b> with <b>${b} kids</b> at each. Then <b>${e} more kids</b> run in. How many kids are there now?`,a*b+e,`${a} × ${b} = ${a*b}, then ${a*b} + ${e} = ${a*b+e}`]},
  {n:2,make:(a,b,e)=>[`A tray has <b>${a} rows</b> of <b>${b} strawberries</b>. <b>${e}</b> roll onto the floor. How many are still on the tray?`,a*b-e,`${a} × ${b} = ${a*b}, then ${a*b} − ${e} = ${a*b-e}`]},
  {n:2,make:(a,b,e)=>[`Each robot needs <b>${b} bolts</b>. Gizmo builds <b>${a} robots</b> and has <b>${e} bolts</b> left over. How many bolts did he start with?`,a*b+e,`${a} × ${b} = ${a*b}, then ${a*b} + ${e} = ${a*b+e}`]},
  {n:1,make:(a,b)=>[`<b>${a*b} blueberries</b> are shared equally by <b>${a} waffles</b>. How many blueberries does each waffle get?`,b,`${a} × ${b} = ${a*b}, so each gets ${b}`]},
  {n:1,make:(a,b)=>[`Waffles come in boxes of <b>${b}</b>. The team needs <b>${a*b} waffles</b>. How many boxes is that?`,a,`${a} × ${b} = ${a*b}, so ${a} boxes`]},
  {n:2,make:(a,b,e)=>[`A waffle costs <b>$${b}</b>. Captain Waffle buys <b>${a}</b> and pays with <b>$${a*b+e}</b>. How many dollars does he get back?`,e,`${a} × ${b} = ${a*b}, then ${a*b+e} − ${a*b} = ${e}`]}
];
function story(f,rnd=Math.random){
  let ks=ALL.filter(k=>box(f,k)>=2&&parts(k)[0]>1);if(ks.length<4)ks=[key(2,3),key(2,4),key(2,5),key(2,6)];
  ks.sort((x,y)=>parts(y)[0]*parts(y)[1]-parts(x)[0]*parts(x)[1]);ks=ks.slice(0,Math.max(4,Math.ceil(ks.length/2)));  // lean toward the bigger ones
  let [a,b]=parts(ks[Math.floor(rnd()*ks.length)]);if(rnd()<.5)[a,b]=[b,a];
  const e=2+Math.floor(rnd()*Math.min(8,a*b-3)),[text,answer,why]=STORY[Math.floor(rnd()*STORY.length)].make(a,b,e);
  return {text,answer,why,k:key(a,b)};
}
/* Tokens pay for right first tries, not for finishing. right: first tries out of SHIFT; toppings: tables just finished. */
const pay=(right,big,toppings)=>(right>=10?2:right>=6?1:0)+(big?1:0)+3*toppings;

const api={ORDER,ALL,SHIFT,GAP,HOME,DAY,key,parts,row,fresh,box,level,dayOf,mark,tableDone,tableGold,nextTable,counts,due,newShift,pick,took,trick,SECRET,STORY,story,pay};
if(typeof module!=='undefined')module.exports=api;else root.FACTS=api;
})(typeof self!=='undefined'?self:this);
