// Orbit Lab: screens, controls, coach, sound and saving.
(()=>{
'use strict';
const S=SIM,W=WORLD,L=LAB,A=ACADEMY,U=GUIDE,{V}=S,$=i=>document.getElementById(i),TEST=/[?&]test\b/.test(location.search);
const KEY='bb-orbit-lab-v1',FKEY='bb-orbit-lab-flight',memory={};
const store={get(k){if(TEST)return memory[k]||null;try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){if(TEST){memory[k]=v;return}try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const read=k=>{try{const v=JSON.parse(store.get(k));return v&&typeof v==='object'?v:null}catch(e){return null}};
const P=Object.assign({stars:{},sats:[],design:{},mute:false,helper:true,guide:true,read:false},read(KEY));
if(!Array.isArray(P.sats))P.sats=[];P.stars=P.stars||{};P.design=P.design||{};P.acad=P.acad||{};P.know=P.know||{};P.miss=P.miss||{};
const save=()=>{const v=read(KEY);if(v&&v.sea)P.sea=v.sea;if(v&&v.air)P.air=v.air;store.set(KEY,JSON.stringify(P))}; // Ocean Lab keeps its progress in the same save, under "sea", and Sky Lab under "air"
const G={screen:'home',m:null,s:null,step:0,marks:[],guess:null,tab:'plan',said:''};
window.__orbit={G,P,S,W,L};

// ---------- Words ----------
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rich=t=>esc(t).replace(/\{(\w+)\|([^}]+)\}/g,'<button class="w" data-w="$1">$2</button>');
const plain=t=>t.replace(/\{\w+\|([^}]+)\}/g,'$1').replace(/[^\p{L}\p{N}\p{P}\s°%]/gu,'');
document.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)wordCard(b.dataset.w)});
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(plain(t));u.rate=.92;speechSynthesis.speak(u)}catch(e){}}
let back=null;
function sheet(html,onclose){const was=$('modal').hidden;$('sheet').innerHTML=html;$('modal').hidden=false;if(was)back=document.activeElement;G.paused=true;$('sheet').scrollTop=0;G.onclose=onclose||null;NAV.bar($('sheet'))}
function shut(){$('modal').hidden=true;G.paused=false;const f=G.onclose;G.onclose=null;if(back&&back.focus)back.focus({preventScroll:true});if(f)f()}
$('modal').addEventListener('click',e=>{if(e.target===$('modal')&&!G.sticky)shut()});
// ---------- Real words on the dials ----------
// kid words first, engineer words when the switch is on. Around Earth and the Moon the high and low points have special names.
const REALW={high:b=>({earth:'Apogee',moon:'Apolune',sun:'Aphelion'}[b]||'Apoapsis'),low:b=>({earth:'Perigee',moon:'Perilune',sun:'Perihelion'}[b]||'Periapsis'),tilt:'Inclination',lap:'Orbital period',push:'Thrust/weight',budget:'Delta-v',shape:'Eccentricity',pro:'Prograde',retro:'Retrograde',north:'Normal',south:'Anti-normal',out:'Radial out',in:'Radial in',node:'Maneuver'};
const T=(k,kid,b)=>P.real&&REALW[k]?(typeof REALW[k]==='function'?REALW[k](b||(G.s&&G.s.body)||'earth'):REALW[k]):kid;
function relabel(){document.querySelectorAll('#aims [data-a]').forEach(b=>{b.lastChild.textContent=T(b.dataset.a,AIMS.find(a=>a[0]===b.dataset.a)[1])});G.sk='';if(G.s&&G.screen==='fly'){hud();drawSide(true)}}
function wordCard(id,done){const w=L.WORDS[id];if(!w)return;beep(660,.06);const live=liveFact(id);
 sheet(`<h2>${esc(w[0])}</h2>${A.CARD[id]?A.pic(A.CARD[id])+(A.CAP[id]?`<p style="font-size:15px">${esc(A.CAP[id])}</p>`:''):''}<p>${esc(w[1])}</p>${live?`<p class="tell mid">${live}</p>`:''}<div class="more"><button class="btn back" id="x">← Back</button><button class="btn" id="rd">🔈 Read it to me</button><button class="btn" id="aw">📖 All words</button></div>`);
 $('x').onclick=done||shut;$('rd').onclick=()=>speak(w[0]+'. '+w[1]);$('aw').onclick=allWords}
function allWords(){const o=Object.values(L.WORDS).sort((a,b)=>a[0].localeCompare(b[0]));
 sheet(`<h2>Space words</h2><p>The name in brackets is what real engineers say.</p><button class="btn back" id="x">${up()}</button><dl>${o.map(w=>`<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl><h2 style="font-size:25px">Real or pretend?</h2><p>This Earth and Moon are 10 times smaller than the real ones, and so is the trip between them. Gravity on the ground is the same as in real life. That makes orbits about 3 times slower and quicker to finish. The air here ends at 60 km. Real space starts at about 100 km. The mountains, trees and clouds are drawn much too big, just for fun!</p><p>Real rockets work the same way: the same laws of motion, the same kinds of burns and the same words.</p>`);$('x').onclick=shut}
function liveFact(id){const s=G.s;if(!s||G.screen!=='fly'||s.status==='pad')return'';const i=S.info(s),k=S.REAL;
 return{apoapsis:i.ap<1e9&&i.ap>0?`Your high point right now: <b>${dist(i.ap)}</b>`:'',periapsis:i.pe>0?`Your low point right now: <b>${dist(i.pe)}</b>`:'Your low point is under the ground right now, so you would come back down.',
  escape:`Your speed: <b>${num(i.orb)} m/s</b>. Escape speed here: <b>${num(i.esc)} m/s</b>. For the real Earth, multiply by about 3.`,orbit:`To circle at this height you need about <b>${num(i.circ)} m/s</b>. You have ${num(i.orb)} m/s.`,period:i.T<1e9?`One lap takes you <b>${dur(i.T)}</b>. For the real, full-size Earth it would be about ${dur(i.T*k)}.`:'You are not going around in a loop right now.',
  inclination:`Your orbit tilt right now: <b>${i.inc.toFixed(0)}°</b>`,twr:`Your push power right now: <b>${i.push.toFixed(1)}</b>`,gravity:`Up here, gravity is <b>${Math.round(i.g/S.G0*100)}%</b> as strong as on Earth’s ground.`}[id]||''}
const num=x=>Math.round(x).toLocaleString('en-US'),dist=x=>!isFinite(x)?'∞':x>=1e9?(x/1e9).toFixed(1)+' million km':Math.abs(x)<9950?num(x)+' m':Math.abs(x)<1e5?(x/1e3).toFixed(1)+' km':num(x/1e3)+' km';
const dur=t=>{t=Math.max(0,Math.round(t));const d=Math.floor(t/86400),h=Math.floor(t/3600)%24,m=Math.floor(t/60)%60,s=t%60;return d?`${d}d ${h}h`:h?`${h}h ${m}m`:m?`${m}m ${s}s`:`${s}s`};

// ---------- Sound (made in the browser, no files) ----------
let ac=null,eng=null;
function audio(){if(P.mute||TEST)return null;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+(Math.random()*2-1)*.09)/1.02;d[i]=l*3}const q=ac.createBufferSource();q.buffer=b;q.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=300;const g=ac.createGain();g.gain.value=0;q.connect(f).connect(g).connect(ac.destination);q.start();eng={g,f}}if(ac.state==='suspended')ac.resume()}catch(e){ac=null}return ac}
function beep(f,t=.09,type='triangle',v=.09,when=0){if(!audio())return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,n);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0005,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}
const tune=a=>a.forEach((f,i)=>beep(f,.22,'triangle',.1,i*.11));
function roar(s,on){if(!eng)return;const p=s&&on&&!P.mute&&!G.paused?(s.boost&&s.boost.fuel>0&&s.ign?1:s.thr):0,air=s?S.thick(s,S.airAlt(s))*(s.body==='earth'?1:.25):0;eng.g.gain.setTargetAtTime(p*(.05+.32*air),ac.currentTime,.08);eng.f.frequency.setTargetAtTime(120+p*(160+500*air),ac.currentTime,.1)}
document.querySelectorAll('[data-snd]').forEach(b=>{const f=()=>b.textContent=P.mute?'🔕':'🔔';f();b.onclick=()=>{P.mute=!P.mute;save();f();if(!P.mute)beep(880);else roar(null,false)}});

let tt=0;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2300)}

// ---------- Home ----------
const starsOf=id=>{const a=P.stars[id]||[];return[0,1,2].map(i=>a[i]?'⭐':'☆').join('')};
function show(n){G.screen=n;for(const k of['home','build','fly','tour'])$(k).hidden=k!==n;$('labels').hidden=n!=='fly'&&n!=='tour'}
function home(){
 show('home');G.s=null;G.sticky=false;const next=L.MISSIONS.find(m=>!m.free&&!(P.stars[m.id]||[])[0]);
 $('list').innerHTML=L.MISSIONS.map(m=>`<button class="btn mis ${m===next?'next':''}" data-m="${m.id}"><span class="i">${m.icon}</span><span><b>${m.name}</b><small>${m.line}</small></span><span class="s">${m.free?'':starsOf(m.id)}</span></button>`).join('');
 $('list').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{audio();beep(520);build(L.MISSIONS.find(m=>m.id===b.dataset.m))});
 $('hAcad').innerHTML=`<span class="i">🎓</span><span><b>Space Academy</b><small>Learn the real words and pass the tests</small></span><span class="s" style="letter-spacing:0">🏅 ${badges()}/${A.LEVELS.length}</span>`;
 const f=read(FKEY);$('resume').hidden=!f;if(f)$('resume').textContent='▶ Keep flying: '+(L.MISSIONS.find(m=>m.id===f.m)||{name:''}).name;
 {const d=Object.keys((P.sea||{}).done||{}).length;$('seaS').textContent=d?'⭐ '+d+'/10':'';const k=Object.keys((P.air||{}).stars||{}).length;$('skyS').textContent=k?'⭐ '+k+'/12':'';const a=ANIMALS.look(),h=ANIMALS.list.filter(a.hero).length;$('animalS').textContent=h?'⭐ '+h+'/'+ANIMALS.list.length:''}
 $('skyNote').textContent=P.sats.length?`You have ${P.sats.length} satellite${P.sats.length>1?'s':''} in the sky. Look for ${P.sats.length>1?'them':'it'} going around!`:'';
 W.setSats(P.sats);W.setNow(null);W.setPlan(null);W.setGoal(0);G.t=G.t||0;
 Object.assign(W.view,{mode:'home',focus:'earth',yaw:.75,pitch:.3});frameHome();
}
function frameHome(){const n=innerWidth<=640;W.view.shift=n?[0,.31]:[-Math.min(.21,240/innerWidth),0];W.view.dist=n?3300:2500}
$('hWords').onclick=allWords;$('hAcad').onclick=()=>{audio();beep(520);academy()};$('hTour').onclick=()=>{audio();beep(520);tour()};

// ---------- Academy: study cards and terminology tests ----------
const badges=()=>A.LEVELS.filter(l=>(P.acad[l.id]||{}).pass).length,nextLv=()=>A.LEVELS.find(l=>!(P.acad[l.id]||{}).pass);
const practise=()=>Object.keys(P.miss).filter(w=>P.miss[w]&&A.Q[w]);
const up=()=>G.screen==='fly'?'← Flying':G.screen==='build'?'← My rocket':G.screen==='tour'?'← The planets':'← Orbit Lab';
function academy(){
 G.sticky=false;const n=badges(),nx=nextLv(),pr=practise();
 sheet(`<h2>🎓 Space Academy</h2><p>Learn the words, then take the test. Get ${A.PASS} out of ${A.COUNT} right to earn a badge. You can try as many times as you like, and the questions change every time.</p>
 <p class="tell mid"><b>${n} of ${A.LEVELS.length} badges.</b> ${n===A.LEVELS.length?'You know them all, Captain!':`Next up: ${nx.name}.`}</p>
 <div class="lv">${A.LEVELS.map(l=>{const a=P.acad[l.id]||{};return`<button class="btn ${a.pass?'won':l===nx?'next':''}" data-l="${l.id}"><span class="i">${l.icon}</span><span><b>${l.name}</b><small>${l.about}</small></span><span>${a.best===A.COUNT?'🏆':a.pass?'🏅':''} ${a.best!=null?a.best+'/'+A.COUNT:''}</span></button>`}).join('')}</div>
 ${pr.length?`<p><b>Words to practise:</b> ${pr.map(w=>`<button class="w" data-w="${w}">${esc(A.Q[w].n)}</button>`).join(', ')}</p>`:''}
 <label class="sw"><input type="checkbox" id="real" ${P.real?'checked':''}><span>🧑‍🚀 Use real words on the dials <small style="display:block;color:var(--dim);font-size:14px">“High point” becomes “Apogee”, “Forward” becomes “Prograde”, and so on.</small></span></label>
 <button class="btn back" id="x">${up()}</button>`,()=>{if(G.screen==='home')home()});
 $('sheet').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{beep(560,.06);level(A.LEVELS.find(l=>l.id===b.dataset.l))});
 $('real').onchange=e=>{P.real=e.target.checked;save();relabel()};$('x').onclick=shut;
}
function level(l){
 G.sticky=false;const a=P.acad[l.id]||{};
 sheet(`<h2>${l.icon} ${l.name}</h2>${l.id==='planets'?A.pic('family')+'<p style="font-size:15px">1 Mercury, 2 Venus, 3 Earth, 4 Mars, 5 Jupiter, 6 Saturn, 7 Uranus, 8 Neptune. Sizes and distances are squeezed to fit.</p>':''}
 <p>Tap a card to learn it. Green means you got it right in a test.</p><div class="wl">${l.words.map(w=>`<button class="btn ${P.miss[w]?'again':P.know[w]?'know':''}" data-c="${w}">${P.miss[w]?'🔁':P.know[w]?'✅':'📇'} ${esc(A.cap(A.Q[w].n))}</button>`).join('')}</div>
 ${l.fly.length?`<p><b>See it happen:</b> fly ${l.fly.map(f=>{const m=L.MISSIONS.find(x=>x.id===f);return`${m.icon} ${m.name}`}).join(', ')}.</p>`:''}
 ${a.best!=null?`<p>Your best score: <b>${a.best} of ${A.COUNT}</b></p>`:''}
 <div class="more"><button class="btn y" id="go">✏️ Take the test</button>${l.id==='planets'?'<button class="btn" id="vp">🪐 Visit them in 3D</button>':''}<button class="btn back" id="bk">← Space Academy</button></div>`,()=>{if(G.screen==='home')home()});
 $('sheet').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>wordCard(b.dataset.c,()=>level(l)));$('go').onclick=()=>test(l);if($('vp'))$('vp').onclick=()=>{G.onclose=null;shut();tour()};$('bk').onclick=academy;
}
function test(l){
 const qs=A.makeTest(l,practise()),marks=[];G.sticky=true;let i=0;G.test={l,qs,marks};
 const ask=()=>{const q=qs[i];
  sheet(`<div class="track" aria-label="Question ${i+1} of ${qs.length}">${qs.map((_,k)=>`<i class="${k<i?(marks[k]?'yes':'no'):k===i?'now':''}"></i>`).join('')}</div>
  <h2 style="font-size:24px">${l.icon} Question ${i+1} of ${qs.length}</h2>${q.pic?A.pic(q.pic):''}<p style="font-size:19px"><b>${esc(q.q)}</b></p>
  <div class="opts ${q.letters?'let':''}">${q.opts.map((o,k)=>`<button class="btn" data-o="${k}">${esc(o)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>
  <div class="more"><button class="btn y" id="nq" hidden>${i+1<qs.length?'Next question':'See my score'}</button><button class="btn" id="rd" aria-label="Read it to me">🔈</button><button class="btn back" id="qt">← Stop the test</button></div>`);
  const pickd=k=>{if(marks[i]!==undefined)return;const ok=q.opts[k]===q.a;marks[i]=ok;ok?tune([660,880]):beep(200,.25);
   $('sheet').querySelectorAll('[data-o]').forEach((b,j)=>{b.disabled=true;if(q.opts[j]===q.a)b.classList.add('yes');else if(j===k)b.classList.add('no')});
   if(ok){P.know[q.w]=(P.know[q.w]||0)+1;delete P.miss[q.w]}else P.miss[q.w]=1;save();
   $('fb').innerHTML=`<p class="tell ${ok?'good':'bad'}"><b>${ok?'Yes!':'Not quite. The answer is '+esc(q.a.replace(/[.?!]$/,''))+'.'}</b> ${esc(q.why)}</p>`;$('nq').hidden=false;$('nq').focus({preventScroll:true});$('nq').scrollIntoView({block:'nearest'})};
  $('sheet').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>pickd(+b.dataset.o));
  if(q.letters){const v=$('sheet').querySelector('.pic');v.classList.add('tap');v.querySelectorAll('[data-pick]').forEach(g=>g.onclick=()=>{const k=q.opts.indexOf(g.dataset.pick);if(k>=0)pickd(k)})}
  if(document.activeElement)document.activeElement.blur();
  $('rd').onclick=()=>speak(q.q+' '+q.opts.map((o,k)=>(q.letters?'':'Answer '+(k+1)+': ')+o).join('. '));$('qt').onclick=()=>level(l);
  $('nq').onclick=()=>{i++;i<qs.length?ask():score()}};
 const score=()=>{const n=marks.filter(Boolean).length,a=P.acad[l.id]||{},ok=n>=A.PASS,first=ok&&!a.pass,wrong=qs.filter((q,k)=>!marks[k]);
  P.acad[l.id]={best:Math.max(a.best||0,n),pass:!!(a.pass||ok),tries:(a.tries||0)+1};save();G.sticky=false;ok?tune([523,659,784,1047,784,1047]):tune([440,494]);const nx=nextLv();
  sheet(`<h2>${ok?(n===qs.length?'Perfect score!':'You passed!'):'Almost there!'}</h2><div class="stars">${ok?(n===qs.length?'🏆':'🏅'):'📚'}</div><p style="font-size:20px"><b>${n} of ${qs.length} right.</b> ${first?`You earned the ${l.name} badge!`:ok?'Your badge is safe.':`You need ${A.PASS} for the badge. Look at these cards, then try again.`}</p>
  ${wrong.length?`<p><b>Practise these:</b></p><div class="wl">${[...new Set(wrong.map(q=>q.w))].map(w=>`<button class="btn again" data-c="${w}">🔁 ${esc(A.cap(A.Q[w].n))}</button>`).join('')}</div>`:''}
  ${first&&l.id==='orbit'&&!P.real?'<p class="tell mid">You know the real words now! Turn on “Use real words on the dials” in the Academy to fly like an engineer.</p>':''}
  <div class="more">${ok&&nx?`<button class="btn y" id="nl">Next: ${nx.icon} ${nx.name}</button>`:''}<button class="btn ${ok?'':'y'}" id="ag">${ok?'Try for a new score':'Try again'}</button><button class="btn back" id="bk">← Space Academy</button></div>`,()=>{if(G.screen==='home')home()});
  $('sheet').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>wordCard(b.dataset.c,()=>level(l)));if($('nl'))$('nl').onclick=()=>level(nx);$('ag').onclick=()=>test(l);$('bk').onclick=academy};
 ask();
}
$('resume').onclick=async()=>{const f=read(FKEY);if(!f)return;audio();if((far(f.s.body)||(L.MISSIONS.find(m=>m.id===f.m)||{}).to)&&!await planets())return;G.m=L.MISSIONS.find(m=>m.id===f.m);G.guess=f.guess;G.marks=f.marks||[];G.head=f.head;begin(f.s,f.step)};

// ---------- Planet tour ----------
let TR={};
async function planets(){if(W.ready)return true;$('modal').hidden||shut();toast('Painting the planets…');try{await new Promise(r=>setTimeout(r,60));await W.planets();W.ready=true;$('toast').classList.remove('show');return true}catch(e){toast('The planets did not load. Try again.');console.error(e);return false}}
// a card on the Explore page opens one thing: #mission=mars, #planet=saturn or #academy
function link(){const h=/^#(mission|planet|academy)=?(\w*)$/.exec(location.hash);if(!h)return;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(h[1]==='academy')academy();else if(h[1]==='planet'){if(h[2]==='sun'||W.ORDER.includes(h[2]))tour(h[2])}else{const m=L.MISSIONS.find(m=>m.id===h[2]);if(m)build(m)}}
async function tour(id='sun'){if(!await planets())return;show('tour');G.s=null;TR={id:'',mystery:null,compare:false};W.tourReset();visit(id)}
function visit(id){
 const first=!TR.id;TR.id=id;const v=W.view,r=W.tourR(id);Object.assign(v,{mode:'tour',focus:id,only:!!TR.mystery,compare:TR.compare});
 const nar=innerWidth<=640,yaw=W.tourYaw(id,G.t||0);if(first||id==='sun')v.yaw=yaw;else v.yaw+=Math.atan2(Math.sin(yaw-v.yaw),Math.cos(yaw-v.yaw));
 v.pitch=id==='sun'&&!TR.compare?.72:id==='saturn'?.34:.2;v.dist=(id==='sun'&&!TR.compare?92000:r*(id==='saturn'?6.4:id==='uranus'?5.4:4.1)*(TR.compare?1.25:1))*(nar?1.55:1);v.shift=nar?[0,.17]:[-Math.min(.17,150/innerWidth),0];card()}
function card(){
 const m=TR.mystery,p=A.TOUR.find(x=>x.id===TR.id),c=$('tCard');
 $('tRow').hidden=!!m;$('tRow').innerHTML=A.TOUR.map(x=>`<button class="btn ${x.id===TR.id?'y':''}" data-p="${x.id}" aria-pressed="${x.id===TR.id}"><i style="background:${W.TINT[x.id]}"></i>${x.id==='sun'?'Sun':x.n}</button>`).join('');
 $('tRow').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{beep(560,.06);visit(b.dataset.p)});const on=$('tRow').querySelector('.y');if(on&&!m)on.scrollIntoView({inline:'center',block:'nearest'});
 if(m){c.innerHTML=`<h2>Mystery planet</h2><p>${m.done?esc(L.WORDS[m.id][1]):'Which planet is this? Drag to look around it.'}</p><div class="opts">${m.opts.map(o=>`<button class="btn ${m.done?(o===m.id?'yes':o===m.pick?'no':''):''}" data-o="${o}" ${m.done?'disabled':''}>${A.cap(A.Q[o].n)}</button>`).join('')}</div>
  ${m.done?`<p class="tell ${m.pick===m.id?'good':'bad'}"><b>${m.pick===m.id?'Yes!':'Not quite. It’s '+A.cap(A.Q[m.id].n)+'.'}</b> ${m.streak>1?m.streak+' in a row!':''}</p>`:''}<div class="more">${m.done?'<button class="btn y" id="mN">Next planet</button>':''}<button class="btn" id="mQ">Back to the tour</button></div>`;
  c.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{m.pick=b.dataset.o;m.done=true;const ok=m.pick===m.id;ok?tune([660,880]):beep(200,.25);m.streak=ok?m.streak+1:0;if(ok){P.know[m.id]=(P.know[m.id]||0)+1;delete P.miss[m.id]}else P.miss[m.id]=1;save();card()});
  if($('mN'))$('mN').onclick=()=>mystery(m.streak,m.id);$('mQ').onclick=()=>{TR.mystery=null;visit(TR.id)};return}
 const sun=p.id==='sun';
 c.innerHTML=`<div><span class="tag">${p.tag}</span></div><h2>${p.n}</h2><p>${esc(p.fact)}</p><div class="kv"><span>Kind</span><b>${p.kind}</b><span>Size</span><b>${p.size}</b><span>One day</span><b>${p.day}</b>${p.year?`<button class="w" data-w="period">One year</button><b>${p.year}</b>`:''}<button class="w" data-w="gravity">50 pounds here weighs</button><b>${num(p.w)} pounds</b>${p.trip?`<button class="w" data-w="hohmann">Thriftiest trip there</button><b>${p.trip}</b>`:''}</div>
 <div class="quick">${sun?'<button class="btn y" id="tM">❓ Mystery planet</button>':''}${p.id!=='earth'?`<button class="btn ${TR.compare?'on':''}" id="tC" aria-pressed="${TR.compare}">🌍 Put Earth beside it</button>`:''}${L.MISSIONS.some(m=>m.to===p.id)?'<button class="btn y" id="tF">🚀 Fly there</button>':''}${p.id==='earth'?'<button class="btn y" id="tF">🚀 Launch from here</button>':''}<button class="btn" id="tR" aria-label="Read it to me">🔈</button>${sun?'<button class="btn" id="tT">🏅 Planet test</button>':''}</div>
 <p style="font-size:14px;color:var(--dim)">${TR.compare?'These two are at their true sizes next to each other.':sun?'Tap a planet to visit it. Sizes and distances are squeezed so they all fit.':'Drag to turn. Scroll or pinch to zoom.'}</p>`;
 if($('tM'))$('tM').onclick=()=>mystery(0);if($('tC'))$('tC').onclick=()=>{TR.compare=!TR.compare;beep(620,.05);visit(p.id)};if($('tF'))$('tF').onclick=()=>build(L.MISSIONS.find(m=>m.to===p.id)||L.MISSIONS[1]);if($('tT'))$('tT').onclick=()=>level(A.LEVELS.find(l=>l.id==='planets'));
 $('tR').onclick=()=>speak(`${p.n}. ${p.tag}. ${p.fact}`);
}
function mystery(streak,not){const ids=W.ORDER.filter(x=>x!=='earth'&&x!==not),miss=ids.filter(x=>P.miss[x]),pool=miss.length&&Math.random()<.5?miss:ids,id=pool[Math.floor(Math.random()*pool.length)],o=W.ORDER.filter(x=>x!==id).sort(()=>Math.random()-.5).slice(0,3);TR.compare=false;TR.mystery={id,opts:[id,...o].sort(()=>Math.random()-.5),streak:streak||0};W.tourReset();TR.id='';visit(id)}
$('tBack').onclick=home;
function tourLabels(){const out=[],v=W.view;if(TR.mystery)return out;if(v.focus==='sun'&&!v.compare)for(const b of W.ORDER)out.push([W.tourPos(b,G.t),A.cap(A.Q[b].n),W.TINT[b],'pt',false]);else{if(v.compare)return out;for(const[p,n,z]of W.moonTags||[])out.push([[p[0],p[1]+z*1.3,p[2]],n,'#d9d2ff','pt',true]);if(v.focus==='earth'&&W.moonAt)out.push([[W.moonAt[0],W.moonAt[1]+215,W.moonAt[2]],'The Moon','#d9d2ff','pt',true])}return out}

// ---------- Build ----------
const far=b=>b!=='earth'&&b!=='moon',world=b=>far(b)&&b!=='sun'; // the Sun and planets, just the planets
const E1=['puffin','bison','mammoth'],E2=['firefly','hawk','rhino'],COL=['#6fb1ff','#ffd93d','#ff9f5a','#b79bff','#7dffb0'];
const fuelOf=d=>d.f1+d.f2+(d.b||0)*S.BOOST.fuel;
function build(m){
 G.m=m;G.guess=null;show('build');G.design={...m.design,...(P.design[m.id]||{}),pay:m.free&&P.design.free&&P.design.free.pay||m.design.pay};G.plan={curve:.55,...m.plan};G.head=false;
 G.s=S.launchState(G.design,G.plan);S.hold(G.s);W.resetShip();W.setGoal(0);
 const n=innerWidth<=640;Object.assign(W.view,{mode:'fly',yaw:.45,pitch:n?.1:.1,dist:.085,shift:n?[0,.27]:[-Math.min(.2,205/innerWidth),0]});
 drawBuild();$('bIn').scrollTop=0;
}
function slider(id,label,min,max,step,val,fmt,w){const p=(val-min)/(max-min)*100;return`<label class="row"><span>${w?`<button class="w" data-w="${w}">${label}</button>`:label}</span><output>${fmt(val)}</output><input type="range" id="${id}" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${val}" style="--p:${p}%"></label>`}
function drawBuild(){
 const m=G.m,d=G.design,p=G.plan,eng=(k,list)=>`<div class="eng">${list.map(e=>`<button class="btn ${d[k]===e?'sel':''}" data-e="${k}:${e}" aria-pressed="${d[k]===e}">${S.ENG[e].name}<small>${S.ENG[e].note}</small></button>`).join('')}</div>`;
 $('bIn').innerHTML=`<div><h2>${m.icon} ${m.name}</h2><p>${m.goal}</p></div>
 ${m.ask?`<div class="ask" id="ask"><b>Guess first! ${esc(m.ask)}</b>${m.opts.map((o,i)=>`<button class="btn ${G.guess===i?'y':''}" data-g="${i}" aria-pressed="${G.guess===i}">${esc(o)}</button>`).join('')}</div>`:''}
 <h3>Build your rocket</h3>
 <div id="sum"></div>
 ${m.free?`<div class="part"><b>What will it carry? (<button class="w" data-w="payload">payload</button>)</b><div class="eng">${Object.entries(S.PAY).map(([k,x])=>`<button class="btn ${d.pay===k?'sel':''}" data-pay="${k}">${x.name}</button>`).join('')}</div></div>`:''}
 <div class="part"><b>Stage 1: the big push</b>${eng('e1',E1)}${slider('f1','Fuel',4,45,1,d.f1,v=>v+' tonnes','fuel')}
  <div class="row"><button class="w" data-w="booster" style="text-align:left">Boosters</button><div class="quick">${[0,2,4].map(b=>`<button class="btn ${(d.b||0)===b?'y':''}" data-b="${b}">${b||'None'}</button>`).join('')}</div></div></div>
 <div class="part"><b>Stage 2: the space engine</b>${eng('e2',E2)}${slider('f2','Fuel',1,16,.5,d.f2,v=>v+' tonnes','fuel')}</div>
 <div class="part"><b>Launch angles</b>${slider('head','Compass (launch direction)',0,360,1,p.head,compass,'inclination')}${slider('start','Start tilting at',200,5000,100,p.start,v=>num(v)+' m','gravityturn')}${slider('end','Lie flat by',20000,m.id==='hop'?150000:80000,1000,p.end,v=>v/1e3+' km','gravityturn')}${slider('ap','High point to aim for',65000,200000,1000,p.ap,v=>v/1e3+' km','apoapsis')}
 <label class="sw"><input type="checkbox" id="hlp" ${P.helper?'checked':''}><span>🤖 Launch helper tilts the rocket for me. <small style="display:block;color:var(--dim);font-size:14px">Turn it off to steer the launch by hand.</small></span></label>
 ${m.start?`<label class="sw"><input type="checkbox" id="hs" ${G.head?'checked':''}><span>⏭️ Skip the launch and start in orbit</span></label>`:''}</div>
 ${m.free?'':`<p style="font-size:15px">⭐ Finish the mission &nbsp; ⭐ Guess right &nbsp; ⭐ Use ${m.thrift} tonnes of fuel or less</p>`}`;
 sum();const b=$('bIn');
 b.querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>{G.guess=+x.dataset.g;beep(600);b.querySelectorAll('[data-g]').forEach(y=>{y.classList.toggle('y',y===x);y.setAttribute('aria-pressed',y===x)})});
 b.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>{const[k,e]=x.dataset.e.split(':');d[k]=e;redo()});
 b.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{d.b=+x.dataset.b;redo()});b.querySelectorAll('[data-pay]').forEach(x=>x.onclick=()=>{d.pay=x.dataset.pay;redo()});
 const F={f1:v=>v+' tonnes',f2:v=>v+' tonnes',head:compass,start:v=>num(v)+' m',end:v=>v/1e3+' km',ap:v=>v/1e3+' km'};
 for(const k in F)$(k).oninput=e=>{const v=+e.target.value;(k[0]==='f'?d:p)[k]=v;e.target.previousElementSibling.textContent=F[k](v);e.target.style.setProperty('--p',(v-e.target.min)/(e.target.max-e.target.min)*100+'%');remake()};
 $('hlp').onchange=e=>{P.helper=e.target.checked;save()};if($('hs'))$('hs').onchange=e=>{G.head=e.target.checked};
}
const redo=()=>{const y=$('bIn').scrollTop;beep(500,.05);drawBuild();$('bIn').scrollTop=y;remake()};
const compass=v=>v+'° '+['North','Northeast','East','Southeast','South','Southwest','West','Northwest'][Math.round(v/45)%8];
function remake(){G.s=S.launchState(G.design,G.plan);S.hold(G.s);sum()}
function sum(){
 const d=G.design,m=G.m,st=S.launchState(d,G.plan),B=S.budget(st),have=B.reduce((a,x)=>a+x.dv,0)*.985,need=m.need.reduce((a,x)=>a+x[1],0),mx=Math.max(have,need)*1.04,push=S.liftoffPush(d),f=fuelOf(d);
 const ok=have>=need;$('sum').innerHTML=`<div style="display:grid;gap:8px">
 <div><div class="mark"><button class="w" data-w="deltav">Your speed budget</button>: ${num(have)} m/s. You need ${num(need)}.</div>
 <div class="meter"><i style="width:${have/mx*100}%;background:${ok?'#59d98c':'#ff7b72'}"></i></div>
 <div class="meter" style="border-top:0">${m.need.map((x,i)=>`<i style="width:${x[1]/mx*100}%;background:${COL[i]}"></i>`).join('')}</div>
 <div class="keys">${m.need.map((x,i)=>`<span><i style="background:${COL[i]}"></i>${x[0]} ${num(x[1])}</span>`).join('')}</div></div>
 <div class="tell ${push<1.05?'bad':push<1.2||push>3?'mid':'good'}"><button class="w" data-w="twr">Push power</button>: <b>${push.toFixed(2)}</b>. ${push<1.05?'Too heavy! It can’t lift off. Use a stronger engine, add boosters, or carry less fuel.':push<1.2?'It will lift off, but slowly, and waste fuel.':push>3?'Wow, that’s a lot of push! You could carry more fuel.':'Just right.'}</div>
 <div class="tell ${ok?'good':'bad'}">${ok?`Enough speed budget, with about ${num(have-need)} m/s to spare.`:`About ${num(need-have)} m/s short. Add fuel to Stage 2 first. It helps the most!`} Fuel on board: ${f.toFixed(1)} tonnes.</div></div>`;
}
$('bBack').onclick=home;
$('launchBtn').onclick=async()=>{
 audio();if(G.m.to&&!await planets())return;const go=()=>{const m=G.m;P.design[m.id]={...G.design};save();
  if(S.liftoffPush(G.design)<1.02&&!G.head){toast('Too heavy to lift off!');beep(160,.3,'sawtooth');return}
  const s=G.head?S.orbitState(G.design,G.plan):S.launchState(G.design,G.plan);s.helper=P.helper;s.fuel0=fuelOf(G.design);if(!G.head)S.hold(s);G.marks=[];begin(s,0)};
 if(G.m.ask&&G.guess===null){toast('Make your guess first!');$('ask').scrollIntoView({block:'center'});beep(300,.15);return}go();
};

// ---------- Flight ----------
function begin(s,step){
 G.s=s;G.step=step;G.drag=null;G.path='';G.done=false;W.resetShip();show('fly');G.said='';G.bad='';G.sure=0;G.low=G.sunT=0;G.lit='';shoot(false);fresh();G.done1='';G.hold=false;
 if(s.status==='fly')while(G.m.steps[G.step]&&G.step<G.m.steps.length-1&&G.m.steps[G.step].ok(s)){G.step++}
 W.setSats(P.sats);W.setGoal(G.m.target||0,G.m.inc||0);G.rel=0;W.view.shift=null;
 if(s.status==='pad'){flyCam();W.view.yaw=.35;W.view.pitch=.1}else mapCam();
 G.tab=G.tab||'plan';drawSide(true);G.snap=U.snap(s);mark();coach();hud();trips()
}
function flyCam(){Object.assign(W.view,{fov:40,mode:'fly',yaw:.35,pitch:.18});G.zoom=1;$('mapBtn').innerHTML='🗺️ Map'}
function mapCam(f){W.view.mode='map';W.view.fov=40;$('mapBtn').innerHTML='🚀 Rocket';look(f||(G.s.body==='sun'?'solar':G.s.body))}
function look(f){
 const v=W.view,s=G.s,k=1/Math.tan(.349)/Math.min(1,W.w/W.h*1.15)*(W.w<=640?1.25:1.7);G.look=f;
 if(f==='ship'&&v.mode!=='map'){flyCam();return}
 v.mode='map';$('mapBtn').innerHTML='🚀 Rocket';if(f==='all'&&(far(s.body)||G.m.to&&S.path(s).some(g=>g.body==='sun')))f='solar';v.focus=f==='all'?'earth':f==='solar'?'sun':f;if(!W.ready&&far(v.focus)&&f!=='ship')planets();
 const segs=[...S.path(s),...(s.node?S.nodePath(s):[])];
 if(f==='all'){v.dist=41000*k;v.pitch=.95}
 else if(f==='solar'){const out=Math.max(1.52,...segs.filter(g=>world(g.body)).map(g=>S.BODY[g.body].D/S.AU),G.m.to?S.BODY[s.trip?s.trip.b:G.m.to].D/S.AU:0,Math.min(12,S.V.len(S.V.add(s.r,s.body==='sun'?[0,0,0]:S.fromSun(s.body,s.t)))/S.AU));v.dist=1.66e7*out*k;v.pitch=1.05}
 else if(f==='moon'||world(f)&&f!=='ship'&&f!=='solar'&&f!=='all'){let r=S.BODY[f].R/1e3*(f==='moon'?2.6:2.05);for(const g of segs)if(g.body===f&&g.o.e<1)r=Math.max(r,g.o.ra/1e3);v.dist=Math.min(r,S.BODY[f].giant?1.3e6:11000)*k*1.05;if(world(f)&&G.lit!==f){G.lit=f;const q=S.fromSun(f,s.t);v.yaw=Math.atan2(q[2],-q[0])+.75}v.pitch=.5}
 else if(f==='earth'){let r=790;for(const g of segs)if(g.body==='earth')r=Math.max(r,g.o.e<1?g.o.ra/1e3:9000);if(G.m.target&&G.step>2)r=Math.max(r,637+G.m.target/1e3);v.dist=Math.min(r,41000)*k;v.pitch=.62;const o=G.s.r;v.yaw=Math.atan2(-o[2],o[0])+.5}
 else{v.dist=Math.max(60,v.dist*.2);v.pitch=.5}
}
$('mapBtn').onclick=()=>{beep(700,.05);G.cam=3;W.view.mode==='fly'?mapCam():flyCam()};
$('views').onclick=e=>{const b=e.target.closest('[data-f]');if(b){beep(700,.05);G.cam=3;if(b.dataset.f==='ship')look('ship');else look(b.dataset.f)}};
function mark(){G.marks=G.marks.filter(x=>x.step<G.step);if(G.s.status!=='crash')G.marks.push({step:G.step,s:S.copy(G.s)})}
function rewind(n){const k=G.marks[Math.max(0,G.marks.length-1-n)];if(!k)return;G.marks=G.marks.filter(x=>x.step<k.step);begin(S.copy(k.s),k.step);toast('Back in time!')}
function keep(){if(G.screen!=='fly'||!G.s||G.done||G.s.status==='crash')return;store.set(FKEY,JSON.stringify({m:G.m.id,s:S.copy(G.s),step:G.step,guess:G.guess,marks:G.marks.slice(-3)}))}
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&!TEST){const v=read(KEY);if(v){Object.assign(P,v);if(G.screen==='home')home()}}}); // a backup was loaded in another tab
addEventListener('pagehide',keep);document.addEventListener('visibilitychange',()=>{if(document.hidden){keep();roar(null,false)}});

// The guide: each step says what is about to happen, starts by itself after time to read it,
// says what is happening while the helper flies, and then says what changed.
const fresh=()=>{G.run=null;G.wait=null;G.stuck='';G.tries=0;G.myWarp=false;G.beat=null;G.cam=0;G.said=''};
const flying=s=>!!s.auto||s.warpTo!=null&&!!G.run, // time can still be settling just after a step ends
 climbing=s=>s.status==='fly'&&s.body==='earth'&&!s.auto&&['up','turn','coast'].includes((G.m.steps[G.step]||{}).id)&&S.info(s).ap<s.plan.ap-400&&!!s.stages.length;
const first0=st=>!!(st&&st.first&&G.s.status==='pad'&&st.first.need(G.s)); // something to set before launch
function coach(){
 const m=G.m,s=G.s,st=m.steps[G.step];if(!st)return;const on=!!st.act&&flying(s)&&s.status!=='pad',lost=climbing(s),wait=st.act&&G.wait!=null&&!on&&!G.stuck,k=[G.step,s.helper,on,lost,G.stuck,wait,s.status==='pad'&&s.ign,first0(st)].join('|');if(G.said===k)return;const first=!G.said||G.said.split('|')[0]!==String(G.step);G.said=k;
 $('cT').textContent=m.icon+' '+m.name;$('cN').firstElementChild.textContent=m.free?U.title(m,G.step):`Step ${G.step+1} of ${m.steps.length}: ${U.title(m,G.step)}`;$('dots').innerHTML=m.steps.map((x,i)=>`<i class="${i<G.step?'d':i===G.step?'n':''}"></i>`).join('');
 $('cD').hidden=!G.done1||on||!!G.stuck;$('cD').textContent=G.done1?'✅ '+G.done1:'';
 $('cS').hidden=on||!!G.stuck;$('cS').innerHTML=rich(st.say);const h=st.hand&&(!s.helper||st.id==='land')&&!on;$('cH').hidden=!h;$('cH').textContent=h?st.hand:'';if(first)$('cB').hidden=true;
 const b=[];
 if(G.stuck)b.push(`<button class="btn main" id="fixit">${{late:'⏪ Go back in time and try again',fuel:'🔧 Change my rocket',lost:'⏪ Try this step again'}[G.stuck]}</button>`);
 else if(lost)b.push('<button class="btn main" id="give">✨ Let the helper fly</button>');
 else if(first0(st))b.push(`<button class="btn main go" id="pre">${st.first.label}</button>`);
 else if(st.act&&!on&&!(s.status==='pad'&&s.ign))b.push(`<button class="btn main ${wait?'':'go'}" id="act"><i></i><span>${st.act[0]}<small></small></span></button>`);
 if(wait)b.push('<button class="btn" id="hush">✋ Not yet</button>');
 if(G.step===0&&!m.free)b.push('<button class="btn" id="plan">🗒️ Flight plan</button>');
 if(G.step>0&&G.stuck!=='lost')b.push('<button class="btn" id="rw" aria-label="Try the last step again">⏪ <span class="lg">Go back a step</span><span class="sm">Back</span></button>');
 $('cA').innerHTML=b.join('');
 if($('act'))$('act').onclick=press;if($('pre'))$('pre').onclick=()=>{st.first.fix(s);beep(740,.08);hud();coach()};if($('hush'))$('hush').onclick=()=>{G.wait=null;G.hold=true;beep(420,.06);coach()};if($('rw'))$('rw').onclick=()=>rewind(1);if($('give'))$('give').onclick=give;if($('plan'))$('plan').onclick=flightPlan;
 if($('fixit'))$('fixit').onclick=()=>G.stuck==='fuel'?build(G.m):G.stuck==='late'?backInTime():rewind(0);
 if(first){$('coach').scrollTop=0;if(P.read&&!TEST)speak((G.done1?G.done1+' ':'')+st.say)}
 live(true);
}
function press(){ // start this step
 const s=G.s,k=G.step,st=G.m.steps[k];if(!st||!st.act||s.status==='crash')return;audio();beep(740,.08);G.wait=null;G.stuck='';G.myWarp=false;warn('');G.cam=0;G.snap=U.snap(s);if(s.status!=='pad')s.helper=true;
 const r=st.act[1](s);G.path='';G.run={k,t:s.t,at:0};
 if(r==='no'){const ok=goodMark(st);stuck(ok?'late':'lost',ok?'We’re past the best time for this burn, so we can’t get there from here. Let’s go back in time and catch it!':'The helper can’t find a good burn from here.')}
 else{if(st.map&&s.auto==='node'){mapFor(st);const n=S.nodeInfo(s),have=S.budget(s).reduce((a,x)=>a+x.dv,0);if(n&&n.dv>have+2)warn(`This burn needs ${num(n.dv)} m/s, but we only have ${num(have)} m/s left. We’ll try!`)}}
 drain();coach();
}
function stuck(why,t){G.stuck=why;G.wait=null;G.hold=true;warn(t);beep(300,.2);coach()}
// a step can only be planned from some moments: find the last one that works
const goodMark=st=>[...G.marks].reverse().find(k=>{if(k.step===G.step){try{return st.act[1](S.copy(k.s))!=='no'}catch(e){return false}}return k.step<G.step&&k.s.t<G.s.t-3600});
function backInTime(){const k=goodMark(G.m.steps[G.step]);if(!k){rewind(0);return}G.marks=G.marks.filter(x=>x.step<k.step);begin(S.copy(k.s),k.step);toast('Back in time!')}
function give(){const s=G.s;s.helper=true;s.auto='ascent';s.sas='manual';s.autoStage=true;s.warp=1;G.myWarp=false;beep(740,.08);toast('The helper is flying!');coach()}
// Little hands bump buttons. The first touch only asks, and a second touch (or holding on) takes over.
function mine(){const s=G.s;if(!s||!s.auto||!s.helper||s.status!=='fly')return true;const n=performance.now(),d=n-(G.asked||-1e9);if(d>350&&d<3500)return true;if(d>=3500){G.asked=n;toast('The helper is flying. Tap again to take over');beep(420,.08)}return false}
function flightPlan(){const m=G.m;sheet(`<h2>🗒️ Flight plan</h2><p>${m.icon} <b>${m.name}:</b> ${m.goal}</p><ol class="fp">${m.steps.map((x,i)=>`<li class="${i<G.step?'d':i===G.step?'n':''}"><span>${i<G.step?'✅':i===G.step?'👉':i+1}</span>${U.title(m,i)}</li>`).join('')}</ol>
 <label class="sw"><input type="checkbox" id="oG" ${P.guide?'checked':''}><span>⏱️ Start each step for me <small style="display:block;color:var(--dim);font-size:14px">After time to read it. Turn it off to press every button yourself.</small></span></label>
 <label class="sw"><input type="checkbox" id="oR" ${P.read?'checked':''}><span>🔈 Read every step out loud</span></label><div class="more"><button class="btn y" id="x">OK</button></div>`);
 $('oG').onchange=e=>{P.guide=e.target.checked;G.hold=!P.guide;G.wait=null;save();coach()};$('oR').onchange=e=>{P.read=e.target.checked;save();if(!P.read)try{speechSynthesis.cancel()}catch(x){}};$('x').onclick=shut}
$('cN').onclick=flightPlan;
function live(now){ // the box that says what is happening
 const s=G.s,m=G.m,x=U.live(s,m,G.step,G.run),box=$('cL');box.hidden=!x;if(!x){G.beat=null;return}
 const t=performance.now();if(!G.beat||G.beat.k!==x.k&&(now||t-G.beat.at>2600)){G.beat={k:x.k,at:t,from:s.t};$('lI').textContent=x.i;$('lT').innerHTML=rich(x.t)}
 $('lN').textContent=x.n||'';const f=x.f===undefined?(x.to>G.beat.from?(s.t-G.beat.from)/(x.to-G.beat.from):null):x.f;box.lastElementChild.hidden=f==null;if(f!=null)box.lastElementChild.firstElementChild.style.width=Math.max(0,Math.min(100,f*100))+'%'
}
function guide(dt){ // called every frame
 const s=G.s,st=G.m.steps[G.step];if(!st||s.status==='crash')return;const on=flying(s);
 // time runs faster through the slow parts, unless you set it yourself
 if(s.helper&&!G.myWarp&&s.status==='fly'){const h=S.airAlt(s);if(s.auto==='ascent')s.warp=h<1500?1:h<5000?2:4;else if(!s.auto&&s.warpTo==null&&!st.act&&!G.m.free&&!climbing(s))s.warp=s.chute>.9?(h<150?2:10):S.physical(s)?4:10}
 // show the rocket when the engine lights, then go back to the map
 if(st.act&&s.auto==='node'&&G.run&&G.cam<3&&s.node){const n=S.nodeInfo(s);
  if(G.cam===0&&!s.burn&&n&&n.start-s.t<5){G.cam=1;flyCam();W.view.yaw=.9;W.view.pitch=.2}
  else if(G.cam===1&&s.burn){G.camT=(G.camT||0)+dt;if(G.camT>4.5||s.burn.left<s.burn.all*.12&&G.camT>2){G.cam=3;G.camT=0;mapFor(st)}}}
 if(!on&&G.run&&G.run.k===G.step&&!st.big&&!st.ok(s)&&!G.stuck){G.run.at+=dt;if(G.run.at>.7){G.run=null;G.tries++;if(G.empty)stuck('fuel','Out of fuel! Add more fuel, or go back a step.');else if(G.tries>2)stuck('lost','That didn’t work from here. Let’s try this step again.');coach()}}
 // the countdown to the next step
 if(st.act&&!on&&!st.big&&st.id!=='go'&&s.helper&&P.guide&&!G.hold&&!G.stuck&&!G.run&&!G.shot){
  if(G.wait==null){G.wait=G.waitAll=U.reading(st.say+' '+G.done1);coach()}
  let talk=false;try{talk=speechSynthesis.speaking}catch(e){}if(!talk||(G.talk=(G.talk||0)+dt)>45)G.wait-=dt;
  if(G.wait<=0){G.talk=0;press();return}
  const b=$('act');if(b&&b.lastElementChild){b.firstElementChild.style.width=(1-G.wait/G.waitAll)*100+'%';const t=`Starts in ${Math.ceil(G.wait)}`;const e=b.lastElementChild.lastElementChild;if(e.textContent!==t)e.textContent=t}}
}
const mapFor=st=>{if(st.view)look(st.view);else if(W.view.mode!=='map')mapCam();else look(G.look||'earth')};
function warn(t){$('cB').hidden=!t;$('cB').textContent=t||''}
$('cT').parentNode.onclick=e=>{if(innerWidth<=640&&!e.target.closest('button'))$('coach').classList.toggle('mini')}; // phones: tap the title to fold the card
$('readBtn').onclick=()=>{const st=G.m.steps[G.step];if(st)speak(st.say)};
function advance(){
 const s=G.s,m=G.m;let st=m.steps[G.step],moved=false;
 if(st&&st.bad){const b=st.bad(s);if(b!==G.bad){G.bad=b;if(b)warn(b+' You can go back a step.')}}
 if(st&&s.pay===null&&!st.id.startsWith('release')&&!m.free&&s.sats.length&&G.bad!=='early'){G.bad='early';warn('Oops, the satellite is out already! Go back a step to try again.')}
 while(st&&st.ok(s)&&s.status!=='crash'){moved=true;G.done1=U.result(G.snap,s,m,G.step);G.step++;st=m.steps[G.step]}
 if(!moved)return;fresh();G.hold=!P.guide;G.empty=false;G.snap=U.snap(s);tune([523,659,784]);
 if(!st){if(m.steps[m.steps.length-1].id.endsWith('photo'))picture();win();return}
 mark();coach();const snap=m.steps[G.step-1].id.endsWith('photo');if(snap)picture(()=>{if(st.view)look(st.view)});s.warp=Math.min(s.warp,s.status==='fly'&&S.physical(s)?s.warp:1);if(!snap)toast(['Nice!','You did it!','Great flying!','Yes!'][G.step%4]);
 if(snap)return;if(st.view)setTimeout(()=>{if(G.s===s&&G.screen==='fly'&&m.steps[G.step]===st)look(st.view)},60);else if(st.map&&W.view.mode!=='map')mapCam();else if(st.id==='land'||st.id==='sep')flyCam();
}
function picture(then){ // fill the screen with the planet for a moment
 const s=G.s,b=s.body;if(S.BODY[b].giant&&b!=='jupiter'){look(b);W.view.yaw=W.sunny(b,s.t)+.55;W.view.pitch=.2;W.view.dist={saturn:8.2,uranus:8,neptune:5.6}[b]*S.BODY[b].R/1e3*(W.w<=640?1.6:1);G.path=''}
 else{flyCam();W.view.pitch=.95;if(b==='jupiter'){const hi=S.airAlt(s)>1.2e7;if(hi){look(b);W.view.yaw=W.sunny(b,s.t)+.55;W.view.pitch=-.1;W.view.dist=4.4*S.BODY[b].R/1e3*(W.w<=640?1.6:1);G.path=''}else{W.view.fov=62;G.zoom=.6;W.view.yaw=2.85}}}
 shoot(true);toast(`📸 Click! ${S.BODY[b].name}!`);if(then)setTimeout(()=>{shoot(false);if(G.s===s&&G.screen==='fly')then()},TEST?0:4200)}
const shoot=on=>{G.shot=on;$('fly').classList.toggle('shoot',on);$('labels').classList.toggle('shoot',on)}; // hide the controls while a picture is taken
function win(){
 G.done=true;store.set(FKEY,null);const m=G.m,s=G.s,a=P.stars[m.id]||[0,0,0],right=G.guess===m.ans,thrift=!s.headStart&&s.fuel0<=m.thrift;
 const now=[1,right?1:0,thrift?1:0];P.stars[m.id]=a.map((x,i)=>x||now[i]);keepSats();save();s.warp=1;s.warpTo=null;W.setSats(P.sats);
 const nx=L.MISSIONS[L.MISSIONS.indexOf(m)+1],lv=A.LEVELS.find(l=>l.fly.includes(m.id)&&!(P.acad[l.id]||{}).pass);tune([523,659,784,1047,784,1047]);
 setTimeout(()=>{shoot(false);if(G.s!==s)return;sheet(`<h2>Mission complete!</h2><div class="stars" aria-label="${now.filter(Boolean).length} of 3 stars">${now.map(x=>x?'⭐':'☆').join('')}</div>
 <p><b>Your guess: ${esc(m.opts[G.guess]||'none')}.</b> ${right?'You were right!':`The answer was: ${esc(m.opts[m.ans])}.`}</p><p>${esc(m.why)}</p>
 <p>${s.headStart?'Start from the launch pad to try for the fuel star.':`You used ${s.fuel0.toFixed(1)} tonnes of fuel. ${thrift?'That’s a thrifty rocket!':`Can you do it with ${m.thrift} or less?`}`}</p>
 <div class="more"><button class="btn y" id="nx">Next: ${nx.icon} ${nx.name}</button>${lv?`<button class="btn" id="tq">${lv.icon} Test: ${lv.name}</button>`:''}<button class="btn" id="ag">🔧 Change my rocket</button><button class="btn" id="st">Stay here</button><button class="btn" id="rd">🔈 Read it to me</button></div>`);
 $('nx').onclick=()=>{shut();build(nx)};$('ag').onclick=()=>{shut();build(m)};$('st').onclick=shut;if($('tq'))$('tq').onclick=()=>level(lv);$('rd').onclick=()=>speak(m.why)},TEST?0:m.steps[m.steps.length-1].id.endsWith('photo')?4800:2600);
}
function trips(){const s=G.s,b=$('vP'),t=s&&(world(s.body)?s.body:s.body==='sun'&&s.trip?s.trip.b:G.m.to);b.hidden=!t;if(t){b.dataset.f=t;b.innerHTML={mars:'🔴',venus:'🟡',mercury:'⚫',jupiter:'🟠',saturn:'🪐',uranus:'🧊',neptune:'🔵'}[t]+` <span>${S.BODY[t].name}</span>`}}
function keepSats(){const s=G.s;for(let i=G.rel||0;i<s.sats.length;i++){const x=s.sats[i],o=S.orbit(x.r,x.v,S.BODY[x.body].mu,x.t);if(o.rp>S.BODY[x.body].R+(x.body==='earth'?6e4:2e3)&&o.e<1)P.sats.push({kind:x.kind,body:x.body,r:x.r,v:x.v,t:x.t})}G.rel=s.sats.length;P.sats=P.sats.slice(-14)}
function crashed(){
 const w=L.WHY[G.s.why]||['Crash!',''];keep();roar(null,false);if(W.view.mode==='fly')W.boom();beep(90,.6,'sawtooth',.16);
 const s=G.s;setTimeout(()=>{if(G.s!==s)return;G.sticky=true;sheet(`<h2>${w[0]}</h2><p>${w[1]}</p><p>Don’t worry, nobody was on board. Rocket builders learn a lot from crashes!</p><div class="more"><button class="btn y" id="a">⏪ Try this step again</button><button class="btn" id="b">🚀 Launch again</button><button class="btn" id="c">🔧 Change my rocket</button></div>`);
 const z=f=>()=>{G.sticky=false;shut();f()};$('a').onclick=z(()=>rewind(0));$('b').onclick=z(()=>{const k=G.marks[0];G.marks=[];begin(S.copy(k.s),k.step)});$('c').onclick=z(()=>build(G.m))},900);
}
NAV.corner(()=>$('menuBtn').click(),true,'fly');$('menuBtn').onclick=()=>{sheet(`<h2>Taking a break</h2><div class="more"><button class="btn y" id="x">▶ Keep flying</button><button class="btn" id="a">⏪ Try the last step again</button><button class="btn" id="b">🔧 Change my rocket</button><button class="btn" id="fp">🗒️ Flight plan</button><button class="btn" id="w">📖 Space words</button><button class="btn" id="ac">🎓 Academy</button><button class="btn" id="n">${P.mute?'🔕 Sound is off':'🔔 Sound is on'}</button><button class="btn back" id="q">← Orbit Lab</button></div>
 <h2 style="font-size:24px">Keyboard</h2><div class="kv"><span>Launch, or drop a stage</span><b>Space</b><span>Tilt and turn</span><b>W A S D</b><span>More or less power</span><b>R / F</b><span>Full power, engine off</span><b>Z / X</b><span>Faster or slower time</span><b>. / ,</b><span>Map</span><b>M</b><span>Look around</span><b>Drag</b><span>Zoom</span><b>Scroll or pinch</b></div>`);
 $('x').onclick=shut;$('a').onclick=()=>{shut();rewind(1)};$('b').onclick=()=>{shut();build(G.m)};$('w').onclick=allWords;$('fp').onclick=flightPlan;$('ac').onclick=academy;$('n').onclick=()=>{P.mute=!P.mute;save();shut();document.querySelectorAll('[data-snd]').forEach(b=>b.textContent=P.mute?'🔕':'🔔')};$('q').onclick=()=>{keep();shut();home()}};
function drain(){ // things that happened in the simulation
 const s=G.s;for(const e of s.ev.splice(0)){
  if(e.k==='empty')G.empty=true;if(e.k==='ignite'){toast('Liftoff!');if(W.view.mode!=='fly')flyCam()}
  else if(e.k==='drop'){W.drop(s,e.x,'stage');toast(e.x.lander?'':'Stage away!');beep(210,.18,'square',.07)}
  else if(e.k==='dropBoost'){W.drop(s,e.x,'boost');toast('Boosters away!');beep(210,.18,'square',.07)}
  else if(e.k==='release'){toast('Satellite released!');tune([784,988,1175]);if(G.m.free){keepSats();save()}W.setSats([...P.sats,...s.sats.slice(G.rel||0)])}
  else if(e.k==='ascentDone'){toast('Out of the air!')}
  else if(e.k==='nodeDone'){toast('Burn done!');tune([659,880])}
  else if(e.k==='empty'){toast('Out of fuel!');warn('Out of fuel! Go back a step, or build a rocket with more speed budget.')}
  else if(e.k==='zone'){const{from,to}=e.x;toast(to==='sun'?(from==='earth'?'Now you orbit the Sun!':'Leaving '+S.BODY[from].name):to==='earth'?(from==='moon'?'Leaving the Moon':'Hello again, Earth!'):`Hello, ${S.BODY[to].name}!`);tune([440,554,659]);trips();if(e.x.gain)setTimeout(()=>{if(G.s===s)toast(`Slingshot! ${num(Math.abs(e.x.gain))} m/s ${e.x.gain>0?'faster':'slower'} for free!`)},500);if(!W.ready&&far(to))planets();if(world(to))W.pose(s);if(W.view.mode==='map'&&far(to))setTimeout(()=>{if(G.s===s&&G.screen==='fly'&&W.view.mode==='map'&&!G.shot)look(to==='sun'?'solar':to)},80)}
  else if(e.k==='dip'){toast(`Dip ${e.x.n}! High point now ${dist(e.x.ap)}`);tune([392,494]);if(W.view.mode==='map')look(s.body)}
  else if(e.k==='cut'){toast('Parachute away! Engine on!');beep(300,.2)}
  else if(e.k==='nodeSoon')toast('Burn coming up!');
  else if(e.k==='chute'){toast('Parachute open!');if(W.view.mode==='map')flyCam();beep(500,.3,'sine')}
  else if(e.k==='touch'){toast('Touchdown at '+e.x.vv.toFixed(1)+' m/s!');flyCam();W.view.pitch=.16}
  else if(e.k==='crash')crashed();
 }}

// ---------- Controls ----------
const AIMS=[['manual','Steer','By hand'],['pro','Forward'],['retro','Backward'],['node','Burn'],['north','North'],['south','South'],['out','Out'],['in','In']];
const AC={manual:'#fff',pro:'#ffe14d',retro:'#ffe14d',node:'#5b9bff',north:'#e08bff',south:'#e08bff',out:'#55d6ff',in:'#55d6ff'};
function glyph(c,k,x,y,r,w=2.4){c.save();c.translate(x,y);c.lineWidth=w;c.lineCap='round';const go=(col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();const l=(a,b,d,e)=>{c.moveTo(a*r,b*r);c.lineTo(d*r,e*r)};
 if(k==='manual'){l(-1,0,-.35,0);l(.35,0,1,0);l(0,-.35,0,.1)}else if(k==='node'){l(-.9,-.55,0,.75);l(.9,-.55,0,.75);l(-.9,-.55,.9,-.55);l(0,-.55,0,.75)}
 else if(k==='north'||k==='south'){const q=k==='north'?1:-1;l(-.9,.6*q,.9,.6*q);l(.9,.6*q,0,-.85*q);l(0,-.85*q,-.9,.6*q)}
 else{c.moveTo(.62*r,0);c.arc(0,0,.62*r,0,7);if(k==='pro'){l(0,-.62,0,-1.05);l(-.62,0,-1.05,0);l(.62,0,1.05,0);l(0,0,0,.02)}if(k==='retro'){l(-.44,-.44,.44,.44);l(.44,-.44,-.44,.44);l(0,-.62,0,-1.05);l(-.54,.31,-.9,.55);l(.54,.31,.9,.55)}if(k==='out')for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])l(a*.2,b*.2,a*.42,b*.42);if(k==='in')for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])l(a*.45,b*.45,a*.75,b*.75)}c.stroke()};go('#130d2b',w*2.3);go(AC[k],w);c.restore()}
$('aims').innerHTML=AIMS.map(a=>`<button class="btn" data-a="${a[0]}"><canvas width="44" height="44"></canvas>${a[1]}</button>`).join('')+'<button class="btn r" id="stageBtn"></button>';
$('aims').querySelectorAll('[data-a]').forEach(b=>{glyph(b.firstChild.getContext('2d'),b.dataset.a,22,22,16,3.4);b.onclick=()=>aim(b.dataset.a)});
function aim(k){const s=G.s;if(!s||s.status==='pad'&&k!=='manual')return;if(k==='node'&&!s.node){toast('Plan a burn first');return}if(!mine())return;const had=!!s.auto;if(s.auto&&s.auto!=='ascent'||s.auto==='ascent'){s.auto=null;s.next=null;s.burn=null;s.helper=false;G.said='';coach()}const a=S.anglesOf(s);if(k==='manual'){s.pitch=Math.round(a.pitch);s.head=Math.round(a.head)}s.sas=k;beep(620,.05);if(had)took();hud()}
function throttle(v){const s=G.s;if(!s||s.status==='crash'||!mine())return;const had=!!s.auto;if(s.auto&&s.auto!=='ascent'){s.auto=null;s.next=null;s.burn=null}else if(s.auto==='ascent'){s.auto=null;s.helper=false;G.said='';coach()}s.thr=Math.max(0,Math.min(1,v));if(s.thr>0&&s.warp>4){s.warp=4}if(s.thr>0)s.warpTo=null;if(had&&s.status==='fly')took();hud()}
function took(){G.hold=true;G.wait=null;G.run=null;toast('You’re flying now!');coach()}
$('tFull').onclick=()=>throttle(1);$('tCut').onclick=()=>throttle(0);
{const t=$('tube'),f=e=>{const r=t.getBoundingClientRect();let v=1-(e.clientY-r.top-4)/(r.height-8);throttle(Math.round(v*20)/20)};t.onpointerdown=e=>{t.setPointerCapture(e.pointerId);f(e)};t.onpointermove=e=>{if(t.hasPointerCapture(e.pointerId))f(e)};t.onkeydown=e=>{if(e.key==='ArrowUp'){throttle(G.s.thr+.05);e.preventDefault()}if(e.key==='ArrowDown'){throttle(G.s.thr-.05);e.preventDefault()}}}
$('iP').oninput=e=>{if(!mine()){e.target.value=G.s.pitch;return}hand();G.s.pitch=+e.target.value;hud()};$('iH').oninput=e=>{const s=G.s,v=+e.target.value;if(s.status==='pad'){s.plan.head=v;s.head=v}else{if(!mine()){e.target.value=s.head;return}hand();s.head=v}hud()};
function hand(){const s=G.s;if(s.auto){setTimeout(took);const a=S.anglesOf(s);s.auto=null;s.next=null;s.burn=null;s.helper=false;s.pitch=a.pitch;s.head=a.head;G.said='';coach()}if(s.sas!=='manual'){const a=S.anglesOf(s);s.pitch=a.pitch;s.head=a.head;s.sas='manual'}}
function stage(){const s=G.s;if(!s||s.status==='crash')return;audio();
 if(!s.ign&&first0(G.m.steps[G.step])&&(!G.sure||performance.now()-G.sure>2500)){G.sure=performance.now();toast(G.m.steps[G.step].first.why);beep(300,.12);return}
 if(!s.ign){s.thr=s.thr||1;if(s.helper)s.auto='ascent'}
 else if(s.stages.length===1&&s.pay&&!s.stages[0].lander){const st=G.m.steps[G.step];if(st&&st.id!=='release'&&!G.m.free&&st.id!=='sep'&&(!G.sure||performance.now()-G.sure>2500)){G.sure=performance.now();toast('Not yet! Tap again to let go anyway');return}}
 else if(S.stageHasFuel(s)&&(!G.sure||performance.now()-G.sure>2500)){G.sure=performance.now();toast('Still has fuel! Tap again to drop it');beep(300,.12);return}
 G.sure=0;S.pressStage(s);drain();hud()}
$('stageBtn').onclick=stage;
function warp(d){const s=G.s;if(!s)return;s.warpTo=null;G.myWarp=true;let i=S.WARPS.findIndex(w=>w>=s.warp);i=Math.max(0,Math.min(S.WARPS.length-1,i+d));if(d>0&&s.status!=='pad'&&S.physical(s)&&S.WARPS[i]>4&&!(s.chute>.9)){toast(S.inAir(s)?'Leave the air first':'Turn the engine off first');i=2}s.warp=S.WARPS[i];beep(400+i*60,.05);hud()}
$('slower').onclick=()=>warp(-1);$('faster').onclick=()=>warp(1);
const held={};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').hidden&&!G.sticky){shut();return}if(G.screen!=='fly'||!$('modal').hidden||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k===' '){const a=document.activeElement;if(a&&a.matches('button,input,a')&&a.matches(':focus-visible'))return;if(a)a.blur();e.preventDefault();if(!e.repeat)stage()}else if(k==='z')throttle(1);else if(k==='x')throttle(0);else if(k==='.')warp(1);else if(k===',')warp(-1);else if(k==='m')$('mapBtn').click();else if('wasdrf'.includes(k)&&k.length===1)held[k]=1});
addEventListener('keyup',e=>{held[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in held)held[k]=0});
// looking around
{const c=$('gl'),pts=new Map();let d0=0,down=null;c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);down=[e.clientX,e.clientY];d0=0});
 c.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);const v=W.view;
  if(pts.size===1){v.yaw-=dx*.006;v.pitch=Math.max(v.mode==='fly'?-.35:-1.5,Math.min(1.5,v.pitch+dy*.006));G.spun=true}
  else{const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0)zoom(d0/d);d0=d}});
 const up=e=>{const p=down;if(e.type==='pointerup'&&G.screen==='tour'&&!TR.mystery&&W.view.focus==='sun'&&p&&Math.hypot(e.clientX-p[0],e.clientY-p[1])<8){let b=null;for(const k of W.ORDER){const q=W.project(W.tourPos(k,G.t),false),d=q?Math.hypot(q[0]-e.clientX,q[1]-e.clientY):99;if(d<34&&(!b||d<b[1]))b=[k,d]}if(b)visit(b[0])}pts.delete(e.pointerId);d0=0};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.0045))},{passive:false})}
function zoom(k){const v=W.view;if(v.mode==='fly'){if(G.screen==='build')v.dist=Math.max(.02,Math.min(.4,v.dist*k));else G.zoom=Math.max(.3,Math.min(12,(G.zoom||1)*k))}else {const lim=v.mode==='tour'?[v.focus==='sun'&&!v.compare?9000:W.tourR(v.focus)*2,v.focus==='sun'?2.6e5:W.tourR(v.focus)*16]:{earth:[850,2.4e5],moon:[230,2.4e5],mars:[450,2.4e5],venus:[800,2.4e5],mercury:[330,2.4e5],jupiter:[9000,2e7],saturn:[8000,2e7],uranus:[3500,2e7],neptune:[3500,2e7],sun:[4e6,6e9],ship:[5,2.4e5]}[v.focus];v.dist=Math.max(lim[0],Math.min(lim[1],v.dist*k))}}

// ---------- Tools panel: plan a burn, rocket, orbit ----------
$('sideBtn').onclick=()=>{$('side').classList.toggle('open');beep(500,.05)};
$('tabs').innerHTML=[['plan','📐 Plan'],['rocket','⛽ Rocket'],['orbit','🪐 Orbit']].map(t=>`<button class="btn" data-t="${t[0]}">${t[1]}</button>`).join('');
$('tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){G.tab=b.dataset.t;beep(500,.05);drawSide(true)}};
const PV=x=>Math.sign(x)*Math.pow(Math.abs(x)/100,2)*1500,VP=v=>Math.sign(v)*Math.sqrt(Math.abs(v)/1500)*100;
function nodeSpan(s){const g=S.path(s)[0],a=s.t+30,b=g.t1<Infinity?g.t1-20:s.t+g.o.T;return[a,Math.max(a+10,b)]}
function drawSide(full){
 const s=G.s;if(!s||G.screen!=='fly')return;$('tabs').querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===G.tab));const el=$('sIn'),i=S.info(s);
 if(G.tab==='plan'){
  const can=s.status==='fly'&&!S.inAir(s)||s.status==='fly'&&i.ap>62e3,kind=!can?'no':s.node?'node':'none';
  if(full||G.sk!==kind+s.body){G.sk=kind+s.body;
   if(kind==='no')el.innerHTML=`<h3>Plan a burn</h3><p>${rich('Once you’re headed for space, you can plan a {node|burn} here and see your new path before you use any fuel.')}</p>`;
   else el.innerHTML=`<h3>Plan a burn</h3>${kind==='none'?`<p>${rich('Pick a move. You’ll see a dashed path on the map.')}</p>`:''}<div class="quick">${(s.body==='earth'?[['ap','Round at high point'],['pe','Round at low point'],['hi','Go to a height'],['moon','To the Moon'],['trim','Fix Moon aim'],['esc','Escape'],['to:mars','To Mars'],['to:venus','To Venus'],['to:jupiter','To Jupiter']]:s.body==='sun'?[['fix','Fix my aim']]:[['cap','Catch orbit here'],...(s.body==='venus'||s.body==='mars'?[['aero','Aerobrake']]:[]),['ap','Round at high point'],['pe','Round at low point'],['hi','Go to a height']]).concat([['own','My own burn']]).map(x=>`<button class="btn" data-q="${x[0]}">${x[1]}</button>`).join('')}</div>
   <label class="row" id="hiRow" hidden><span>Height in km</span><input id="hiKm" type="number" inputmode="numeric" min="1" max="30000" value="${s.body==='earth'?Math.round((G.m.target||3e5)/1e3):30}" style="width:96px;padding:6px;border:2px solid var(--ink);border-radius:8px"><button class="btn y" id="hiGo" style="grid-column:1/-1;margin-top:6px">Show me</button></label>
   ${kind==='node'?`${sl('nT','When','')}${sl('nP',P.real?'Prograde or retrograde':'Forward or backward','prograde')}${sl('nN',P.real?'Normal or anti-normal':'North or south','normal')}${sl('nR',P.real?'Radial out or in':'Out or in','radial')}<div class="kv" id="nOut"></div><div class="quick"><button class="btn y" id="nGo">✨ Fly it for me</button><button class="btn" id="nWarp">⏩ Skip to it</button><button class="btn" id="nDel">🗑️ Erase</button></div>`:''}`;
   el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>quick(b.dataset.q));if($('hiGo'))$('hiGo').onclick=()=>{const k=+$('hiKm').value;if(k>0)setNode(S.plans.height(s,k*1e3))};
   if(kind==='node'){const n=s.node;$('nT').oninput=e=>{const[a,b]=nodeSpan(s);n.t=a+(b-a)*e.target.value/100;moved()};for(const[k,f]of[['nP','pro'],['nN','nor'],['nR','rad']]){$(k).oninput=e=>{n[f]=PV(+e.target.value);moved()};el.querySelectorAll(`[data-n="${k}"]`).forEach(b=>b.onclick=()=>{n[f]+=+b.dataset.d;moved();setNodeSliders()})}el.querySelectorAll('[data-n="nT"]').forEach(b=>b.onclick=()=>{n.t=Math.max(s.t+20,n.t+(+b.dataset.d)*10);moved();setNodeSliders()});
    $('nGo').onclick=()=>{L.fly(s,s.node);beep(740);if(W.view.mode!=='map')mapCam();G.path=''};$('nWarp').onclick=()=>{const k=S.nodeInfo(s);L.skip(s,k.start-15);s.sas='node'};$('nDel').onclick=()=>{s.node=null;if(s.auto==='node')s.auto=null;s.next=null;s.burn=null;s.warpTo=null;S.invalidate(s);drawSide(true)};setNodeSliders()}
  }
  if(kind==='node')nodeOut();
 }else if(G.tab==='rocket'){
  const B=S.budget(s),h=`<h3>Your rocket</h3>${s.boost?`<div class="st"><span>Boosters: ${Math.round(s.boost.fuel/S.BOOST.fuel*100)}%</span><div class="bar"><i style="width:${s.boost.fuel/S.BOOST.fuel*100}%"></i></div></div>`:''}${B.map(x=>`<div class="st"><span>${x.name}: ${x.fuel.toFixed(1)} t left, ${num(x.dv)} m/s</span><div class="bar"><i style="width:${x.fuel/x.max*100}%"></i></div></div>`).join('')}
  <div class="kv"><button class="w" data-w="deltav" style="text-align:left">${T('budget','Speed budget')} left</button><b>${num(B.reduce((a,x)=>a+x.dv,0))} m/s</b><button class="w" data-w="twr" style="text-align:left">${T('push','Push power')}</button><b>${i.push>99?'99+':i.push.toFixed(2)}</b><span>Weight</span><b>${i.mass.toFixed(1)} t</b><span>Carrying</span><b>${s.pay?S.PAY[s.pay].name:s.stages.some(x=>x.lander)?'Moon lander':'Nothing'}</b></div>`;
  if(full){el.innerHTML=`<div id="rk" style="display:grid;gap:8px"></div><label class="sw"><input type="checkbox" id="as" ${s.autoStage?'checked':''}>Drop empty stages for me</label>`;$('as').onchange=e=>{s.autoStage=e.target.checked}}
  $('rk').innerHTML=h;
 }else{
  const sh=i.o.e<.02?'Round':i.o.e<1?'Stretched':'Open (escaping)';
  el.innerHTML=`<h3>Your orbit</h3><div class="kv"><span>Going around</span><b>${S.BODY[s.body].name}</b><button class="w" data-w="orbit" style="text-align:left">Shape</button><b>${sh}</b><button class="w" data-w="eccentricity" style="text-align:left">Eccentricity</button><b>${i.e.toFixed(3)}</b><button class="w" data-w="apoapsis" style="text-align:left">${T('high','High point')}</button><b>${i.ap<0?'–':dist(i.ap)}</b><span>&nbsp;&nbsp;in</span><b>${isFinite(i.tAp)&&s.status==='fly'?dur(i.tAp):'–'}</b><button class="w" data-w="periapsis" style="text-align:left">${T('low','Low point')}</button><b>${i.pe<0?'in the ground':dist(i.pe)}</b><span>&nbsp;&nbsp;in</span><b>${isFinite(i.tPe)&&i.pe>0&&s.status==='fly'?dur(i.tPe):'–'}</b><button class="w" data-w="inclination" style="text-align:left">${T('tilt','Orbit tilt')}</button><b>${i.inc.toFixed(1)}°</b><button class="w" data-w="period" style="text-align:left">${T('lap','Lap time')}</button><b>${isFinite(i.T)?dur(i.T):'–'}</b>${P.real&&s.status==='fly'?`<button class="w" data-w="semimajor">Semi-major axis</button><b>${i.e<1?dist(i.o.a):'–'}</b><button class="w" data-w="trueanomaly">True anomaly</button><b>${Math.round((i.o.nu*180/Math.PI+360)%360)}°</b>`:''}<span>Speed</span><b>${num(i.orb)} m/s</b><button class="w" data-w="escape" style="text-align:left">Escape speed here</button><b>${num(i.esc)} m/s</b><button class="w" data-w="gravity" style="text-align:left">Gravity here</button><b>${Math.round(i.g/S.G0*100)}%</b></div>
  <div class="quick"><button class="btn" id="gA" ${isFinite(i.tAp)&&s.status==='fly'&&!S.inAir(s)?'':'disabled'}>⏩ To ${T('high','high point').toLowerCase()}</button><button class="btn" id="gP" ${isFinite(i.tPe)&&i.pe>0&&s.status==='fly'?'':'disabled'}>⏩ To ${T('low','low point').toLowerCase()}</button></div>`;
  $('gA').onclick=()=>L.skip(s,s.t+S.info(s).tAp);$('gP').onclick=()=>L.skip(s,s.t+S.info(s).tPe);
 }
}
const sl=(id,l,w)=>`<div class="row"><span>${w?`<button class="w" data-w="${w}">${l}</button>`:l}</span><output id="o${id}"></output><div class="fine" style="grid-column:1/-1;display:grid;grid-template-columns:40px 1fr 40px;gap:6px;align-items:center"><button class="btn" data-n="${id}" data-d="-1" style="min-height:40px;padding:0;box-shadow:none;border-width:2px" aria-label="${l}, less">−</button><input type="range" id="${id}" min="${id==='nT'?0:-100}" max="100" step=".25" aria-label="${l}"><button class="btn" data-n="${id}" data-d="1" style="min-height:40px;padding:0;box-shadow:none;border-width:2px" aria-label="${l}, more">+</button></div></div>`;
function setNodeSliders(){const s=G.s,n=s.node;if(!n||!$('nP'))return;const[a,b]=nodeSpan(s);const p=(id,v,lo)=>{$(id).value=v;$(id).style.setProperty('--p',(id==='nT'?v:(+v+100)/2)+'%')};p('nT',(n.t-a)/(b-a)*100);p('nP',VP(n.pro));p('nN',VP(n.nor));p('nR',VP(n.rad))}
function moved(){const s=G.s;if(s.auto==='node'){s.auto=null;s.next=null;s.burn=null;s.warpTo=null}G.path='';nodeOut();for(const k of['nT','nP','nN','nR'])if($(k))$(k).style.setProperty('--p',(k==='nT'?+$(k).value:(+$(k).value+100)/2)+'%')}
function nodeOut(){const s=G.s,n=s.node;if(!n||!$('nOut'))return;const k=S.nodeInfo(s),p=S.nodePath(s),o=p[0].o,R=S.BODY[p[0].body].R,mo=p.find((g,j)=>j>0&&g.body!=='sun'&&g.body!=='earth');const have=S.budget(s).reduce((a,x)=>a+x.dv,0);
 const w=(v,a,b)=>Math.abs(v)<.5?'0':num(Math.abs(v))+' m/s '+(v>0?a:b);$('onT').textContent='in '+dur(n.t-s.t);$('onP').textContent=w(n.pro,P.real?'pro':'forward',P.real?'retro':'back');$('onN').textContent=w(n.nor,'north','south');$('onR').textContent=w(n.rad,'out','in');
 $('nOut').innerHTML=`<span>Speed change</span><b>${num(k.dv)} m/s</b><span>Engine on for</span><b>${dur(k.time)}</b><span>New ${T('high','high point',p[0].body).toLowerCase()}</span><b>${o.e<1?dist(o.ra-R):'Escape!'}</b><span>New ${T('low','low point',p[0].body).toLowerCase()}</span><b>${o.rp<R?'in the ground':dist(o.rp-R)}</b>${mo?`<span>${S.BODY[mo.body].name} fly-by at</span><b>${mo.o.rp<S.BODY[mo.body].R?'Hits it!':dist(mo.o.rp-S.BODY[mo.body].R)}</b>`:''}${k.dv>have?'<span style="grid-column:1/-1;color:#b3131f">Not enough speed budget for this burn.</span>':''}`}
function setNode(n){const s=G.s;if(!n){toast('No good burn from here');beep(220,.2);return}s.node=n;if(s.auto==='node')s.auto=null;s.next=null;s.burn=null;G.path='';beep(740);drawSide(true);if(W.view.mode!=='map')mapCam();else look(G.look==='ship'?'earth':G.look||'earth')}
const trip=(s,b)=>{const pe=b==='venus'?1.3e5:b==='jupiter'?3.4e6:1e5,n=S.plans.planet(s,b,pe);if(n)s.trip={b,T:n.T,pe};return n};
function quick(q){const s=G.s,p=S.plans;$('hiRow').hidden=q!=='hi';if(q==='hi')return;if(q==='aero'){const i=S.info(s);if(i.e>=1){toast('Get caught first: burn backward');return}s.node=null;s.auto='aero';beep(740);look(s.body);return}setNode(q==='ap'?p.circle(s,'ap'):q==='pe'?p.circle(s,'pe'):q==='moon'?p.moon(s):q==='trim'?p.trim(s):q==='esc'?p.escape(s):q==='cap'?p.capture(s):q.startsWith('to:')?trip(s,q.slice(3)):q==='fix'?p.fix(s):{t:s.t+Math.min(300,Math.max(60,(nodeSpan(s)[1]-s.t)*.15)),pro:0,nor:0,rad:0});if(q==='moon'&&s.node)look('all');if(q.startsWith('to:')&&s.node){trips();look('solar')}}

// ---------- Dials ----------
const short=x=>dist(x).replace(' million km','M km');
function hud(){
 const s=G.s;if(!s||G.screen!=='fly')return;const i=S.info(s),pad=s.status==='pad';
 const surf=s.body==='earth'?i.alt<4e4:S.BODY[s.body].air?i.alt<S.BODY[s.body].air*.9:i.alt<3e4&&i.pe<0||s.landPhase==='brake';if(!s.auto||s.auto==='ascent')s.ref=surf?'surface':'orbit';
 const v=s.ref==='surface'?i.srf:i.orb,cell=(l,x,w)=>`<div><small>${w?`<button class="w" data-w="${w}" style="font-size:13px;color:var(--dim);text-decoration-thickness:1px">${l}</button>`:l}</small><b>${x}</b></div>`;
 $('nums').innerHTML=cell('Height',short(i.agl))+cell(s.ref==='surface'?'Speed':'Orbit speed',num(v)+' m/s')+(s.body!=='earth'&&s.body!=='sun'&&i.pe<0?cell('Falling at',num(Math.max(0,-i.vv))+' m/s'):cell(T('push','Push power'),i.push>99?'99+':i.push.toFixed(1),'twr'))+cell(T('high','High point'),pad||i.ap<0?'–':!isFinite(i.ap)?'Escape!':short(i.ap),'apoapsis')+cell(T('low','Low point'),i.pe<-1e3?'in ground':short(i.pe),'periapsis')+cell(T('tilt','Orbit tilt'),pad?'–':i.inc.toFixed(0)+'°','inclination');
 const k=s.warpTo!=null||s.auto==='land'?s.eff||1:Math.min(s.warp,S.safeWarp(s));$('wx').textContent=(k>=10?num(k):Math.round(k))+'×';$('clock').textContent=dur(s.t);
 $('tube').firstElementChild.style.height=s.thr*100+'%';$('tube').lastElementChild.textContent=Math.round(s.thr*100)+'%';$('tube').setAttribute('aria-valuenow',Math.round(s.thr*100));
 $('aims').querySelectorAll('[data-a]').forEach(b=>{const on=b.dataset.a===s.sas;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.disabled=b.dataset.a==='node'&&!s.node});
 const st=s.stages[0],b=$('stageBtn'),t=!s.ign?'🚀 LAUNCH':s.boost?'✂️ Drop boosters':s.stages.length>1?'✂️ Drop '+st.n:s.pay&&st&&!st.lander?(s.pay==='capsule'?'🪂 Free capsule':'🛰️ Release'):'All set';if(b.textContent!==t)b.textContent=t;b.disabled=t==='All set';
 const m=s.sas==='manual';$('steer').hidden=!m;if(m){if(document.activeElement!==$('iP'))$('iP').value=s.pitch;if(document.activeElement!==$('iH'))$('iH').value=s.head;$('oP').textContent=Math.round(s.pitch)+'°';$('oH').textContent=compass(Math.round(s.head)%360);$('iP').style.setProperty('--p',(s.pitch+90)/1.8+'%');$('iH').style.setProperty('--p',s.head/3.6+'%')}
}
const bc=$('ball').getContext('2d');
function ball(){
 const s=G.s,c=bc,R=138,C=156;if(!s)return;const f=S.frame(s),F=s.dir;let U=V.sub(f.up,V.mul(F,V.dot(f.up,F)));if(V.len(U)<.03){const h=s.head*Math.PI/180;U=V.mul(V.add(V.mul(f.north,Math.cos(h)),V.mul(f.east,Math.sin(h))),-1)}U=V.norm(U);const X=V.cross(F,U),pr=d=>[V.dot(d,X),V.dot(d,U),V.dot(d,F)];
 c.clearRect(0,0,312,312);c.save();c.beginPath();c.arc(C,C,R,0,7);c.clip();c.fillStyle='#4fb3f5';c.fillRect(0,0,312,312);
 const n=pr(f.up);// ground half
 const nl=Math.hypot(n[0],n[1]);c.fillStyle={uranus:'#7fcfd6',neptune:'#2c50bd',jupiter:'#c08a5d',saturn:'#d4ab5c',mars:'#c8603a',moon:'#a59fbd',sun:'#e8b93a',venus:'#c98a45',mercury:'#9d8f82'}[s.body]||'#5aa945';if(nl<.02){if(n[2]<0)c.fillRect(0,0,312,312)}else{const an=Math.atan2(n[0],n[1]);c.save();c.translate(C,C);c.rotate(an);c.beginPath();c.arc(0,0,R+1,0,Math.PI);c.ellipse(0,0,R+1,Math.abs(n[2])*(R+1),0,Math.PI,0,n[2]>0);c.fill();c.restore()}
 const ring=(p,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();let on=false;const sp=Math.sin(p),cp=Math.cos(p);for(let k=0;k<=72;k++){const h=k/72*6.2832,d=pr(V.add(V.mul(f.up,sp),V.mul(V.add(V.mul(f.north,Math.cos(h)),V.mul(f.east,Math.sin(h))),cp)));if(d[2]>.02){const x=C+d[0]*R,y=C-d[1]*R;on?c.lineTo(x,y):c.moveTo(x,y);on=true}else on=false}c.stroke()};
 for(const p of[-60,-30,30,60])ring(p/57.2958,2,'#ffffffb0');ring(0,5,'#fff');
 for(let h=0;h<360;h+=45){c.strokeStyle='#ffffff80';c.lineWidth=2;c.beginPath();let on=false;for(let p=-80;p<=80;p+=8){const d=pr(S.aim(f,p,h));if(d[2]>.02){on?c.lineTo(C+d[0]*R,C-d[1]*R):c.moveTo(C+d[0]*R,C-d[1]*R);on=true}else on=false}c.stroke()}
 c.font='700 25px "Comic Neue",sans-serif';c.textAlign='center';c.textBaseline='middle';const tx=(t,d)=>{if(d[2]>.25){c.lineWidth=5;c.strokeStyle='#130d2b';c.strokeText(t,C+d[0]*R,C-d[1]*R);c.fillStyle='#fff';c.fillText(t,C+d[0]*R,C-d[1]*R)}};
 [['N',0],['E',90],['S',180],['W',270]].forEach(([t,h])=>{tx(t,pr(S.aim(f,7,h)));tx('45',pr(S.aim(f,45,h)))});
 const mk=(k,d)=>{const q=pr(d);if(q[2]>.08)glyph(c,k,C+q[0]*R,C-q[1]*R,19,4)};
 if(V.len(S.vRef(s))>2){for(const k of['out','in','north','south','retro','pro'])mk(k,S.sasDir(s,k))}if(s.node||s.burn)mk('node',S.sasDir(s,'node'));
 c.restore();c.lineWidth=8;c.strokeStyle='#130d2b';c.beginPath();c.arc(C,C,R,0,7);c.stroke();
 for(const[co,w]of[['#130d2b',11],['#ff8c42',6]]){c.strokeStyle=co;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(C-42,C);c.lineTo(C-16,C);c.lineTo(C,C+14);c.lineTo(C+16,C);c.lineTo(C+42,C);c.stroke();c.beginPath();c.arc(C,C,2,0,7);c.stroke()}
}

// ---------- Map labels ----------
const pool=[];
function labels(){
 const s=G.s;let out=[];if(G.screen==='tour')out=tourLabels();
 if(s&&W.view.mode==='map'&&G.screen==='fly'){
  const k=a=>[a[0]/1e3,a[1]/1e3,a[2]/1e3],pos=b=>W.pos(b,s.t),there=(b,t)=>b==='earth'||b==='sun'?pos(b):V.add(pos(S.BODY[b].up),k(S.place(b,t))),at=(g,first)=>first?pos(g.body):there(g.body,g.t0),far_=W.view.dist,wide=W.view.focus==='sun',big=S.BODY[s.body].giant;
  const add=(p,t,c,cls,solid)=>out.push([p,t,c,cls||'pt',solid]);
  add(V.add(k(s.r),pos(s.body)),'You','','ship',false);if(far_>9000)add([0,0,0],'Earth','#4fb3f5','pt',false);if(!wide&&(far_>1500||W.view.focus==='moon')&&!world(s.body))add(pos('moon'),'Moon','#d9d2ff','pt',false);
  if(big&&!wide&&W.moonTags&&far_<S.BODY[s.body].R/1e3*450)for(const[p,n]of W.moonTags)add(p,n,'#d9d2ff','pt',true);
  if(wide){add(pos('sun'),'Sun','#ffd23f','pt',false);for(const b of W.ORDER)if(b!=='earth'&&S.BODY[b].D/1e3>far_*.02)add(pos(b),A.cap(A.Q[b].n),W.TINT[b],'pt',false);const mt=[...S.path(s),...(s.node?S.nodePath(s):[])].find(g=>world(g.body)&&g.t0>s.t+10);if(mt)add(there(mt.body,mt.t0),`Meet ${S.BODY[mt.body].name} here`,W.TINT[mt.body],'pt',false)}else if(world(s.body)&&far_>S.BODY[s.body].R/80)add(pos(s.body),S.BODY[s.body].name,W.TINT[s.body],'pt',false);
  const spots=(segs,c,tag)=>segs.forEach((g,j)=>{if(wide&&g.body!=='sun')return;const o=g.o,B=S.BODY[g.body],c0=at(g,j===0&&g.body===s.body),z=B.R/1e3;if(far_>z*(S.BODY[g.body].giant?1200:90))return;
   if(o.e<1&&(g.t1===Infinity||S.nextAp(o,g.t0)<g.t1)&&o.ra-B.R>500&&(o.ra-o.rp)>4e3)add(V.add(c0,k(S.atNu(o,Math.PI).r)),`${tag}${T('high','High',g.body)} ${dist(o.ra-B.R)}`,c);
   if(o.rp>B.R&&(g.t1===Infinity||S.nextPe(o,g.t0)<g.t1)&&(o.e>.004))add(V.add(c0,k(S.atNu(o,0).r)),`${tag}${T('low','Low',g.body)} ${dist(o.rp-B.R)}`,c);else if(o.rp<=B.R&&g.end==='impact'&&g.body!=='earth')add(V.add(c0,k(S.at(o,g.t1).r)),'Hits here!','#ff5d5d')});
  if(s.status!=='pad'&&s.status!=='landed')spots(legs(S.path(s)),'#6fe3ff','');
  if(s.node){const n=S.nodeInfo(s);add(V.add(n.q.body===s.body?pos(n.q.body):there(n.q.body,n.q.t),k(n.q.r)),'Burn','#5b9bff');spots(legs(S.nodePath(s)),'#ffd93d','New ')}
  W.sats.forEach(x=>{if(x.pos&&far_<60000&&far_>1200)add(x.pos,'','#fff')});
 }
 const used=[];out.forEach((l,i)=>{let e=pool[i];if(!e){e=document.createElement('div');$('labels').appendChild(e);pool.push(e)}const q=W.project(l[0],l[4]!==false);e.hidden=!q;if(q){let y=q[1];if(l[1])for(const u of used)if(Math.abs(u[0]-q[0])<110&&Math.abs(u[1]-y)<16)y=u[1]+17;if(l[1])used.push([q[0],y]);e.className='lb '+l[3];if(e.textContent!==l[1])e.textContent=l[1];e.style.setProperty('--c',l[2]);e.style.transform=`translate(${q[0]-6}px,${y-7}px)`}});for(let i=out.length;i<pool.length;i++)pool[i].hidden=true;
}
const legs=p=>{let n=1;while(p[n]&&n<3&&(p[n-1].body==='earth'||p[n-1].body==='sun'))n++;return p.slice(0,n)}; // stop at the first world we visit
function lines(){ // refresh orbit lines only when something changed
 const s=G.s;if(W.view.mode!=='map')return;const n=s.node,k=[s.ver,s.body,n&&[n.t,n.pro,n.nor,n.rad].join(),s.status,Math.floor(s.t/(s.body==='sun'?2e5:2000))].join('|');if(k===G.path)return;const now=performance.now();if(S.engineOn(s)&&now-(G.pt||0)<90)return;G.pt=now;G.path=k;
 W.setNow(s.status==='fly'?legs(S.path(s)):null);W.setPlan(n&&!s.burn?legs(S.nodePath(s)):null)}

// ---------- Loop ----------
let last=0,tick=0,sideT=0;
function frame(now){
 requestAnimationFrame(frame);if(G.stop)return;const dt=Math.min(.1,(now-last)/1e3||.016);last=now;loop(dt,now)}
function loop(dt,now){
 const s=G.s;
 if(G.screen==='home'){if(!G.paused)G.t+=dt*40;if(!W.calm&&!G.spun)W.view.yaw+=dt*.012;if(innerWidth!==G.iw){G.iw=innerWidth;frameHome()}W.draw(null,G.t,dt);return}
 if(G.screen==='tour'){if(!G.paused&&W.view.focus==='sun'&&!W.calm)G.t+=dt*1.6e5;W.draw(null,G.t,dt);labels();return}
 if(G.screen==='build'){W.view.dist+=((W.shipHeight()*.0041+.02)*(innerWidth<=640?1.55:1)-W.view.dist)*Math.min(1,dt*4);W.draw(s,s.t,dt);return}
 if(!G.paused){
  const r=dt*42;if((held.w||held.s||held.a||held.d)&&mine()){hand();s.pitch=Math.max(-90,Math.min(90,s.pitch+((held.s?1:0)-(held.w?1:0))*r));s.head=(s.head+((held.d?1:0)-(held.a?1:0))*r+360)%360}
  if(held.r||held.f)throttle(s.thr+((held.r?1:0)-(held.f?1:0))*dt*.8);
  S.step(s,dt);drain();if(s.landPhase==='brake'&&!G.low&&S.airAlt(s)<2e4){G.low=1;if(W.view.mode==='map')flyCam()}if(s.landPhase==='wait'&&!G.sunT){G.sunT=1;toast('Waiting for sunshine below!')}if(!G.done&&G.s===s&&s.status!=='crash')advance();
 }
 if(G.s!==s||G.screen!=='fly')return;
 const d=W.shipHeight()*.0036+.012;if(W.view.mode==='fly'){const w=d*(G.zoom||1)*(W.w<=640?1.75:1.3);W.view.dist+=(w-W.view.dist)*(Math.abs(W.view.dist/w)>20?1:Math.min(1,dt*5));W.view.shift=W.w<=640?[0,.06]:[0,.15]}
 else W.view.shift=G.shot?null:W.w<=640?[0,.06]:[0,.12];
 if((W.w<=640)!==G.small){G.small=W.w<=640;G.small?$('pan').insertBefore($('nums'),$('aims')):$('dock').prepend($('nums'))}
 if(!G.paused&&!G.done){guide(dt);if(G.s!==s||G.screen!=='fly')return;coach()}lines();W.draw(s,s.t,dt);labels();roar(s,s.ign&&s.status!=='crash'&&S.engineOn(s));
 tick+=dt;if(tick>.1){tick=0;hud();if(!G.done)live()}ball();sideT+=dt;if(sideT>.3){sideT=0;if(!$('side').contains(document.activeElement)||document.activeElement.type!=='number')drawSide(false)}
}
W.init($('gl'),p=>{$('bar').firstElementChild.style.width=p*100+'%'}).then(()=>{$('load').remove();home();link();requestAnimationFrame(t=>{last=t;frame(t)});relabel();Object.assign(window.__orbit,{tour,visit,mystery,planets,academy,level,test,loop,home,build,begin,look,flyCam,mapCam,hud,drawSide,stage,quick,ready:true});if(TEST){const x=document.createElement('script');x.src='tests.js';document.body.appendChild(x)}}).catch(e=>{$('load').innerHTML='<h1>ORBIT LAB</h1><p>This lab needs 3D graphics (WebGL), and this browser couldn’t start them. Try another browser, or turn on hardware acceleration in its settings.</p><a class="btn y" href="../index.html">← Brain Blasters</a>';console.error(e)});
})();
