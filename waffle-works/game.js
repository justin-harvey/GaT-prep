/* Waffle Works: the kitchen. What to ask and how to explain it lives in facts.js. */
(function(){
'use strict';
const F=window.FACTS,$=id=>document.getElementById(id),X='×';
const KEY='bb-waffle-works-v1',PAY='bb-waffle-tokens';   // the main page's backup lists KEY and collects the tokens in PAY
const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
const main=read('brainblasters_v1')||{};
let D=Object.assign({v:1,f:{},top:{},gold:{},shifts:0,days:[],best:0,tokens:0,snd:main.sound!==false,talk:true,seen:0},read(KEY)||{});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){}};
const earn=n=>{if(!n)return;D.tokens+=n;try{localStorage.setItem(PAY,String((+localStorage.getItem(PAY)||0)+n));}catch(e){}};
const calm=matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- sound and speech ---------- */
let AC=null;
function tone(fs,d=.09,type='triangle',v=.13){if(!D.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  fs.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*d;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d*2);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d*2.1);});}catch(e){}}
const S={tap:()=>tone([520],.03,'square',.035),good:()=>tone([523,659,784]),quick:()=>tone([659,784,988,1319],.07),no:()=>tone([262,208],.12,'sine',.12),win:()=>tone([523,659,784,1047,1319],.11)};
function talk(t){if(!D.snd||!D.talk||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.95;speechSynthesis.speak(u);}catch(e){}}

/* ---------- drawing ---------- */
const TOP={ // a topping for each table, drawn in a 40 × 40 box
 2:['Butter','<path d="M6 16l18-6 11 6-18 7z" fill="#FFF3A8"/><path d="M6 16l11 7v9L6 25z" fill="#FFD93D"/><path d="M17 23l18-7v9l-18 7z" fill="#F4C326"/>'],
 10:['Ice cream','<path d="M11 22h18l-9 15z" fill="#E9A84C"/><path d="M15 23l8 9M25 23l-8 9" stroke-width="1.200" fill="none"/><path d="M8 21c-2-9 4-16 12-16s14 7 12 16c-2 3-5 2-6 0-2 3-5 3-6 0-1 3-4 3-6 0-1 2-4 3-6 0z" fill="#FF9EC4"/><path d="M13 13c1-2 3-4 5-4" stroke="#fff" stroke-width="2.500" fill="none"/>'],
 5:['Strawberry','<path d="M20 36C10 30 6 22 9 15c3-4 8-3 11-1 3-2 8-3 11 1 3 7-1 15-11 21z" fill="#E63946"/><path d="M12 13l5-5 3 3 3-3 5 5-8 3z" fill="#2BB673"/><path d="M15 20v2M21 19v2M26 21v2M18 26v2M23 27v2" stroke="#FFE066" fill="none"/>'],
 1:['Powdered sugar','<path d="M11 14h18l3 21H8z" fill="#CFE3FF"/><path d="M12 14c0-6 4-9 8-9s8 3 8 9z" fill="#fff"/><path d="M17 9h.1M20 8h.1M23 9h.1M20 11h.1" stroke-width="3" stroke-linecap="round"/><path d="M12 24h16" fill="none"/>'],
 3:['Blueberries','<circle cx="14" cy="24" r="9" fill="#3F6BE0"/><circle cx="27" cy="26" r="8" fill="#2F52B8"/><circle cx="22" cy="13" r="8" fill="#5B86F2"/><path d="M19 12l3-2 3 2M11 22l3-2 3 2" fill="none"/>'],
 4:['Chocolate chips','<path d="M5 28c0-6 5-8 8-15 2 7 8 9 8 15 0 4-16 4-16 0z" fill="#6B3A1A"/><path d="M20 32c0-5 4-7 7-13 2 6 8 8 8 13 0 4-15 4-15 0z" fill="#8B4E25"/>'],
 9:['Banana','<path d="M8 8c0 14 8 24 25 23 2-1 2-4 0-5C22 25 14 18 13 7c-1-2-5-1-5 1z" fill="#FFD93D"/><path d="M11 12c2 9 9 15 19 17" fill="none" stroke="#C98A10"/>'],
 6:['Cherries','<path d="M13 24C14 14 20 9 29 6 26 13 26 18 27 23" fill="none"/><circle cx="12" cy="28" r="7.5" fill="#D92B3E"/><circle cx="27" cy="29" r="7.5" fill="#F04C5A"/><path d="M29 6c4-2 7 0 8 3-4 1-7 0-8-3z" fill="#2BB673"/>'],
 7:['Sprinkles','<g stroke-width="7" stroke-linecap="round"><path d="M9 12l6 4M25 8l6-2M12 27l-3 6M22 20l7 3M24 33l7-1"/></g><g stroke-width="3.4" stroke-linecap="round"><path d="M9 12l6 4" stroke="#FF6FA5"/><path d="M25 8l6-2" stroke="#3FA9F5"/><path d="M12 27l-3 6" stroke="#FFD93D"/><path d="M22 20l7 3" stroke="#2BD07F"/><path d="M24 33l7-1" stroke="#B26BFF"/></g>'],
 8:['Golden syrup','<path d="M13 5h14v6c6 3 7 7 7 12v9c0 3-2 4-4 4H10c-2 0-4-1-4-4v-9c0-5 1-9 7-12z" fill="#F2A81C"/><path d="M13 5h14v5H13z" fill="#E63946"/><path d="M11 21h18v9H11z" fill="#FFF3C4"/><path d="M20 22.500l1 2.200 2.400.2-1.800 1.600.5 2.400-2.100-1.200-2.100 1.200.5-2.400-1.800-1.600 2.400-.2z" fill="#F2A81C" stroke-width=".8"/>']};
const icon=(t,x=0,y=0,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#111" stroke-width="2" stroke-linejoin="round">${TOP[t][1]}</g>`;
const topSvg=t=>`<svg viewBox="0 0 40 40" aria-hidden="true">${icon(t)}</svg>`;
/* A waffle with r rows and c pockets in each. o.cut = rows above a slice; o.ghost = faint rows underneath; o.fill = rows with syrup; o.sums = labels beside each part. */
function waffle(r,c,o={}){
  const z=30,p=9,gap=o.cut?16:0,gh=o.ghost||0,lab=o.sums?118:0,W=c*z+p*2,H=(r+gh)*z+p*2+gap,parts=o.cut?[[0,o.cut],[o.cut,r]]:[[0,r]];let s='';
  parts.forEach(([a,b],i)=>{const y=a*z+(i?gap:0);s+=`<rect x="0" y="${y}" width="${W}" height="${(b-a)*z+p*2-(o.cut&&!i?4:0)}" rx="11" fill="url(#gold)" stroke="#111" stroke-width="4"/>`;
    for(let q=a;q<b;q++)for(let k=0;k<c;k++){const X0=p+k*z+3.5,Y0=y+p+(q-a)*z+3.5-(o.cut&&!i?2:0),on=o.fill===undefined||q<o.fill;
      s+=`<g${on&&o.grow&&!calm.matches?` style="animation:pop .25s ${q*o.grow}s both;transform-box:fill-box;transform-origin:center"`:''}><rect x="${X0}" y="${Y0}" width="23" height="23" rx="5" fill="${on?`url(#${i?'jam':'syr'})`:'#D98A22'}" stroke="#9A5A12" stroke-width="1.500"/>${on?`<rect x="${X0+4}" y="${Y0+4}" width="7" height="4" rx="2" fill="#fff" opacity=".6"/>`:''}</g>`;}
    if(o.sums)s+=`<text x="${W+12}" y="${y+((b-a)*z+p*2)/2+8}" font-family="Bangers,Impact,sans-serif" font-size="24" fill="#111">${o.sums[i]}</text>`;});
  if(gh){const y=r*z+p*2+4;s+=`<g opacity=".5"><rect x="0" y="${y}" width="${W}" height="${gh*z-2}" rx="11" fill="none" stroke="#111" stroke-width="3" stroke-dasharray="7 6"/>`;for(let q=0;q<gh;q++)for(let k=0;k<c;k++)s+=`<rect x="${p+k*z+3.5}" y="${y+q*z+3}" width="23" height="21" rx="5" fill="#fff8"/>`;s+='</g>';}
  return `<svg class="w" viewBox="-4 -4 ${W+lab+8} ${H+12}" role="img" aria-label="A waffle with ${r} rows of ${c} pockets">${s}</svg>`;
}
const iron=()=>`<svg class="iron" viewBox="0 0 260 190" aria-hidden="true" stroke="#111" stroke-width="5" stroke-linejoin="round"><g class="steam" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M92 40c-9-9 9-14 0-26M130 34c-9-9 9-14 0-26M168 40c-9-9 9-14 0-26"/></g><path d="M32 158h196l10 18H22z" fill="#3A3F4C"/><rect x="34" y="112" width="192" height="46" rx="14" fill="#C3CFE2"/><rect x="42" y="99" width="176" height="17" rx="7" fill="url(#gold)"/><path d="M40 100c0-32 32-48 90-48s90 16 90 48z" fill="#E63946"/><path d="M62 86c8-14 26-20 48-21" fill="none" stroke="#FF9AA2" stroke-width="7" stroke-linecap="round"/><path d="M220 92h28c6 0 6 14 0 14h-28z" fill="#3A3F4C"/><circle cx="70" cy="136" r="9" fill="#2BD07F"/><circle cx="102" cy="136" r="9" fill="#FFD93D"/></svg>`;

/* ---------- home ---------- */
const LEVELS=['Not tried','Learning','Know it','Memorized'];
function pocket(k,x,y,z){const lv=F.level(F.box(D.f,k)),t=F.HOME[k];
  const fill=['#C98327','#FFE9B0','url(#syr)','url(#syr)'][lv],[a,b]=F.parts(k),n=a*b;
  return `<rect x="${x+3}" y="${y+3}" width="${z-6}" height="${z-6}" rx="7" fill="${fill}" stroke="#8A4D0E" stroke-width="2"/>`+(lv>1?`<rect x="${x+8}" y="${y+7}" width="11" height="4" rx="2" fill="#fff" opacity=".55"/>`:'')+
    (lv===3?icon(t,x+z/2-16,y+z/2-16,.8):lv?`<text x="${x+z/2}" y="${y+z/2+7}" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="20" fill="${lv===1?'#7A3A0E':'#fff'}">${n}</text>`:'');}
function drawWall(){
  const z=48,o=54;let s=`<rect x="4" y="4" width="552" height="552" rx="34" fill="url(#gold)" stroke="#111" stroke-width="6"/>`;
  for(let i=1;i<=10;i++)s+=[[o+(i-.5)*z,38],[30,o+(i-.5)*z+9]].map(([x,y])=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="25" fill="#111">${i}</text>`).join('');
  s+=`<text x="30" y="39" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="25" fill="#B5480F">${X}</text>`;
  for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){const k=F.key(a,b);s+=`<g class="pk" tabindex="${a===1&&b===1?0:-1}" role="button" data-a="${a}" data-b="${b}" aria-label="${a} times ${b}. ${LEVELS[F.level(F.box(D.f,k))]}">${pocket(k,o+(b-1)*z,o+(a-1)*z,z)}</g>`;}
  $('wall').innerHTML=s;
}
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function home(){
  $('play').hidden=$('rush').hidden=true;$('home').hidden=false;G=null;R=null;
  const c=F.counts(D.f),now=Date.now(),due=F.due(D.f,now).length,t=F.nextTable(D.f),known=c[2]+c[3];
  drawWall();
  $('tally').innerHTML=c[3]===55?'<b>All 55 facts memorized. Incredible!</b>':`<b>${c[3]}</b> memorized, <b>${c[2]}</b> more you know, <b>${55-known}</b> to go`;
  $('key').innerHTML=LEVELS.map((l,i)=>{const k={0:'#C98327',1:'#FFE9B0'}[i]||'url(#syr)';return `<span><svg viewBox="0 0 40 40"><rect x="2" y="2" width="36" height="36" rx="7" fill="${k}" stroke="#8A4D0E" stroke-width="3"/>${i===3?icon(5,4,3,.8):''}</svg>${l}</span>`;}).join('');
  const left=t?F.row(t).filter(k=>F.box(D.f,k)<3).length:0;
  $('say').innerHTML=!D.shifts?'Welcome to the kitchen! Every waffle is a times fact. <b>3 rows of 4 pockets is 12.</b> Fill the Mega Waffle with me!'
    :c[3]===55?'You memorized the whole Mega Waffle! Keep it warm with a shift now and then.'
    :due>5?`Welcome back! <b>${due} facts</b> are ready to check. Remembering them today makes them stick.`
    :t?`${F.fresh(t).length<5?`The ${t}s only have <b>${plural(F.fresh(t).length,'new fact')}</b>. You know the rest already! `:''}Get <b>${plural(left,'more fact')}</b> in the ${t}s to win ${TOP[t][0].toLowerCase()}.`
    :`You know every table! Facts turn into toppings when you still remember them on another day.`;
  $('start').innerHTML=`Start a shift<small>12 orders and a Big Order, about 5 minutes</small>`;
  const canRush=known+c[1]>=8;$('rushBtn').disabled=!canRush;
  $('rushBtn').innerHTML=canRush?`Waffle Rush<small>60 seconds. Best: ${D.best}</small>`:`Waffle Rush<small>Opens when you’ve met 8 facts</small>`;
  $('tabs').innerHTML=F.ORDER.map(x=>{const n=F.row(x).filter(k=>F.box(D.f,k)>=3).length,g=F.tableGold(D.f,x),got=D.top[x];
    return `<button class="tab ${got?'done':'off'} ${x===t?'next':''}" data-t="${x}">${topSvg(x)}<b>${x}s</b><small>${g?'Done!':`${n} of 10`}</small></button>`;}).join('');
  sndUI();
}
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.500h4l5-4.500v14l-5-4.500H4z" fill="#FFD93D"/>',SPKON=SPK+'<path d="M16.500 9c1.500 1.800 1.500 4.200 0 6M19 6.500c3 3.200 3 7.800 0 11"/></svg>',SPKOFF=SPK+'<path d="M17 9.500l5 5M22 9.500l-5 5"/></svg>';
const TLK=on=>`<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M3 5h18v11h-9l-5 4v-4H3z" fill="${on?'#FFD93D':'#fff'}"/>${on?'<path d="M7.500 9.500h9M7.500 12.500h6"/>':'<path d="M4 21L20 3"/>'}</svg>`;
function sndUI(){[$('snd'),...document.querySelectorAll('.snd2')].forEach(b=>{b.innerHTML=D.snd?SPKON:SPKOFF;b.setAttribute('aria-pressed',D.snd);});$('talk').innerHTML=TLK(D.talk);$('talk').setAttribute('aria-pressed',D.talk);}
const flip=()=>{D.snd=!D.snd;if(!D.snd&&window.speechSynthesis)speechSynthesis.cancel();save();sndUI();S.good();};
$('snd').onclick=flip;document.querySelectorAll('.snd2').forEach(b=>b.onclick=flip);
$('talk').onclick=()=>{D.talk=!D.talk;save();sndUI();if(D.talk)talk('I will say each answer out loud.');else if(window.speechSynthesis)speechSynthesis.cancel();};

/* ---------- cards over the page ---------- */
let back=null;
function card(html,big){back=back||document.activeElement;$('over').innerHTML=`<div class="card" tabindex="-1">${html}</div>`;$('over').hidden=false;{const k=$('over').querySelector('.bk');if(k)$('over').firstChild.prepend(k)}const b=$('over').querySelector('[data-first]')||$('over').firstChild;b.focus({preventScroll:true});}
function shut(){$('over').hidden=true;$('over').innerHTML='';if(back&&back.isConnected)back.focus({preventScroll:true});back=null;}
$('over').addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b);else if(e.target===$('over')&&$('over').querySelector('[data-do=shut]'))shut();});
const DO={shut,home:()=>{shut();home();},again:()=>{shut();shift(0);},focus:b=>{shut();shift(+b.dataset.t);},rush:()=>{shut();rush();}};
function howTo(a,b){const t=F.trick(a,b);return {t,svg:o=>waffle(t.rows,t.n,Object.assign({cut:t.cut?t.cut[0]:0,ghost:t.ghost||0,sums:t.cut?[`${t.cut[0]} ${X} ${t.n} = ${t.cut[0]*t.n}`,`${t.cut[1]} ${X} ${t.n} = ${t.cut[1]*t.n}`]:null},o))};}
function factCard(a,b){const h=howTo(a,b),k=F.key(a,b),r=D.f[k],lv=F.level(F.box(D.f,k));
  card(`<h2 style="text-align:center">${a} ${X} ${b} = ${a*b}</h2>${h.svg()}<p class="note">${h.t.say} <b>${/^\d+ [+−]/.test(h.t.sum)?`${h.t.sum} = ${a*b}`:''}</b></p><p style="text-align:center;margin-top:10px">${LEVELS[lv]}${a!==b?`. Turn the waffle and it’s ${b} ${X} ${a}. Same answer!`:'. A perfect square waffle!'}</p><div class="row"><button class="bk" data-do="shut" data-first>← Back</button></div>`);
  talk(`${a} times ${b} is ${a*b}`);}
$('wall').addEventListener('click',e=>{const g=e.target.closest('.pk');if(g)factCard(+g.dataset.a,+g.dataset.b);});
$('wall').addEventListener('keydown',e=>{const g=e.target.closest('.pk');if(!g)return;let a=+g.dataset.a,b=+g.dataset.b;const m={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
  if(m){e.preventDefault();a=Math.min(10,Math.max(1,a+m[0]));b=Math.min(10,Math.max(1,b+m[1]));const n=$('wall').querySelector(`[data-a="${a}"][data-b="${b}"]`);g.tabIndex=-1;n.tabIndex=0;n.focus();}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();factCard(a,b);}});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;const t=+b.dataset.t,n=F.fresh(t).length,left=F.row(t).filter(k=>F.box(D.f,k)<3).length;
  card(`<div style="display:flex;gap:12px;align-items:center"><span style="width:64px;flex:none">${topSvg(t)}</span><div><h2>The ${t}s</h2><p>${D.top[t]?`You won ${TOP[t][0].toLowerCase()}!`:`Know ${left} more to win ${TOP[t][0].toLowerCase()}.`}</p></div></div>
  <p class="note" style="margin-top:12px"><b>The secret:</b> ${F.SECRET[t]}</p>
  <div class="facts" style="justify-content:center;margin-top:12px">${F.row(t).map((k,i)=>`<span class="${F.box(D.f,k)>=3?'up':''}">${t} ${X} ${i+1}${F.box(D.f,k)?` = ${t*(i+1)}`:''}</span>`).join('')}</div>
  <p style="text-align:center">${n<10?`Only ${plural(n,'fact')} here ${n===1?'isn’t':'aren’t'} in an earlier table.`:'A great place to start.'}</p>
  <div class="row"><button class="bk" data-do="shut">← Back</button><button class="red" data-do="focus" data-t="${t}" data-first>Practice the ${t}s</button></div>`);});

/* ---------- number pad ---------- */
function pad(el,help){el.innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')+`<button class="del" data-n="del" aria-label="Erase">⌫</button><button data-n="0">0</button><button class="ok" data-n="ok" aria-label="Enter answer">OK</button>`+(help?`<button class="help" data-n="help">Show me the waffle</button><button class="next" data-n="next"></button>`:'');}
pad($('pad'),1);pad($('rpad'),0);
const press=n=>{if(!$('over').hidden)return;if(R)rkey(n);else if(G)gkey(n);};
['pad','rpad'].forEach(id=>$(id).addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){b._p=1;press(b.dataset.n);}}));
['pad','rpad'].forEach(id=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b._p){b._p=0;return;}press(b.dataset.n);}));   // keyboards and screen readers
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){if(!$('over').hidden){if($('over').querySelector('[data-do=shut]'))shut();}else if(G||R)quit();return;}
  if(!$('over').hidden||!(G||R))return;
  if(/^\d$/.test(e.key))press(e.key);else if(e.key==='Backspace'){e.preventDefault();press('del');}
  else if(e.key==='Enter'){if(e.target.closest('.top')||!(R?R.typed:G.q&&(G.q.typed||G.q.done)))return;e.preventDefault();press('ok');}});   // with nothing typed, Enter works the focused button

/* ---------- a shift ---------- */
let G=null,R=null;
function shift(focus){
  if(focus&&F.row(focus).every(k=>F.box(D.f,k)>=3)===false)D.focus=focus;
  G={s:F.newShift(focus),n:0,right:0,marks:[],ups:[],miss:[],before:F.ORDER.filter(t=>F.tableDone(D.f,t)),big:null};
  $('home').hidden=true;$('play').hidden=false;ask();
}
function quit(){if(R)stopRush();home();}
$('quit').onclick=quit;$('rquit').onclick=quit;
function dots(){$('dots').innerHTML=Array.from({length:F.SHIFT+1},(_,i)=>`<i class="${i===F.SHIFT?'big ':''}${G.marks[i]===1?'y':G.marks[i]===0?'n':i===G.n?'on':''}"></i>`).join('');$('dots').setAttribute('aria-label',`Order ${Math.min(G.n+1,F.SHIFT+1)} of ${F.SHIFT+1}`);$('dots').setAttribute('role','img');}
function ask(){
  const big=G.n>=F.SHIFT;let q;
  if(big){const st=F.story(D.f);q={big:1,ans:st.answer,st};}
  else{const k=F.pick(D.f,G.s,Date.now()),b0=F.box(D.f,k);let [a,b]=F.parts(k);if(G.s.focus?b===G.s.focus&&a!==b:Math.random()<.5)[a,b]=[b,a];
    q={k,a,b,ans:a*b,isNew:b0===0,flip:b0>=4&&a>1&&Math.random()<.35};if(q.flip)q.ans=a;}   // memorized facts sometimes come backwards: ? × 7 = 42
  $('pad').classList.remove('done');G.from=performance.now();
  Object.assign(q,{typed:'',tries:0,helped:false,done:false,t0:performance.now(),t1:0});G.q=q;
  dots();ticket();$('scene').classList.remove('wide');$('cook').src='heroes/gizmo-ready.png';
  $('dish').innerHTML=iron()+`<p class="note">${big?'<b>The Big Order!</b> Read the story, then work it out.':q.isNew?'A <b>new waffle!</b> Try it, or tap Show me.':q.flip?'A <b>mystery order!</b> Which number is missing?':'How many pockets?'}</p>`;
  const h=$('pad').querySelector('.help');h.disabled=false;h.textContent=big?'Give me a clue':'Show me the waffle';
  if(big&&main.autoread)talk(q.st.text.replace(/<[^>]+>/g,''));
}
function ticket(){const q=G.q,v=q.typed||'?';$('ticket').innerHTML=q.big?`<p class="story">${q.st.text}</p><p class="bang a"><b>${v}</b></p>`:q.flip?`<div class="bang q"><b>${v}</b> ${X} ${q.b} = ${q.a*q.b}</div>`:`<div class="bang q">${q.a} ${X} ${q.b} = <b>${v}</b></div>`;}
function gkey(n){const q=G.q;if(!q)return;
  if(q.done){if(performance.now()-q.end>250)next();return;}
  if(n==='next'||performance.now()-G.from<250)return;          // a double tap on Next must not press a number
  if(n==='help'){help();return;}
  if(n==='del')q.typed=q.typed.slice(0,-1);
  else if(n==='ok'){if(q.typed)check();return;}
  else if(q.typed.length<3){if(!q.t1)q.t1=performance.now();q.typed=q.typed==='0'?n:q.typed+n;}
  S.tap();ticket();if(+q.typed===q.ans&&q.typed)check();
}
function record(right){const q=G.q;if(q.scored)return;q.scored=1;const good=right&&(!q.helped||q.isNew);G.marks[G.n]=good?1:0;if(good){if(q.big)G.big=true;else G.right++;}
  if(q.big||q.flip&&right)return;                       // a missing-number order only counts if it's missed
  const quick=right&&!q.helped&&q.t1-q.t0<4000&&performance.now()-q.t0<7500,[was,is]=F.mark(D.f,q.k,{right,quick,helped:q.helped},Date.now());q.quick=quick;
  if(is>was)G.ups.push([q.k,is]);if(!right&&!q.isNew)G.miss.push(q.k);
  F.took(G.s,q.k,right&&!q.helped,q.isNew);save();}
function check(){const q=G.q;if(+q.typed===q.ans)return win();
  record(false);q.tries++;S.no();const said=q.typed;q.typed='';ticket();$('ticket').classList.remove('shake');void $('ticket').offsetWidth;$('ticket').classList.add('shake');
  if(q.big){$('dish').innerHTML=clue()+`<p class="note">Not <b>${said}</b>. ${q.tries>1?`${q.st.why}. Type <b>${q.ans}</b>.`:`Start with ${F.parts(q.st.k).join(` ${X} `)}.`}</p>`;return;}
  show(`Not <b>${said}</b>. `,q.tries>1);
}
const clue=()=>{const [a,b]=F.parts(G.q.st.k);$('scene').classList.add('wide');return waffle(a,b);};
function help(){const q=G.q;if(q.done)return;q.helped=true;$('pad').querySelector('.help').disabled=true;
  if(q.big){const [a,b]=F.parts(q.st.k);$('dish').innerHTML=clue()+`<p class="note">This waffle is <b>${a} ${X} ${b}</b>. The story uses it. What happens next?</p>`;return;}
  show('');}
function show(lead,tell){const q=G.q,h=howTo(q.a,q.b),p=q.a*q.b;$('scene').classList.add('wide');q.seen=1;
  $('dish').innerHTML=h.svg(calm.matches?{}:{grow:.12})+`<p class="note">${lead}${tell?`${q.a} ${X} ${q.b} is <b>${p}</b>. Type <b>${q.ans}</b>.`:q.flip?`${plural(p,'pocket')} in all, with ${q.b} in each row. How many rows?`:`${h.t.say} ${/[+−]/.test(h.t.sum)?`What is <b>${h.t.sum}</b>?`:''}`}</p>`;}
const CHEER=['Order up!','Perfect!','Golden!','Sizzling!','Hot off the iron!','Yum!'],CALM=['You worked it out!','Good thinking!','That’s right!'];
function win(){const q=G.q;record(true);q.done=true;q.end=performance.now();G.s.i||0;
  const p=q.big?0:q.a*q.b,first=G.marks[G.n]===1&&!q.helped;(q.quick?S.quick:S.good)();
  $('ticket').innerHTML=q.big?`<p class="bang a pop" style="padding:6px 0">${q.st.why}</p>`:`<div class="bang q pop">${q.a} ${X} ${q.b} = ${p}</div>`;
  $('scene').classList.remove('wide');$('cook').src='heroes/gizmo-cheer.png';
  const line=q.big?(first?'<b>Big Order done!</b> That took real thinking.':'You got there! Big Orders are tricky.'):q.helped||q.tries?'Now you’ve got it. You’ll see this one again soon.':(q.quick?CHEER:CALM)[Math.floor(Math.random()*(q.quick?6:3))];
  const [a,b]=q.big?F.parts(q.st.k):[q.a,q.b];$('dish').innerHTML=`${waffle(a,b).replace('class="w"','class="w pop"')}<p class="note">${line}</p>`;
  if(!q.big)talk(`${q.a} times ${q.b} is ${p}`);
  // he moves on when he's ready: the Next button, Enter, or a tap on the waffle
  const nx=$('pad').querySelector('.next');nx.textContent=q.big?'Finish shift ▶':G.n===F.SHIFT-1?'Big Order ▶':'Next waffle ▶';$('pad').classList.add('done');nx.focus({preventScroll:true});
}
function next(){if(!G||!G.q||!G.q.done)return;G.q=null;G.n++;if(G.n>F.SHIFT)finish();else ask();}
function finish(){
  const won=F.ORDER.filter(t=>F.tableDone(D.f,t)&&!D.top[t]),day=F.dayOf(Date.now());won.forEach(t=>D.top[t]=day);
  const tokens=F.pay(G.right,!!G.big,won.length);D.shifts++;if(!D.days.includes(day))D.days=D.days.concat(day).slice(-400);earn(tokens);save();S.win();
  const ups=new Map(G.ups),miss=[...new Set(G.miss)].filter(k=>F.box(D.f,k)<3),name=k=>F.parts(k).join(` ${X} `),mem=[...ups].filter(([k,l])=>l===3&&F.box(D.f,k)>=4),know=[...ups].filter(([k])=>F.box(D.f,k)===3);
  const g=G;G=null;
  card(`<div class="res"><img src="heroes/waffle-cheer.png" alt="Captain Waffle cheering"><div><h2>Shift done!</h2><p style="font-size:20px"><b>${g.right} of ${F.SHIFT}</b> right on the first try${g.big?', plus the Big Order':''}.</p><p style="margin-top:8px">${main.arcadeOn===false?'':tokens?`<span class="pill">+${plural(tokens,'arcade token')}</span>`:'Get 6 right on the first try to earn a token.'}</p></div></div>
  ${won.map(t=>`<div class="note" style="display:flex;align-items:center;gap:12px;justify-content:center;margin-top:12px;background:#FFF0B0"><span style="width:52px">${topSvg(t)}</span><span><b>New topping: ${TOP[t][0]}!</b><br>You know all your ${t}s.</span></div>`).join('')}
  ${mem.length?`<p style="margin-top:12px">Memorized:</p><div class="facts">${mem.map(([k])=>`<span class="up">${name(k)} = ${F.parts(k)[0]*F.parts(k)[1]}</span>`).join('')}</div>`:''}
  ${know.length?`<p style="margin-top:12px">Now you know:</p><div class="facts">${know.map(([k])=>`<span class="up">${name(k)} = ${F.parts(k)[0]*F.parts(k)[1]}</span>`).join('')}</div><p>Remember them on another day and they turn into toppings!</p>`:''}
  ${miss.length?`<p style="margin-top:12px">Still cooking:</p><div class="facts">${miss.map(k=>`<span class="no">${name(k)} = ${F.parts(k)[0]*F.parts(k)[1]}</span>`).join('')}</div>`:''}
  <div class="row"><button data-do="home">Kitchen</button><button class="red" data-do="again" data-first>Next shift ▶</button></div>`);
}
$('scene').addEventListener('click',()=>{if(G&&G.q&&G.q.done)gkey('next');});
$('start').onclick=()=>shift(0);

/* ---------- Waffle Rush: facts he has already met, against the clock ---------- */
$('rushBtn').onclick=()=>rush();
function rush(){
  const pool=F.ALL.filter(k=>F.box(D.f,k)>0);if(pool.length<8)return;
  R={pool,left:60,score:0,combo:0,typed:'',item:null,last:[],wait:0,done:0,miss:[],t:performance.now()};
  $('home').hidden=true;$('rush').hidden=false;$('score').textContent='0';$('belt').innerHTML='<img class="l" src="heroes/gizmo-ready.png" alt=""><img class="r" src="heroes/waffle-ready.png" alt="">';deal();R.raf=requestAnimationFrame(tick);
}
function deal(){
  const best=R.pool.filter(k=>!R.last.includes(k)),strong=best.filter(k=>F.box(D.f,k)>=2),from=strong.length>5&&Math.random()<.85?strong:best;
  const k=from[Math.floor(Math.random()*from.length)];let [a,b]=F.parts(k);if(Math.random()<.5)[a,b]=[b,a];R.last=R.last.concat(k).slice(-5);
  const el=document.createElement('div');el.className='crate';el.innerHTML=`<div class="t">${a} ${X} ${b}</div><svg viewBox="0 0 120 88" aria-hidden="true"><ellipse cx="60" cy="72" rx="54" ry="13" fill="#fff" stroke="#111" stroke-width="4"/><rect x="24" y="14" width="72" height="54" rx="12" fill="url(#gold)" stroke="#111" stroke-width="4"/>${[0,1,2].map(i=>[0,1].map(j=>`<rect x="${32+i*20}" y="${22+j*20}" width="15" height="15" rx="4" fill="url(#syr)"/>`).join('')).join('')}</svg>`;
  $('belt').appendChild(el);R.item={k,a,b,ans:a*b,el,x:0,time:Math.max(5.5,10-R.combo*.35)};R.typed='';$('rans').textContent='';
}
function tick(t){
  if(!R)return;const dt=Math.min(.05,(t-R.t)/1000);R.t=t;R.left-=dt;$('clock').style.transform=`scaleX(${Math.max(0,R.left/60)})`;
  if(R.wait>0){R.wait-=dt;if(R.wait<=0){R.item.el.remove();if(R.left>0)deal();}}
  else{const i=R.item;i.x+=dt/i.time;const w=$('belt').clientWidth;i.el.style.transform=`translateX(${-190+(w+190)*i.x}px)`;if(i.x>=1)burn();}
  if(R.left<=0&&R.wait<=0){endRush();return;}
  R.raf=requestAnimationFrame(tick);
}
function burn(){const i=R.item;R.combo=0;R.miss.push(i.k);S.no();i.el.className='crate bad';i.el.querySelector('.t').innerHTML=`${i.a} ${X} ${i.b} = <b>${i.ans}</b>`;i.el.style.width='250px';i.el.style.transform=`translateX(${($('belt').clientWidth-250)/2}px)`;R.wait=1.7;R.typed='';$('rans').textContent='';}
function rkey(n){if(R.wait>0||!R.item)return;
  if(n==='del')R.typed=R.typed.slice(0,-1);else if(n==='ok'){if(R.typed&&+R.typed!==R.item.ans)burn();return;}else if(R.typed.length<3)R.typed+=n;
  $('rans').textContent=R.typed;
  if(R.typed&&+R.typed===R.item.ans){R.combo++;R.score+=10+Math.min(10,R.combo-1)*2;R.done++;$('score').textContent=R.score;S.quick();R.item.el.className='crate good';R.item.el.querySelector('.t').innerHTML=`${R.item.a} ${X} ${R.item.b} = <b>${R.item.ans}</b>`;R.wait=.4;}
  else S.tap();}
function stopRush(){cancelAnimationFrame(R.raf);R=null;}
function endRush(){
  const r=R;stopRush();const best=r.score>D.best;if(best)D.best=r.score;const miss=[...new Set(r.miss)];
  miss.forEach(k=>{const f=D.f[k];if(f)f.d=Math.min(f.d,Date.now());});   // a miss in the rush only means: check this one again soon
  save();S.win();$('rush').hidden=true;$('home').hidden=false;
  card(`<div class="res"><img src="heroes/${r.done>5?'gizmo-cheer':'gizmo-ready'}.png" alt="Gizmo"><div><h2>${best?'New best!':'Time’s up!'}</h2><p style="font-size:20px"><b>${r.score}</b> points, <b>${plural(r.done,'waffle')}</b> served.</p><p>Best: ${D.best}</p></div></div>
  ${miss.length?`<p style="margin-top:12px">Check these in your next shift:</p><div class="facts">${miss.map(k=>`<span class="no">${F.parts(k).join(` ${X} `)} = ${F.parts(k)[0]*F.parts(k)[1]}</span>`).join('')}</div>`:''}
  <div class="row"><button data-do="home">Kitchen</button><button class="red" data-do="rush" data-first>Play again</button></div>`);
}
document.addEventListener('visibilitychange',()=>{if(R)R.t=performance.now();if(G&&G.q&&!G.q.t1)G.q.t0=performance.now();});

/* ---------- grown-ups ---------- */
$('grown').onclick=()=>{
  const hard=F.ALL.filter(k=>D.f[k]&&D.f[k].w>1&&F.box(D.f,k)<4).sort((a,b)=>D.f[b].w-D.f[a].w).slice(0,8),c=F.counts(D.f);
  card(`<h2>For grown-ups</h2><ul>
  <li><b>What it teaches:</b> the 55 multiplication facts up to 10 × 10. Two facts like 6 × 7 and 7 × 6 count as one.</li>
  <li><b>How it helps him memorize:</b> he types each answer from memory, meets only a few new facts at a time, and sees a missed fact again three orders later. Facts he knows come back after a day, then 3, 8 and 30 days.</li>
  <li><b>“Memorized”</b> means a quick right answer on at least two different days. “Quick” is about 4 seconds, and he isn’t shown a timer in a shift.</li>
  <li><b>Help:</b> “Show me the waffle” cuts a hard fact into easy ones, such as 7 × 8 = 40 + 16.</li>
  <li><b>Big Orders</b> are story problems, and many take two steps.</li>
  <li><b>Tokens:</b> 6 of 12 right on the first try earns 1, and 10 of 12 earns 2. The Big Order adds 1 and a finished table adds 3. Waffle Rush earns none.</li>
  <li><b>A good pace:</b> one or two shifts a day. Days apart matter more than long sessions.</li></ul>
  <p>So far: <b>${plural(D.shifts,'shift')}</b> on <b>${plural(D.days.length,'day')}</b>. ${c[3]} memorized, ${c[2]} known, ${c[1]} learning, ${c[0]} not tried.</p>
  ${hard.length?`<p style="margin-top:8px">Trickiest right now:</p><div class="facts">${hard.map(k=>`<span class="no">${F.parts(k).join(` ${X} `)}</span>`).join('')}</div>`:''}
  <div class="row"><button class="bk" data-do="shut" data-first>← Back</button></div>`);};
home();
})();
