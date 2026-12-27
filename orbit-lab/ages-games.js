// The World Time Machine's games: fit the pieces, who lived when, time detective, and the day of time. ages-game.js opens them and gives out the badges.
// AGEGAMES(K, G, o) K: animal-kit.js. o: {row, touchTime, back, spots}. The puzzle pieces come from ages-pieces.js.
window.AGEGAMES=(K,G,o)=>{
'use strict';
const{$,P,save,tone,sweep,chime,tada,toast,coach,win,speak,TEST,clamp,rnd}=K,box=$('game'),Z=window.AGEPIECES,no=()=>{tone(300,.16,.16,'triangle');tone(230,.24,.16,'triangle',.12)},pop=()=>tone(700,.07,.14,'triangle'),wait=(s,f)=>{const n=G.gameN;setTimeout(()=>{if(G.gameN===n&&G.at==='game')f()},TEST?5:s*1000)},read=t=>{if(P.read)speak(t)};
G.gameN=0;
const LIST=G.GAMES=[
 {id:'fit',i:'🧩',n:'Fit the pieces',d:'Slide the lands back together'},
 {id:'who',i:'🦕',n:'Who lived when?',d:'Put the animals in their time'},
 {id:'find',i:'🕵️',n:'Time detective',d:'Find the clues on the globe'},
 {id:'day',i:'🕰️',n:'One big day',d:'Squeeze time into one day'}];
const menu=G.games=()=>{if(G.at!=='globe'||G.find)return;const m=5-Object.keys(G.done).filter(k=>G.done[k]).length;K.sheet(`<h2>Time games</h2><p>${m>0?(m===1?'One more badge to go!':`${m} badges to go!`):'You have all five badges!'}</p><div id="gl4">${LIST.map(g=>`<button class="gm ${G.done[g.id]?'ok':''}" data-g="${g.id}"><i>${g.i}</i><span><b>${g.n}</b><small>${g.d}</small></span><em>${G.done[g.id]?'⭐':'☆'}</em></button>`).join('')}</div><p class="ride">${G.done.ride?'⭐ You rode through all of time.':'☆ Ride through time: visit all twelve stops.'}</p><div class="more"><button class="btn" id="mG">OK</button></div>`);$('mG').onclick=K.shut;for(const b of $('gl4').children)b.onclick=()=>{K.shut();play(b.dataset.g)}};
const play=G.playGame=id=>{K.audio();K.untell();({fit,who,find,day})[id]()};
// a game fills the window. h: its title
function open(h,body,cls=''){G.gameN++;G.at='game';G.play=false;$('play').classList.add('gaming');o.back();o.row([]);o.spots(-1);box.className='card '+cls;box.innerHTML=`<header><h2>${h}</h2><button class="btn" id="gX" aria-label="Back to the globe">✖</button></header>${body}`;box.hidden=false;$('gX').onclick=close}
function close(){G.gameN++;box.hidden=true;box.innerHTML='';$('play').classList.remove('gaming');G.at='globe';G.find=null;o.home()}G.closeGame=close;
const done=(id,t)=>{tada();const f=document.createElement('div');f.className='fin';f.innerHTML=`<b>${t}</b><button class="btn y big1" id="gN">OK ▶</button>`;box.append(f);$('gN').onclick=()=>{close();win(id)};$('gN').focus({preventScroll:true});read(t)};

// ---------- 1. Fit the pieces: these are the real shapes, and they really fit ----------
const PIECE=[
 {k:'south',c:'#7bc96f',at:[-88,-26,45],up:[-38,72,45],say:'Drag South America over to Africa. Turn it until it fits!',yes:'It fits! The dots show Mesosaurus, a little reptile found on both sides!'},
 {k:'north',c:'#ff9a8a',at:[-34,-26,30],up:[-6,138,30],say:'Now North America! Where does it go?',yes:'Look! Maine was right beside Africa!'}];
function fit(){const tall=innerHeight>innerWidth,p=(k,c)=>`<path d="${Z[k].edge}" fill="${c}" fill-opacity=".45" stroke="#130d2b" stroke-width=".6" stroke-linejoin="round"/><path d="${Z[k].land}" fill="${c}" stroke="#130d2b" stroke-width="1" stroke-linejoin="round"/>`,dot=(q,c)=>`<circle cx="${q[0]}" cy="${q[1]}" r="2.6" fill="${c}" stroke="#130d2b" stroke-width="1"/>`,D=Z.dots;
 open('Fit the pieces',`<p id="gT"></p><svg id="pz" viewBox="${tall?'-120 -120 238 330':'-172 -112 300 226'}" role="img" aria-label="A puzzle of Africa and the Americas"><g>${p('africa','#ffc65c')}<g id="mA" opacity="0">${D.mesoA.map(q=>dot(q,'#2F80ED')).join('')}</g><text x="52" y="2">Africa</text></g>${PIECE.map(q=>`<path class="gh" id="gh-${q.k}" d="${Z[q.k].edge}"/>`).join('')}${PIECE.map(q=>`<g class="pc" id="pc-${q.k}" hidden>${p(q.k,q.c)}${q.k==='south'?`<g id="mS" opacity="0">${D.mesoS.map(e=>dot(e,'#2F80ED')).join('')}</g>`:`<g id="mM" opacity="0">${dot(D.maine,'#ff2f45')}<text x="${D.maine[0]-6}" y="${D.maine[1]+1.8}" text-anchor="end" class="m">Maine</text></g>`}<text x="${q.k==='south'?6:-48}" y="${q.k==='south'?44:-22}">${q.k==='south'?'South America':'North America'}</text></g>`).join('')}</svg><div class="gb"><button class="btn" id="gL" aria-label="Turn left">↺ Turn</button><button class="btn" id="gR" aria-label="Turn right">Turn ↻</button></div>`,'fit');
 let n=-1,q,e,x=0,y=0,r=0,cx=0,cy=0,drag=null,tries=0,on=false;const svg=$('pz'),put=()=>e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)} ${cx} ${cy})`),scale=()=>{const m=svg.getScreenCTM();return m?m.a:1};
 function next(){n++;if(n>=PIECE.length)return done('fit','You put the lands back together!');q=PIECE[n];e=$('pc-'+q.k);e.removeAttribute('hidden');const b=e.children[0].getBBox();cx=+(b.x+b.width/2).toFixed(1);cy=+(b.y+b.height/2).toFixed(1);[x,y,r]=tall?q.up:q.at;tries=0;on=true;put();$('gT').textContent=q.say;read(q.say)}
 function look(){if(!on)return;const a=Math.abs(((r+540)%360+360)%360-180),d=Math.hypot(x,y);if(d<13&&a<=10){on=false;drag=null;const X=x,Y=y,R=((r+540)%360+360)%360-180;let t=0;const n0=G.gameN,t0=performance.now(),step=()=>{if(G.gameN!==n0)return;t=TEST?1:Math.min(1,(performance.now()-t0)/260);const k=1-(1-t)**3;x=X*(1-k);y=Y*(1-k);r=R*(1-k);put();if(t<1)requestAnimationFrame(step);else{chime();sweep(200,500,120,.4,.3,.8);$('gh-'+q.k).style.opacity=0;for(const i of n?['mM']:['mA','mS'])$(i).setAttribute('opacity',1);$('gT').textContent=q.yes;read(q.yes);wait(5.2,next)}};step();return}
  if(++tries>=4)$('gh-'+q.k).style.opacity=1;if(d<13&&a>10&&tries%2===0)$('gT').textContent='So close! Now turn it.'}
 const turn=k=>{if(!on)return;pop();r+=k;put();look()};$('gL').onclick=()=>turn(-15);$('gR').onclick=()=>turn(15);
 svg.onpointerdown=v=>{if(!on||!v.target.closest('.pc')||v.target.closest('.pc')!==e)return;v.preventDefault();try{svg.setPointerCapture(v.pointerId)}catch(z){}drag=[v.clientX,v.clientY,x,y];e.parentNode.append(e);e.classList.add('up')};svg.onpointermove=v=>{if(!drag||!on)return;const s=scale();x=clamp(drag[2]+(v.clientX-drag[0])/s,-120,110);y=clamp(drag[3]+(v.clientY-drag[1])/s,-90,tall?150:90);put()};svg.onpointerup=svg.onpointercancel=()=>{if(!drag)return;drag=null;e.classList.remove('up');look()};
 G.puzzle={move:(a,b,c)=>{x=a;y=b;r=c;put();look()},at:()=>[n,x,y,r,on],next};next()}

// ---------- 2. Who lived when? ----------
const WHEN=[{s:1,i:'🦕',t:'150 million years ago'},{s:3,i:'☄️',t:'66 million years ago'},{s:4,i:'🌴',t:'50 million years ago'},{s:7,i:'❄️',t:'The Ice Age'}];
const WHO=G.WHO=[{w:'stegosaurus',n:'Stegosaurus',b:0},{w:'brachiosaurus',n:'Brachiosaurus',b:0},{w:'archaeopteryx',n:'The first bird',b:0},{w:'trex',n:'T. rex',b:1},{w:'triceratops',n:'Triceratops',b:1},{w:'ambulocetus',n:'The walking whale',b:2},{w:'eohippus',n:'The tiny horse',b:2},{w:'woollymammoth',n:'Woolly mammoth',b:3},{w:'groundsloth',n:'Giant ground sloth',b:3}];
function who(){const rest=WHO.filter(q=>!/trex|stego/.test(q.w)).sort(()=>rnd()-.5).slice(0,5),l=[...rest,WHO[0],WHO[3]].sort(()=>rnd()-.5);let n=0,miss=0,ok=true;
 open('Who lived when?',`<p id="gT"></p><div class="wq"><img id="gW" alt=""><b id="gNm"></b></div><div class="bins">${WHEN.map((b,i)=>`<button class="bin" data-i="${i}"><i>${b.i}</i><span>${b.t}</span><div></div></button>`).join('')}</div>`,'whog');const bins=[...box.querySelectorAll('.bin')];
 const show=()=>{const q=l[n];G.whoNow=q;miss=0;ok=true;$('gW').src=`icons/ages/${q.w}.webp`;$('gNm').textContent=q.n;$('gT').textContent=`${n+1} of ${l.length}: When did this one live?`;read(q.n+'. When did this one live?')};
 bins.forEach((b,i)=>b.onclick=()=>{if(!ok)return;const q=l[n];if(i===q.b){ok=false;chime();b.classList.add('yes');setTimeout(()=>b.classList.remove('yes'),700);b.lastChild.insertAdjacentHTML('beforeend',`<img src="icons/ages/${q.w}.webp" alt="${q.n}">`);$('gT').textContent=['Yes! You got it!','That’s right!','Yes! Great remembering!'][n%3];wait(1.1,()=>{n++;n<l.length?show():done('who','Everybody is home!')})}
  else{no();miss++;b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');$('gT').textContent=miss>1?`Hint: look for ${WHEN[q.b].i}!`:i<q.b?'Not yet! This one came later. ▶':'Too late! This one lived before that. ◀'}});show()}

// ---------- 3. Time detective: slide until he finds it ----------
// a, b: the part of the slider that's right (0 is 200 million years ago, 11 is today)
const ASK=G.ASK=[
 {q:'Find a time when Maine was next to Africa!',a:0,b:.6,yes:'Yes! That was 200 million years ago.',hint:'Slide all the way back.',see:[-10,12]},
 {q:'Find a sea that cuts North America in two!',a:1.55,b:2.55,yes:'There it is! It covered Kansas.',hint:'Look between the big dinosaur and the falling rock.',see:[-55,35]},
 {q:'Find a time when India was an island!',a:1.8,b:3.7,yes:'Yes! It was sailing toward Asia.',hint:'Spin the globe! It’s in the ocean below Asia.',see:[62,0]},
 {q:'Find Antarctica when it first turned white!',a:4.6,b:5.45,yes:'Brrr! That was 34 million years ago.',hint:'Look at the bottom of the world, near the ice cube.',see:[25,-56]},
 {q:'Find a time when ice covered all of Maine!',a:6.65,b:7.4,yes:'Yes! More than a mile of ice.',hint:'Look for the snowflake.',see:[-80,42]},
 {q:'Find Maine right after the big ice melted!',a:7.75,b:8.45,yes:'You found it! That was 11,000 years ago.',hint:'It’s just after the snowflake.',see:[-72,42]}];
function find(){G.find={n:0,miss:0,ok:true};G.at='globe';o.spots(-1);ask()}
function ask(){const f=G.find,q=ASK[f.n];f.miss=0;f.ok=true;coach(`${f.n+1} of ${ASK.length}: ${q.q}`);G.X.go(...q.see);o.row([{t:'🔎 Found it!',c:'g',on:check},{t:'✖ Stop',sm:true,on:close}]);read(q.q)}
function check(){const f=G.find;if(!f||!f.ok)return;const q=ASK[f.n],t=G.want;if(t>=q.a&&t<=q.b){f.ok=false;chime();toast(q.yes,2.4);const n=f.n;setTimeout(()=>{if(G.find!==f||f.n!==n)return;f.n++;if(f.n<ASK.length)ask();else{close();tada();win('find')}},TEST?5:2500)}else{no();f.miss++;toast(f.miss>1?q.hint:t<q.a?'Not yet! Go later. ▶':'Too far! Go back. ◀',2.2)}}G.found=check;

// ---------- 4. One big day: 200 million years squeezed into 24 hours ----------
const DAY=G.DAY=[
 {i:'<img src="icons/ages/brachiosaurus.webp" alt="">',q:'When did Brachiosaurus live?',h:6,yes:'Six in the morning. Good morning, giants!'},
 {i:'<i>☄️</i>',q:'When did the big rock hit?',h:16.08,yes:'Five after four in the afternoon. The dinosaurs’ day was long!'},
 {i:'<img src="icons/ages/ambulocetus.webp" alt="">',q:'When did whales walk?',h:18,yes:'Six at night. Time for dinner!'},
 {i:'<i>🦶</i>',q:'When did Lucy walk in Africa?',h:23.62,yes:'Almost midnight! It’s 11:37 at night.'},
 {i:'<i>🏛️</i>',q:'When did people build the first cities?',h:23.9993,yes:'Two seconds before midnight! People are brand new.'}];
const clockText=G.clockText=h=>{if(h>23.99)return'Midnight, almost!';let m=Math.round(h*60);const H=Math.floor(m/60)%24,M=m%60;if(!M&&H===0)return'Midnight';if(!M&&H===12)return'Noon';return`${H%12||12}:${String(M).padStart(2,'0')} ${H<12?'in the morning':H<17?'in the afternoon':'at night'}`};
function day(){let tk=0,n=-1,h=12,ok=false;
 open('One big day',`<p id="gT"></p><div class="dayg"><div class="what" id="gI"></div><svg id="ck" viewBox="-60 -60 120 120" aria-hidden="true"><circle r="54" id="ckF" stroke="#130d2b" stroke-width="5"/>${Array.from({length:12},(_,i)=>{const a=(i+1)*Math.PI/6;return`<text x="${(Math.sin(a)*42).toFixed(1)}" y="${(-Math.cos(a)*42+4.6).toFixed(1)}">${i+1}</text>`}).join('')}<line id="ckH" y2="-23" stroke="#130d2b" stroke-width="6" stroke-linecap="round"/><line id="ckM" y2="-34" stroke="#e8483f" stroke-width="4" stroke-linecap="round"/><circle r="4.5" fill="#130d2b"/></svg></div><b id="gH"></b><div class="strip"><input type="range" id="gD" min="0" max="24" step="0.25" value="12" aria-label="Time of day"><div class="mk"></div><div class="lab"><span>🌙</span><span>🌅 6</span><span>☀️ Noon</span><span>🌇 6</span><span>🌙</span></div></div><div class="gb"><button class="btn y" id="gO">✅ My guess!</button></div>`,'dayo');
 const set=v=>{h=clamp(v,0,24);const m=h*60;$('ckH').setAttribute('transform',`rotate(${(m/720*360).toFixed(1)})`);$('ckM').setAttribute('transform',`rotate(${(m%60*6).toFixed(1)})`);$('ckF').setAttribute('fill',h<5||h>20?'#b9c0f5':h<7.5||h>17.5?'#ffd9b0':'#fffbe6');$('gH').textContent=clockText(h);$('gD').value=h};
 const next=()=>{n++;if(n>=DAY.length)return done('day','What a day!');ok=true;const q=DAY[n];$('gI').innerHTML=q.i;$('gT').textContent=n?`${n+1} of ${DAY.length}: ${q.q}`:'Pretend all 200 million years are just one day. '+q.q;$('gO').disabled=$('gD').disabled=false;read($('gT').textContent)};
 $('gD').oninput=()=>{if(ok)set(+$('gD').value)};
 $('gO').onclick=()=>{if(!ok)return;ok=false;$('gO').disabled=$('gD').disabled=true;const q=DAY[n],from=h,far=Math.abs(q.h-h);let t=0;const n0=G.gameN,t0=performance.now(),step=()=>{if(G.gameN!==n0)return;t=TEST?1:Math.min(1,(performance.now()-t0)/1100);const k=t*t*(3-2*t);set(from+(q.h-from)*k);if(t<1){if(performance.now()-tk>90){tk=performance.now();tone(520+t*300,.03,.05,'square')}requestAnimationFrame(step)}else{far<3?chime():pop();$('gT').textContent=(far<1?'Wow, so close! ':far<3.2?'Good guess! ':'Surprise! ')+q.yes;box.querySelector('.mk').insertAdjacentHTML('beforeend',`<span style="left:${(q.h/24*100).toFixed(1)}%">${q.i}</span>`);read(q.yes);wait(4.4,next)}};step()};
 G.dayAt=()=>[n,h,ok];set(12);next()}
return{menu,find}};
