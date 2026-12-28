// Ocean Lab: screens, controls, guide card, chart, sextant, school, sound and saving.
(()=>{
'use strict';
const S=SEA,L=SEALOG,W=SEAWORLD,MAP=SEAMAP,{R,KN,NM,wrap,norm,clamp}=S,$=i=>document.getElementById(i),TEST=/[?&]test\b/.test(location.search);
// progress lives inside Orbit Lab's save, so the home page's backup file includes it
const KEY='bb-orbit-lab-v1',FKEY='bb-ocean-lab-voyage',memory={};
const store={get(k){if(TEST)return memory[k]||null;try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){if(TEST){memory[k]=v;return}try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const read=k=>{try{const v=JSON.parse(store.get(k));return v&&typeof v==='object'?v:null}catch(e){return null}};
const all=read(KEY)||{},P=Object.assign({done:{},badges:{},miss:{},mute:!!all.mute,read:false},all.sea);
const save=()=>store.set(KEY,JSON.stringify(Object.assign(read(KEY)||{},{sea:P})));
const sats=()=>(read(KEY)||{}).sats||[];
const G=window.__sea={S,L,W,P,screen:'home',s:null,m:null,step:0,paused:false,TEST};
const num=x=>Math.round(x).toLocaleString('en-US');

// ---------- Words, sheets, sound ----------
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rich=t=>esc(t).replace(/\{(\w+)\|([^}]+)\}([.,!?:;’]*)/g,'<span class="nb"><button class="w" data-w="$1">$2</button>$3</span>'),plain=t=>t.replace(/\{\w+\|([^}]+)\}/g,'$1').replace(/[^\p{L}\p{N}\p{P}\s°%×=+]/gu,'');
document.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)wordCard(b.dataset.w)});
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(plain(t));u.rate=.92;speechSynthesis.speak(u)}catch(e){}}
let back=null;
function sheet(html,sticky,onclose){$('sheetM').classList.remove('wide');const was=$('modal').hidden;$('sheetM').innerHTML=html;$('modal').hidden=false;if(was)back=document.activeElement;G.paused=true;G.sticky=!!sticky;G.onclose=onclose||null;$('sheetM').scrollTop=0;NAV.bar($('sheetM'))}
function shut(){$('modal').hidden=true;G.paused=false;const f=G.onclose;G.onclose=null;if(back&&back.focus)back.focus({preventScroll:true});if(f)f()}
$('modal').addEventListener('click',e=>{if(e.target===$('modal')&&!G.sticky)shut()});
function wordCard(id){const w=L.WORDS[id];if(!w)return;beep(660,.06);const old=$('modal').hidden?null:[$('sheetM').innerHTML,G.sticky,G.onclose,G.redo];
 if(old&&!old[3])return; // inside a finished sheet the word is explained already
 sheet(`<h2>${esc(w[0])}</h2><p>${esc(w[1])}</p><div class="more"><button class="btn back" id="x">${old&&old[3]||G.redo?'← Back':up()}</button><button class="btn" id="rd">🔈 Read it to me</button><button class="btn" id="aw">📖 All words</button></div>`,0,old&&old[3]);
 $('x').onclick=shut;$('rd').onclick=()=>speak(w[0]+'. '+w[1]);$('aw').onclick=()=>words(old&&old[3])}
const up=()=>G.screen==='play'?'← Sailing':'← Ocean Lab';
function words(then){const ids=Object.keys(L.WORDS).sort((a,b)=>L.WORDS[a][0]<L.WORDS[b][0]?-1:1);G.redo=()=>words(then);sheet(`<h2>📖 Sea words</h2><div class="wl">${ids.map(i=>`<button class="btn" data-w="${i}">${esc(L.WORDS[i][0])}</button>`).join('')}</div><div class="more"></div><button class="btn back" id="x">${then?'← Back':up()}</button>`,0,()=>{G.redo=null;if(then)then()});$('x').onclick=shut}
let ac=null,noise=null;
function audio(){if(P.mute||TEST)return;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<n;i++){q=.97*q+.03*(Math.random()*2-1);d[i]=q*6}for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[n-4000+i]*(1-k)}const mk=(type,f,q)=>{const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopEnd=(n-4000)/ac.sampleRate;l.type=type;l.frequency.value=f;l.Q.value=q;g.gain.value=0;s.connect(l).connect(g).connect(ac.destination);s.start();return{l,g}};noise={sea:mk('lowpass',420,.4),wind:mk('bandpass',620,1.6)}}ac.resume()}catch(e){ac=null}}
function beep(f,d=.1,v=.07,type='triangle'){if(P.mute||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const tune=n=>n.forEach((f,i)=>setTimeout(()=>beep(f,.22,.08),i*110));
function mood(s){if(!noise)return;const on=G.screen==='play'&&!G.paused&&!P.mute?1:0,t=ac.currentTime,k=s.tw?s.tw.kn:8;noise.sea.g.gain.setTargetAtTime(on*(.05+.012*Math.max(0,s.u)+.0016*k)*(1+.35*Math.sin(t*.9)),t,.3);noise.wind.g.gain.setTargetAtTime(on*Math.min(.16,.0035*k*(1+(s.luff||0)*.7)),t,.3);noise.wind.l.frequency.setTargetAtTime(380+k*17+90*Math.sin(t*.7),t,.4)}
const sndT=()=>{$('hSnd').textContent=P.mute?'🔇':'🔊'};
let tT=0;function toast(t,ms=2200){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('show'),ms)}

// ---------- Home ----------
let X=null; // Explorer Mode (ocean-explorer.js)
const stars=id=>P.done[id]||0,starT=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function home(){
 G.screen='home';G.m=null;$('play').classList.remove('cam');$('cam').hidden=true;W.show.life=true;W.show.aurora=false;W.wild.set(null);X.on=false;X.target=null;$('play').classList.remove('row');$('hExp').innerHTML=X.button();$('hTrain').innerHTML=harborButton();G.done=false;G.chart=false;$('home').hidden=false;$('play').hidden=true;$('labels').innerHTML='';labs={};
 const next=L.MISSIONS.find(m=>!m.free&&!stars(m.id));$('list').innerHTML=L.MISSIONS.map(m=>`<button class="btn mis ${m===next?'next':''}" data-m="${m.id}"><span class="i">${m.icon}</span><span><b>${m.name}</b><small>${m.goal}</small></span><span class="s" aria-label="${m.free?'':stars(m.id)+' of 3 stars'}">${m.free?'':starT(stars(m.id))}</span></button>`).join('');
 const b=L.LEVELS.filter(l=>P.badges[l.id]).length;$('hSchool').innerHTML=`<span class="i">🎓</span><span><b>Sailor’s School</b><small>Learn the sea words and earn ${L.LEVELS.length} badges</small></span><span class="s">${b}/${L.LEVELS.length}</span>`;
 const f=read(FKEY);$('resume').hidden=!f||!L.MISSIONS.some(m=>m.id===f.id);if(!$('resume').hidden)$('resume').textContent=`▶ Keep sailing: ${L.MISSIONS.find(m=>m.id===f.id).name}`;
 G.s=S.make({h:70,up:1,crew:true,wind:{from:335,kn:12},helm:'course',want:70,u:2.5,t:16.6*3600});W.reset();W.layout(L.MISSIONS[0].lay);W.shift=innerWidth>640?[-.17,0]:[0,.22];Object.assign(W.view,{mode:'chase',yaw:-.95,pitch:.16,dist:20});W.show={nogo:false,wind:true,dipper:false};sndT();
}
$('list').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;audio();const m=L.MISSIONS.find(m=>m.id===b.dataset.m);if(m.free)launch(m);else brief(m)};
$('hWords').onclick=()=>words();$('hSnd').onclick=()=>{P.mute=!P.mute;save();audio();sndT();beep(660)};$('hSchool').onclick=()=>school();$('hExp').onclick=()=>{audio();X.places()};$('hTrain').onclick=()=>{audio();$('loadT').textContent='Sailing to Portland…';$('load').hidden=false;setTimeout(()=>{toPortland();$('load').hidden=true},60)};
$('resume').onclick=()=>{const f=read(FKEY);if(!f)return;audio();const m=L.MISSIONS.find(x=>x.id===f.id);start(m,f)};
function brief(m){sheet(`<h2>${m.icon} ${m.name}</h2><p>${m.goal}</p><p class="tell mid">${m.f}</p><ol class="fp">${m.steps.map((x,i)=>`<li><span>${i+1}</span>${x.t}</li>`).join('')}</ol><div class="more"><button class="btn y" id="goB">⛵ SET SAIL</button><button class="btn back" id="x">← Ocean Lab</button></div>`);$('x').onclick=shut;$('goB').onclick=()=>{shut();start(m)}}
function launch(m,wt=0){const n=sats().length;sheet(`<h2>🗺️ Free Sail</h2><p>Pick the weather:</p><div class="more">${L.WEATHER.map((w,i)=>`<button class="btn ${i===wt?'on':''}" data-w8="${i}">${w[0]}</button>`).join('')}</div><p>Then pick where to start:</p><div class="opts">${L.LAUNCH.map((l,i)=>`<button class="btn" data-i="${i}">${l[0]}</button>`).join('')}</div><p class="tell mid">${n?`🛰️ Your ${n} satellite${n>1?'s':''} from Orbit Lab can give you GPS on the chart!`:'🛰️ Put a satellite in orbit in Orbit Lab, and you’ll get GPS on your chart.'}</p><button class="btn back" id="x">← Ocean Lab</button>`);$('x').onclick=shut;$('sheetM').querySelectorAll('[data-w8]').forEach(b=>b.onclick=()=>{beep(620,.06);launch(m,+b.dataset.w8)});$('sheetM').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const p=L.LAUNCH[b.dataset.i][1];shut();start(m,null,p,L.WEATHER[wt][1])})}

// ---------- A voyage ----------
const fresh=()=>({port:null,left:null,turnTo:0,ho:false,step:0,helps:0,held:0,idle:0,goal:null,bear:[],found:false,sight:null,lonOK:false,jibed:false,trying:0,blow:null,layName:'',way:'',days:0,landName:'',track:[],quiz:null,line:'',done:false,chart:false,mark:null});
const fair=from=>{const a=wrap(from-5);return Math.abs(a)<58?norm(from-(a<0?-66:66)):5}; // a first heading near north that isn't in the no-go zone
function start(m,f,place,sky={}){
 $('modal').hidden=true;G.onclose=null;Object.assign(G,fresh(),{m,screen:'play',paused:false,sticky:false});$('home').hidden=true;$('play').hidden=false;$('labels').innerHTML='';labs={};
 if(f){G.s=f.s;for(const k of['step','helps','goal','bear','found','sight','lonOK','layName','way','days','landName','track','line','port','left'])G[k]=f[k]}
 else{const o=JSON.parse(JSON.stringify(m.start));if(m.free)Object.assign(o,place?{mode:'ocean',...place,up:1,crew:true,t:9*3600-place.lon*240,t0:9*3600-place.lon*240,u:2,sky0:40,helm:'course',water:40,dr:{...place,err:0}}:{up:1,crew:true,h:80,wind:{from:330,kn:12},u:2,t:10*3600});if(m.free){ // the weather he picked. By the home islands the waves stay smaller.
   if(sky.sw)o.sw={H:place?sky.sw.H:1.8,from:place&&place.lat<0?215:325};if(sky.storm){o.reef=2;if(place)o.wx={t0:-1e12,t1:1e12,kn:33};else{o.wind={from:330,kn:30};o.sw={H:2}}}}
  G.s=S.make(o);if(m.free&&place){G.s.h=norm(S.windAt(G.s).from+120);G.s.want=G.s.h}}
 W.wild.set(null);$('camBtn').hidden=!m.wild;$('chartBtn').hidden=!!m.wild;$('play').classList.remove('cam');$('cam').hidden=true;X.on=false;X.target=null;$('play').classList.remove('row');
 if(m.wild)Object.assign(G.s,S.make({h:fair(m.wild.wind.from),want:fair(m.wild.wind.from),helm:'course',crew:true,up:1,u:1.5,wind:{...m.wild.wind},lat:m.wild.lat,t:10*3600,sky0:70,...(m.wild.sea?{sw:{H:m.wild.sea,from:m.wild.wind.from},sea:{H:m.wild.sea,to:norm(m.wild.wind.from+180),L:36+m.wild.sea*9}}:{})}));W.reset();W.shift=[innerWidth>640?-.05:0,innerWidth>640?.15:.045];W.show={nogo:!!m.nogo,wind:true,dipper:false,life:!m.wild};view(m.view);W.layout(G.layName?L.LAYOUTS[G.layName]:m.lay);G.lay=G.layName?L.LAYOUTS[G.layName]:m.lay;if(G.lay&&G.lay.view)tall();cv.ok=false;
 enter(!!f);W.act('Wave');save();
}
function view(v){Object.assign(W.view,{mode:'chase',yaw:.7,pitch:.22,dist:20,deck:0,tilt:0,star:0},JSON.parse(JSON.stringify(v)))}
G.setLayout=n=>{G.layName=n;G.lay=L.LAYOUTS[n];W.reset();W.layout(G.lay);G.lay.view?tall():view({yaw:.34,pitch:.13,dist:24});cv.ok=false};
// in a city port the camera sits low and leaves room for the tops of the towers
function tall(){const w=innerWidth>640;view(G.lay.view);W.shift=[w?-.08:0,!w?-.045:innerHeight<500?.24:.07]}
const val=(x,...a)=>typeof x==='function'?x(...a):x;
function enter(resumed){
 const st=G.st=G.m.steps[G.step],s=G.s;G.held=0;G.idle=0;G.quiz=null;s.wantFull=false;if(!resumed&&(st.id==='star'||st.id==='sight'))G.sight=null;
 G.mark=st.mark||st.markOnly||null;if(st.begin&&!resumed)st.begin(s,G);if(resumed&&G.m.big&&s.mode==='ocean'&&!st.star&&!st.quiz)s.warp=1;
 W.show.dipper=!!st.star;if(st.star){view({mode:'deck'});W.view.star=1}else if(W.view.star){view(s.mode==='ocean'?{yaw:.45,pitch:.13,dist:23}:G.m.view)}
 if(G.m.lost&&st.id==='go'&&!resumed)view({yaw:.36,pitch:.14,dist:23});$('cross').hidden=!(G.m.lost&&!G.found&&G.bear.length<2);
 G.say=val(st.say,s,G);if(st.quiz){const q=st.quiz(s);G.quiz={a:q.opts[0],o:L.shuffle(q.opts)}}
 openChart(!!st.chart);$('cB').hidden=true;F.need(!!(G.quiz||st.pick||st.act)&&!G.m.wild);F.news();coach();glow();if(P.read&&!TEST)speak((G.line?G.line+' ':'')+G.say);keep();
}
// the card's one line: the mission's name, or the step he is on while the card is folded
function title(){const m=G.m;if(!m||m.wild)return;const c=inCity();$('cT').textContent=F.folded()&&!m.free&&G.st?`${G.step+1}. ${G.st.t}`:c?'🏙️ '+(c.title||G.port.name):m.icon+' '+m.name}
const F=G.fold=FOLD(P,save,{into:$('coach').querySelector('header'),changed:title,tap:()=>{audio();beep(620,.06)}});
function coach(){
 $('coach').classList.toggle('wildc',!!G.m.wild);
 if(G.m.wild){if(X.place)X.coach();return}
 const m=G.m,st=G.st,s=G.s;const city=inCity(),low=innerHeight<500;title();$('cN').textContent=m.free?st.t:`Step ${G.step+1} of ${m.steps.length}: ${st.t}`;$('dots').innerHTML=m.free?'':m.steps.map((x,i)=>`<i class="${i<G.step?'d':i===G.step?'n':''}"></i>`).join('');
 $('cD').hidden=!G.line||!!city&&innerWidth<=640;$('cD').innerHTML='✅ '+rich(G.line);$('cS').innerHTML=rich(G.say);$('cN').hidden=!!m.free;$('cS').hidden=!!m.free&&(!!G.port&&(!city||low)||s.mode==='ocean'&&(s.dist||0)>4000);const b=[];
 if(G.quiz)b.push(...G.quiz.o.map((o,i)=>`<button class="btn main" data-q="${i}">${esc(o)}</button>`));
 else if(st.pick)b.push(...st.pick.map((p,i)=>`<button class="btn main" data-p="${i}">${p[0]}</button>`));
 else if(st.act)b.push(`<button class="btn main glow" id="act">${st.act[0]}</button>`);if(home2())b.push(...harborButtons());if(m.free&&G.port)b.push('<button class="btn main" id="dep">🌊 Back to sea</button>');
 if(st.help)b.push('<button class="btn" id="help" aria-label="Show me">✨<span class="t"> Show me</span></button>');
 $('cA').innerHTML=b.join('');if($('dep'))$('dep').onclick=depart;if($('hbGo'))$('hbGo').onclick=()=>takeMe();if($('hbTie'))$('hbTie').onclick=tieUp;if($('hbTime'))$('hbTime').onclick=longAgo;if($('hbPier'))$('hbPier').onclick=()=>takeMe('fish');if($('hbSn'))$('hbSn').onclick=()=>{beep(700,.08);PORTLAND.setSnow(!PORTLAND.snowOn);toast(PORTLAND.snowOn?'Brrr! It’s Christmastime!':'Hello, summer!');coach()};if($('act'))$('act').onclick=press;if($('help'))$('help').onclick=help;
 $('cA').querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{audio();beep(740);st.pick[x.dataset.p][1](s,G);advance()});
 $('cA').querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>{audio();if(G.quiz.o[x.dataset.q]===G.quiz.a){beep(880,.15);G.takeLon()}else{beep(220,.2);x.disabled=true;$('cB').hidden=false;$('cB').textContent='Not quite. Count the hours after 12, then multiply by 15.'}});
 $('coach').scrollTop=0;live();
}
function press(){const st=G.st;audio();beep(740,.08);G.idle=0;st.act[1](G.s,G);if(!st.keep&&!st.ok)advance()}
function help(){G.helps++;audio();beep(560,.1);G.idle=0;openChart(false);G.st.help(G.s,G);toast(G.s.helm==='hand'?'Like this!':'Captain Waffle takes over!');W.act('Jump');live()}
function advance(){
 const st=G.st,s=G.s;G.line=st.done?val(st.done,s,G):'';if(st.ok||st.act||st.pick)tune([660,880]);
 if(G.step>=G.m.steps.length-1){win();return}
 G.step++;if(s.helm==='route'&&s.mode==='bay'){s.helm='course';s.want=s.h;s.route=[]}
 enter();
}
function live(){
 const st=G.st,s=G.s,box=$('cL');if(!st)return;if(G.m.wild){X.live();return}let x=st.live?st.live(s,G):home2()?hunt(s):null;
 if(!x&&st.far&&G.mark)x={i:s.helm==='route'?'✨':'🎯',t:s.helm==='route'?'Captain Waffle is steering. Watch how he does it!':aimWord(s,G.mark),n:`${L.far(S.toward(s,G.mark).m)} to go`};
 if(!x&&st.hold)x={i:G.held>0?'👏':'👀',t:G.held>0?'That’s it! Hold it there.':'Not yet. Keep trying!'};
 if(!x&&s.warp>60)x=L.ocean(s);if(!x&&G.m.free&&s.mode==='ocean')x=L.ocean(s);
 const f=x&&x.f!==undefined?x.f:st.hold?G.held/st.hold:null;if(G.idle>30&&st.help&&x)x={...x,t:'Need a hand? Tap ✨ Show me.'};
 box.hidden=!x;if(!x)return;if($('lI').textContent!==x.i)$('lI').textContent=x.i;const t=rich(x.t);if(box.t!==t){box.t=t;$('lT').innerHTML=t}const n=rich(x.n||'');if(box.n!==n){box.n=n;$('lN').innerHTML=n}
 box.lastElementChild.hidden=f===null;if(f!==null)box.lastElementChild.firstElementChild.style.width=clamp(f*100,0,100)+'%';if($('help'))$('help').classList.toggle('glow',G.idle>30);
}
const aimWord=(s,p)=>{const d=wrap(S.toward(s,p).to-s.h),up=Math.abs(wrap(S.toward(s,p).to-(s.tw||s.wind).from))<S.NOGO;return up?'It’s upwind. Zigzag to get there!':Math.abs(d)<10?'Right on target!':Math.abs(d)>150?'It’s behind you. Turn around!':d>0?'Turn right to face it.':'Turn left to face it.'};
function glow(){const g=G.st.glow,m={sheet:['sheetBox'],steer:['left','right'],chart:['chartBtn'],reef:G.s.reef&&/^(calm|last)$/.test(G.st.id)?['moreBtn']:['reefBtn']};for(const i of['sheetBox','left','right','chartBtn','reefBtn','moreBtn'])$(i).classList.toggle('glow',!!(g&&m[g].includes(i)))}
// what the steps can ask for
G.hoist=()=>{G.raise=1;$('cA').innerHTML='<p>Heave! Ho!</p>'};
G.fast=()=>{if(G.s.mode==='ocean')G.s.warp=7200};G.slow=()=>{G.s.warp=1};
const hourOf=s=>((s.t+(s.mode==='bay'?0:s.lon*240))/3600%24+24)%24;
G.see=()=>{const h=hourOf(G.s);if(h>4&&h<20.5)G.s.t+=(21-h)*3600};G.day=()=>{const h=hourOf(G.s);G.s.t+=((10-h+24)%24)*3600;view({yaw:.95,pitch:.13,dist:25})};G.noon=()=>{const h=hourOf(G.s);G.s.t+=((12-h+24)%24)*3600;G.s.warp=1;view({yaw:2.6,pitch:.12,dist:22})};
G.setGoal=p=>{G.goal=p;drawChart()};
G.takeSight=a=>{G.sight=a;if(G.s.dr){G.s.dr.lat=G.s.lat;G.s.dr.err*=.5}};G.takeLon=()=>{G.lonOK=true;if(G.s.dr){G.s.dr.lon=G.s.lon;G.s.dr.err=6}};
G.bearing=i=>{const list=G.m.sights.filter(t=>!G.bear.some(b=>b.name===t.name)),look=W.looking().b;let t=null;if(i!==undefined&&typeof i==='number')t=list[0];else t=list.find(t=>Math.abs(wrap(S.toward(G.s,t).to-look))<7);
 if(!t){const used=G.m.sights.find(t=>Math.abs(wrap(S.toward(G.s,t).to-look))<7);toast(used?'You used that one. Find another!':'Put a landmark in the circle first');beep(300,.15);return}
 const b=S.toward(G.s,t).to;W.aim(b,2);G.bear.push({name:t.name,x:t.x,y:t.y,b});beep(880,.12);toast(`${t.name}: ${num(b)}°`);if(G.bear.length>1)$('cross').hidden=true};

function win(){
 const m=G.m,s=G.s;G.done=true;store.set(FKEY,null);tune([523,659,784,1047]);W.act('Jump');G.stars=1+(G.helps<=1?1:0);const days=G.days?`<p class="tell mid">⏱️ ${G.days.toFixed(0)} days at sea${G.way==='straight'?'. The trade wind way, south first, is about a day faster. Try it next time!':G.way==='south'?'. You used the trade winds, just like the old sailing ships!':'.'}</p>`:'';
 const extra=G.days?' Columbus took about five weeks in 1492. Today, sailboats take about three.':'';
 setTimeout(()=>{if(!G.done||G.m!==m)return;const [q,o,why]=m.ask,opts=L.shuffle(o);sheet(`<h2>${m.icon} ${m.name}: done!</h2><p>${rich(G.line)}${m.id==='atlantic'?extra:''}</p>${days}<p><b>One more star! ${q}</b></p><div class="opts">${opts.map((x,i)=>`<button class="btn" data-a="${i}">${x}</button>`).join('')}</div>`,1);
  $('sheetM').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const ok=opts[b.dataset.a]===o[0];if(ok)G.stars++;tune(ok?[784,1047]:[300,240]);finish(ok,why)})},TEST?0:900);
}
function finish(ok,why){const m=G.m,was=stars(m.id);P.done[m.id]=Math.max(was,G.stars);save();const i=L.MISSIONS.indexOf(m),n=L.MISSIONS[i+1];
 sheet(`<div class="stars">${starT(G.stars)}</div><h2>${G.stars===3?'Perfect voyage!':'Great sailing!'}</h2><p class="tell ${ok?'good':'mid'}">${ok?'Right! ':'Good try! '}${rich(why)}</p><p style="font-size:15px">⭐ Finish · ⭐ Use “Show me” no more than once · ⭐ Answer the question</p><div class="more">${n?`<button class="btn y" id="nx">Next: ${n.name}</button>`:''}<button class="btn" id="ag">🔁 Again</button><button class="btn back" id="hm">← Ocean Lab</button></div>`,1);
 if(n)$('nx').onclick=()=>{shut();home();n.free?launch(n):brief(n)};$('ag').onclick=()=>{shut();start(m)};$('hm').onclick=()=>{shut();home()}}
function menu(){const m=G.m;sheet(`<h2>Taking a break</h2>${m.free?'':`<ol class="fp">${m.steps.map((x,i)=>`<li class="${i<G.step?'d':i===G.step?'n':''}"><span>${i<G.step?'✅':i===G.step?'👉':i+1}</span>${x.t}</li>`).join('')}</ol>`}
 <label class="sw"><input type="checkbox" id="oR" ${P.read?'checked':''}><span>🔈 Read every step out loud</span></label><label class="sw"><input type="checkbox" id="oM" ${P.mute?'':'checked'}><span>🔊 Sound</span></label><label class="sw"><input type="checkbox" id="oN" ${W.show.nogo?'checked':''}><span>🔴 Show the no-go zone on the water</span></label>
 <div class="more"><button class="btn y" id="x">▶ Keep sailing</button><button class="btn" id="ag">🔁 Start over</button><button class="btn" id="wd">📖 Words</button><button class="btn back" id="hm">← Ocean Lab</button></div>`);
 $('oR').onchange=e=>{P.read=e.target.checked;save();if(!P.read)try{speechSynthesis.cancel()}catch(x){}};$('oM').onchange=e=>{P.mute=!e.target.checked;save();audio()};$('oN').onchange=e=>{W.show.nogo=e.target.checked};$('x').onclick=shut;$('wd').onclick=()=>words();$('ag').onclick=()=>{shut();m.free?(home(),launch(m)):start(m)};$('hm').onclick=()=>{keep();shut();home()};if(m.wild){$('ag').remove();$('wd').textContent='📖 My journal';$('wd').onclick=()=>X.journal();$('hm').textContent='← Explorer Mode';$('hm').onclick=()=>{keep();shut();home();X.places()}}}
$('menuBtn').onclick=menu;NAV.corner(()=>X.on?X.camera(false):G.chart&&!(G.st&&G.st.chart)?openChart(false):menu(),true);$('readBtn').onclick=()=>speak((G.line?G.line+' ':'')+G.say);
function keep(){const s=G.s;if(!G.m||G.done||G.m.wild||s.mode!=='ocean'&&!G.layName)return;const f={id:G.m.id,s};for(const k of['step','helps','goal','bear','found','sight','lonOK','layName','way','days','landName','line','port','left'])f[k]=G[k];f.track=G.track.slice(-240);store.set(FKEY,JSON.stringify(f))}

// ---------- Controls ----------
const held={};
function took(){const s=G.s;G.idle=0;if(X)X.target=null;if(s.helm==='route'&&s.mode==='ocean'&&G.m.big)toast('You have the helm!');if(s.helm!=='hand'){s.helm='hand';s.route=[]}}
function turn(d,on){held[d]=on;if(on){audio();took()}}
for(const[id,d]of[['left',-1],['right',1]]){const b=$(id);b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(x){}turn(d,true)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>turn(d,false));b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)turn(d,true)});b.addEventListener('keyup',()=>turn(d,false));b.addEventListener('blur',()=>turn(d,false))}
const setSheet=v=>{const s=G.s;if(s.crew){s.crew=false;toast('You’re trimming now')}s.sheet=clamp(v,S.IN,S.TOP);G.idle=0};
$('sheet').oninput=e=>{audio();setSheet(S.TOP-(S.TOP-S.IN)*e.target.value/100)};
$('reefBtn').onclick=()=>{const s=G.s;audio();G.idle=0;if(s.reef>=2){toast('That’s the smallest sail');return}s.reef++;beep(420,.12);toast(s.reef===1?'First reef is in':'Second reef is in');glow()};
$('moreBtn').onclick=()=>{const s=G.s;audio();G.idle=0;if(s.up<.5){G.raise=1;return}if(!s.reef){toast('Full sail already');return}s.reef--;beep(620,.12);toast(s.reef?'One reef out':'Full sail!');glow()};
$('crewBtn').onclick=()=>{const s=G.s;s.crew=!s.crew;beep(560,.08);toast(s.crew?'Captain Waffle trims the sail':'You trim the sail')};
$('viewBtn').onclick=()=>{const v=W.view,o=['chase','deck','top'],n=o[(o.indexOf(v.mode)+1)%3];beep(700,.05);v.mode=n;v.deck=v.tilt=0;toast({chase:'Behind the boat',deck:'At the bow',top:'From the sky'}[n],1200)};
const warps=()=>G.s.mode==='bay'?[1,2,4,8]:[1,8,900,3600,7200,14400];
function speed(d){const s=G.s,a=warps();let i=a.findIndex(x=>x>=s.warp);if(i<0)i=a.length-1;s.warp=a[clamp(i+d,0,a.length-1)];beep(d>0?780:520,.05)}
$('faster').onclick=()=>speed(1);$('slower').onclick=()=>speed(-1);
addEventListener('keydown',e=>{if(G.screen==='play'&&$('modal').hidden&&W.view.mode==='cam'){const k=e.key,d=innerHeight*.05;if(k==='ArrowLeft')X.drag(d,0);else if(k==='ArrowRight')X.drag(-d,0);else if(k==='ArrowUp')X.drag(0,d);else if(k==='ArrowDown')X.drag(0,-d);else if(k==='+'||k==='=')X.zoom(.88);else if(k==='-')X.zoom(1.14);else if(k===' '||k==='Enter'){if(e.target.tagName!=='BUTTON')X.snap();else return}else if(k==='Escape')X.camera(false);else return;e.preventDefault();return}if(G.screen!=='play'||!$('modal').hidden){if(e.key==='Escape'&&!$('modal').hidden&&!G.sticky)shut();return}if(e.target.tagName==='INPUT'&&/^Arrow/.test(e.key))return;const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')turn(-1,true);else if(k==='arrowright'||k==='d')turn(1,true);else if(k==='arrowup'||k==='w')setSheet(G.s.sheet-3);else if(k==='arrowdown'||k==='s')setSheet(G.s.sheet+3);else if(G.m.wild&&(k==='c'||k==='m'))$('camBtn').click();else if(k==='c'||k==='m')$('chartBtn').click();else if(k==='v')$('viewBtn').click();else if(k==='.')speed(1);else if(k===',')speed(-1);else if(k==='escape')G.chart?openChart(false):menu();else return;if(/^arrow/.test(k))e.preventDefault()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')turn(-1,false);if(k==='arrowright'||k==='d')turn(1,false)});addEventListener('blur',()=>{held[-1]=held[1]=false});
// drag to look, pinch or scroll to zoom
const pts=new Map();let pinch=0;const gl=$('gl');
gl.addEventListener('pointerdown',e=>{audio();pts.set(e.pointerId,[e.clientX,e.clientY]);try{gl.setPointerCapture(e.pointerId)}catch(x){}});
gl.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1],v=W.view;G.turnTo=0;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&v.mode==='cam')X.zoom(pinch/d);else if(pinch)v.dist=clamp(v.dist*pinch/d,9,60);pinch=d;return}if(v.mode==='cam')X.drag(dx,dy);else if(v.mode==='deck'){v.deck-=dx*.0042;v.tilt=clamp(v.tilt+dy*.0042,-.5,1.45);v.star=v.star?2:0}else{v.yaw-=dx*.006;v.pitch=clamp(v.pitch+dy*.005,.03,1.3)}});
for(const n of['pointerup','pointercancel'])gl.addEventListener(n,e=>{pts.delete(e.pointerId);pinch=0});gl.addEventListener('wheel',e=>{e.preventDefault();if(W.view.mode==='cam'){X.zoom(Math.exp(e.deltaY*.0012));return}W.view.dist=clamp(W.view.dist*(1+e.deltaY*.001),9,60)},{passive:false});

// ---------- The round dial: compass, wind, sail and path in one picture ----------
const D=$('dial'),dx=D.getContext('2d'),C=168;
function dial(){
 const s=G.s,w=s.tw||s.wind,g=dx;g.clearRect(0,0,336,336);g.save();g.translate(C,C);const at=(a,r)=>[Math.sin((a-s.h)*R)*r,-Math.cos((a-s.h)*R)*r];
 g.beginPath();g.arc(0,0,164,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=5;g.strokeStyle='#130d2b';g.stroke();g.beginPath();g.arc(0,0,126,0,7);g.fillStyle='#4db5f2';g.fill();
 const a0=(w.from-s.h-S.NOGO-90)*R,a1=(w.from-s.h+S.NOGO-90)*R;if(!s.row){g.beginPath();g.moveTo(0,0);g.arc(0,0,126,a0,a1);g.closePath();g.fillStyle='#ff5d6ecc';g.fill()}g.beginPath();g.arc(0,0,126,0,7);g.lineWidth=4;g.strokeStyle='#130d2b';g.stroke();
 g.textAlign='center';g.textBaseline='middle';for(let a=0;a<360;a+=15){const big=a%90===0,[x,y]=at(a,145);if(a%45===0){g.fillStyle=a?'#130d2b':'#e63946';g.font=(big?'700 28px':'700 17px')+' "Comic Neue",sans-serif';g.fillText(S.ds(a),x,y)}else{const p=at(a,130),q=at(a,140);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.lineWidth=2.5;g.stroke()}}
 // wind: a fat white arrow that blows onto the boat
 {const[x,y]=at(w.from,118),[p,q]=at(w.from,72);arrow(g,x,y,p,q,'#fff',9,20)}
 if(s.cw&&s.cw.kn>.25){const[x,y]=at(s.cw.to+180,60),[p,q]=at(s.cw.to,60),k=.5;g.globalAlpha=.9;arrow(g,x*k,y*k+62,p*k,q*k+62,'#7dffe0',6,13);g.globalAlpha=1}
 if(s.sog>.4&&(G.m&&G.m.flow||Math.abs(wrap(s.cog-s.h))>7)){const[x,y]=at(s.cog,118);arrow(g,0,0,x,y,'#1fd07a',6,16)}
 // the boat from above, pointing up
 g.lineJoin='round';g.beginPath();g.moveTo(0,-50);g.bezierCurveTo(24,-22,22,26,15,46);g.lineTo(-15,46);g.bezierCurveTo(-22,26,-24,-22,0,-50);g.fillStyle='#f3d9a4';g.fill();g.lineWidth=5;g.strokeStyle='#130d2b';g.stroke();
 if(s.up>.1){const b=(s.boom||0)*R,Lb=58,ex=Math.sin(b)*Lb,ey=-14+Math.cos(b)*Lb,sg=Math.sign(s.boom)||1,full=(1-(s.luff||0)),wv=(s.luff||0)*Math.sin(performance.now()/60)*9;g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(ex/2+Math.cos(b)*sg*17*full+wv,(ey-14)/2-Math.sin(b)*sg*17*full,ex,ey);g.lineWidth=11;g.strokeStyle='#130d2b';g.stroke();g.lineWidth=5.5;g.strokeStyle=s.luff>.4?'#ffb4af':'#fff';g.stroke()}
 if(G.mark&&(!st_hide())){const a=S.toward(s,G.mark).to,[x,y]=at(a,145);g.beginPath();g.arc(x,y,13,0,7);g.fillStyle='#ffd93d';g.fill();g.lineWidth=4;g.strokeStyle='#130d2b';g.stroke();g.fillStyle='#130d2b';g.font='700 17px sans-serif';g.fillText('⚑',x,y+1)}
 if(s.helm==='course'&&Math.abs(wrap(s.want-s.h))>3){const[x,y]=at(s.want,112);g.beginPath();g.arc(x,y,8,0,7);g.fillStyle='#130d2b';g.fill()}
 g.beginPath();g.moveTo(-11,-166);g.lineTo(11,-166);g.lineTo(0,-146);g.closePath();g.fillStyle='#130d2b';g.fill();g.restore();
}
function arrow(g,x,y,p,q,c,w,h){const a=Math.atan2(q-y,p-x),bx=p-Math.cos(a)*h,by=q-Math.sin(a)*h;for(const[k,e]of[['#130d2b',5],[c,0]]){g.beginPath();g.moveTo(x,y);g.lineTo(bx,by);g.lineWidth=w+e;g.strokeStyle=k;g.lineCap='round';g.stroke();g.beginPath();g.moveTo(p,q);g.lineTo(bx-Math.sin(a)*h*.75,by+Math.cos(a)*h*.75);g.lineTo(bx+Math.sin(a)*h*.75,by-Math.cos(a)*h*.75);g.closePath();g.lineJoin='round';if(e){g.lineWidth=e;g.strokeStyle=k;g.stroke()}g.fillStyle=k;g.fill()}}
const st_hide=()=>G.st&&G.st.hideFar;
let turning=false;const dialTo=e=>{const r=D.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(Math.hypot(x,y)<r.width*.1)return;const s=G.s;took();s.helm='course';s.want=norm(s.h+Math.atan2(x,-y)/R);D.base=s.h};
D.addEventListener('pointerdown',e=>{audio();turning=true;dialTo(e);beep(600,.05)});D.addEventListener('pointermove',e=>{if(turning&&e.pressure>0)dialTo(e)});for(const n of['pointerup','pointercancel','pointerleave'])D.addEventListener(n,()=>turning=false);

// ---------- Numbers ----------
function hud(){
 const s=G.s,w=s.tw||s.wind,t=S.trim(s),bay=s.mode==='bay',f=S.force12(w.kn),c=[['Speed',(Math.max(0,s.u)/KN).toFixed(1)+' knots'],['Heading',num(s.h)%360+'° '+S.ds(Math.round(s.h/45)*45)],['Wind',num(w.kn)+' kn '+S.ds(Math.round(w.from/45)*45)]];
 c.push(['Waves',(s.waves||0).toFixed(1)+' m'],bay?['Lean',num(Math.abs(s.heel))+'°']:['Day',Math.floor(S.days(s))+1]);
 const h=c.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');if($('nums').h!==h){$('nums').h=h;$('nums').innerHTML=h}
 const pc=Math.round((S.TOP-s.sheet)/(S.TOP-S.IN)*100);if(document.activeElement!==$('sheet')||s.crew)$('sheet').value=pc;$('sheet').style.setProperty('--p',pc+'%');
 const tt={down:'Sail is down',nogo:'🔴 No-go zone',flap:'🏳️ Flapping: pull in',tight:'😣 Too tight: let out',good:'👍 Just right'}[t.k];if($('trimT').textContent!==tt)$('trimT').textContent=tt;
 const sl='Sail: '+(s.up<.1?'down':['full','1 reef in','2 reefs in'][s.reef]);if($('sailT').textContent!==sl)$('sailT').textContent=sl;const cb=s.crew?'✨ Auto-trim':'✋ I trim';if($('crewBtn').textContent!==cb)$('crewBtn').textContent=cb;
 $('wx').textContent=s.warp<60?s.warp+'×':s.warp<3600?'Fast':s.warp<7200?'Faster':s.warp<14400?'Zoom':'Zoom!!';const hr=hourOf(s),hh=Math.floor(hr);$('clock').textContent=`${(hh+11)%12+1}:${String(Math.floor(hr%1*60)).padStart(2,'0')} ${hh<12?'am':'pm'}`;
}
let labs={};
function label(id,t,p,c=''){let e=labs[id];if(!p||!p.on||p.x<-80||p.x>innerWidth+80||p.y<-20||p.y>innerHeight+20){if(e)e.hidden=true;return}if(!e){e=labs[id]=document.createElement('div');e.className='lb '+c;$('labels').append(e)}e.hidden=false;if(e.textContent!==t)e.textContent=t;e.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`;e.live=1}
function labels(){
 const s=G.s,st=G.st;for(const k in labs)labs[k].live=0;if(G.screen==='play'&&!G.chart){
  if(s.mode==='bay'&&G.mark){const d=S.toward(s,G.mark).m;if(d>9&&(!st.hideFar||d<st.hideFar))label('mark',`${G.mark.name} · ${L.far(d)}`,W.project(G.mark.x-s.x,7,-(G.mark.y-s.y)),'big')}
  if(st.parts){label('bow','Bow (front)',W.local(0,2.4,-5.4));label('st','Stern (back)',W.local(0,2.2,5.2));label('po','Port (left)',W.local(-2.6,1.2,.6));label('sb','Starboard (right)',W.local(2.6,1.2,.6));label('ma','Mast',W.local(0,9,-1.9))}
  if(s.mode==='ocean'&&W.shore.near<44){const g=G.goal||G.mark;if(g&&g.lat!==undefined&&g.name){const d=S.toward(s,g),p=d.m<60*NM&&W.coastDir(norm(d.to),W.farCity&&W.farCity.on?92:46);if(p){const n=Math.max(1,Math.round(d.m/NM)),e=Math.min(120,innerWidth*.32);p.x=clamp(p.x,e,innerWidth-e);label('mark',`${g.name} · ${n} sea mile${n>1?'s':''}`,p,'big')}}}
  if(W.show.dipper&&W.dark>.3){label('pol','⭐ North Star',lift(W.sky(W.star(s,W.POLE)),-24),'star');const c=W.star(s,W.DIPPER[3]);label('dip','Big Dipper',lift(W.sky(c),c.y>0?30:9999),'star')}
  if(G.m.lost&&!G.found)for(const t of G.m.sights)label(t.name,t.name,W.project(t.x-s.x,30,-(t.y-s.y)));
  if(W.show.nogo&&W.view.mode==='top'){const a=(s.tw||s.wind).from*R;label('ng','No-go zone',W.project(Math.sin(a)*17,1,-Math.cos(a)*17))}
 }for(const k in labs)if(!labs[k].live)labs[k].hidden=true}
const lift=(p,d)=>({...p,y:p.y+d});

// ---------- The chart ----------
const cv=$('cv'),cx=cv.getContext('2d'),merc=a=>Math.log(Math.tan(Math.PI/4+clamp(a,-82,82)*R/2))/R,unm=y=>(2*Math.atan(Math.exp(y*R))-Math.PI/2)/R;cv.v={x:0,y:0,k:1};
function openChart(on){G.chart=on;$('chart').hidden=!on;$('chartBtn').classList.toggle('on',on);if(on){size2();if(!cv.ok)fit();drawChart()}else if(G.s)G.idle=0}
$('chartBtn').onclick=()=>{audio();beep(700,.05);openChart(!G.chart);if(G.st.glow==='chart')$('chartBtn').classList.toggle('glow',!G.chart)};
function size2(){const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}cv.d=d;cv.w=w;cv.hh=h}
const pos=p=>G.s.mode==='bay'?[p.x,p.y]:[p.lon,merc(p.lat)],px=(X,Y)=>[(X-cv.v.x)*cv.v.k+cv.w/2,-(Y-cv.v.y)*cv.v.k+cv.hh/2],un=(x,y)=>[(x-cv.w/2)/cv.v.k+cv.v.x,-(y-cv.hh/2)/cv.v.k+cv.v.y];
const seen=()=>{const s=G.s;return s.dr&&!G.gps?s.dr:s}; // where the chart THINKS we are
function fit(){const s=G.s,P=[pos(seen())];if(s.mode==='bay')for(const o of G.lay)if(!o.shore&&o.kind!=='city'&&Math.hypot(o.x,o.y)<(G.lay.wide||950))P.push([o.x-(o.r||20),o.y-(o.r||20)],[o.x+(o.r||20),o.y+(o.r||20)]);else{if(G.mark)P.push(pos(G.mark));for(const r of s.route)P.push(pos(r));if(G.m.big)P.push([-82,merc(8)],[-6,merc(48)]);if(P.length<2)P.push([P[0][0]-22,P[0][1]-15],[P[0][0]+22,P[0][1]+15])}
 const a=P.map(p=>p[0]),b=P.map(p=>p[1]),x0=Math.min(...a),x1=Math.max(...a),y0=Math.min(...b),y1=Math.max(...b);cv.v={x:(x0+x1)/2,y:(y0+y1)/2,k:Math.min((cv.w-40)/Math.max(1e-3,x1-x0),(cv.hh-50)/Math.max(1e-3,y1-y0))};cv.ok=true}
function drawChart(){
 if(!G.chart||!G.s)return;size2();const s=G.s,g=cx,v=cv.v,bay=s.mode==='bay',w=cv.w,h=cv.hh,now=performance.now()/1000;g.setTransform(cv.d,0,0,cv.d,0,0);g.fillStyle='#bfe6f7';g.fillRect(0,0,w,h);g.font='700 13px "Comic Neue",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const text=(t,x,y,c='#130d2b',f)=>{if(f)g.font=f;g.lineWidth=4;g.strokeStyle='#ffffffd9';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);if(f)g.font='700 13px "Comic Neue",sans-serif'};
 const line=(P,c,lw,dash=[])=>{g.beginPath();P.forEach((p,i)=>{const q=px(...p);i?g.lineTo(...q):g.moveTo(...q)});g.setLineDash(dash);g.lineWidth=lw;g.strokeStyle=c;g.stroke();g.setLineDash([])};
 const[X0,Y1]=un(0,0),[X1,Y0]=un(w,h);
 if(bay){for(let a=Math.ceil(X0/100)*100;a<X1;a+=100)line([[a,Y0],[a,Y1]],'#8fc9e6',a?1:2);for(let b=Math.ceil(Y0/100)*100;b<Y1;b+=100)line([[X0,b],[X1,b]],'#8fc9e6',b?1:2);
  for(const[lw,c]of[[Math.max(6,60*v.k),'#d9f3ee'],[2.5,'#130d2b']])for(const o of G.lay)if(o.shore){g.beginPath();o.shore.forEach((p,i)=>{const q=px(...p);i?g.lineTo(...q):g.moveTo(...q)});g.closePath();g.lineWidth=lw;g.strokeStyle=c;g.stroke();if(lw===2.5){g.fillStyle='#f3e6c8';g.fill()}}
  for(const o of G.lay)if(o.r)for(const[k,c]of[[1.35,'#d9f3ee'],[1,'#ffe3a0'],[.7,'#7fce74']]){const f=W.coast(o);g.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.2832,q=px(o.x+Math.cos(a)*f(a)*k,o.y+Math.sin(a)*f(a)*k);i?g.lineTo(...q):g.moveTo(...q)}g.fillStyle=c;g.fill();if(k===1){g.lineWidth=2.5;g.strokeStyle='#130d2b';g.stroke()}}
  for(const o of G.lay){const[x,y]=px(o.x,o.y);if(o.kind==='buoy'){g.beginPath();g.arc(x,y,8,0,7);g.fillStyle=o.color;g.fill();g.lineWidth=2.5;g.strokeStyle='#130d2b';g.stroke()}if(o.kind==='rocks')text('✱',x,y,'#7a4a24','700 26px sans-serif');if(o.kind==='dock'){g.fillStyle='#a5682f';g.fillRect(x-3,y-13*v.k,6,26*v.k)}if(o.name)text(o.name,x,y+(o.r||0)*v.k*.2+4,'#130d2b','700 15px "Comic Neue",sans-serif')}
  for(const t of(G.m.sights||[])){const[x,y]=px(t.x,t.y);text({Lighthouse:'🗼',Windmill:'🎡',Church:'⛪'}[t.name],x,y,'#130d2b','20px sans-serif');text(t.name,x,y+20)}
  if(G.m.flow)for(let a=-2;a<5;a++)for(let b=0;b<5;b++){const[x,y]=px(a*110-20+(now*14%60),60+b*95);arrow(g,x-13,y,x+13,y,'#25b7a5',3,8)}
 }else{
  const st=v.k>14?5:v.k>5?10:20;for(let a=Math.ceil(X0/st)*st;a<X1;a+=st){line([[a,Y0],[a,Y1]],'#93cbe6',1);const l=wrap(a),[x]=px(a,0);text(l===0?'0°':`${Math.abs(l)}°${l<0?'W':'E'}`,x,h-10,'#38507a')}for(let b=-80;b<=80;b+=st){const m=merc(b);if(m<Y0||m>Y1)continue;line([[X0,m],[X1,m]],b?'#93cbe6':'#e63946',b?1:2.5);const[,y]=px(0,m);text(b?`${Math.abs(b)}°${b>0?'N':'S'}`:'Equator',b?22:32,y,'#38507a')}
  for(const off of[-360,0,360])for(const l of MAP.LAND){if(l.box[2]+off<X0||l.box[0]+off>X1||(l.box[2]-l.box[0])*v.k<1.2)continue;const y0=merc(l.box[1]),y1=merc(l.box[3]);if(y1<Y0||y0>Y1)continue;g.beginPath();l.m=l.m||l.p.map(p=>[p[0],merc(p[1])]);for(let i=0;i<l.m.length;i++){const q=px(l.m[i][0]+off,l.m[i][1]);i?g.lineTo(...q):g.moveTo(...q)}g.closePath();g.fillStyle='#f6dfa0';g.fill();g.lineWidth=1.6;g.strokeStyle='#130d2b';g.stroke()}
  // currents in teal, the Gulf Stream in orange, winds in white
  const gap=56;if(G.m.id!=='stars'){g.globalAlpha=.85;line(S.GULF.map(p=>[p[1],merc(p[0])]),'#ff8a3d99',9);g.globalAlpha=1}
  for(let y=gap*.6;y<h;y+=gap)for(let x=gap*.7;x<w;x+=gap*1.25){const[X,Y]=un(x,y),la=unm(Y),lo=wrap(X);if(Math.abs(la)>72||MAP.onLand(la,lo)||L.PLACES.some(p=>{const q=px(p[2],merc(p[1]));return Math.abs(q[0]-x)<58&&Math.abs(q[1]-10-y)<19}))continue;const b=S.belt(la),k=Math.hypot(...b),a=Math.atan2(b[0],b[1]),n=5+k*.75,ph=((now*.35+x*.01)%1-.5)*8;const sx=Math.sin(a),sy=-Math.cos(a);if(k<6){text('~',x,y,'#6d8fb5');continue}arrow(g,x-sx*n+sx*ph,y-sy*n+sy*ph,x+sx*n+sx*ph,y+sy*n+sy*ph,k>14?'#fff':'#e3eefc',3,8)}
  if(G.m.id!=='stars'){const z=(la,t)=>{const[,y]=px(0,merc(la));if(y>10&&y<h-20)text(t,w-86,y,'#1552b8','400 17px Bangers')};z(43,'West winds');z(17,'Trade winds');z(3,'Doldrums');z(-17,'Trade winds');z(-45,'West winds');const[gxx,gy]=px(-66,merc(38.5));text('Gulf Stream',gxx,gy-14,'#c2500a')}
  for(const p of L.PLACES){const[x,y]=px(p[2],merc(p[1]));if(x<0||x>w||y<0||y>h||G.mark&&G.mark.name===p[0])continue;g.beginPath();g.arc(x,y,4,0,7);g.fillStyle='#e63946';g.fill();g.lineWidth=2;g.strokeStyle='#130d2b';g.stroke();if(v.k>3)text(p[0],x,y-13)}
 }
 const lost=G.m.lost&&!G.found,me=seen();
 for(const b of G.bear){const a=(b.b+180)*R;line([[b.x,b.y],[b.x+Math.sin(a)*900,b.y+Math.cos(a)*900]],'#8a2be2',3,[9,6])}
 if(G.track.length>1)line(G.track.map(p=>bay?p:[p[1],merc(p[0])]),'#e63946',2.5,[2,6]);
 if(s.route.length&&!lost)line([pos(me),...s.route.map(pos)],'#130d2b',2.5,[8,7]);
 const flag=(p,t)=>{const[x,y]=px(...pos(p));g.beginPath();g.moveTo(x,y);g.lineTo(x,y-26);g.lineWidth=3;g.strokeStyle='#130d2b';g.stroke();g.beginPath();g.moveTo(x,y-27);g.lineTo(x+17,y-20);g.lineTo(x,y-13);g.closePath();g.fillStyle='#e63946';g.fill();g.stroke();if(t)text(t,x,y+12)};
 if(G.mark&&!lost&&!(G.st.id==='plot'))flag(G.mark,bay?'':G.mark.name);if(G.goal&&!lost){line([pos(me),pos(G.goal)],'#e63946',3);flag(G.goal,'')}
 if(!lost){const[x,y]=px(...pos(me));if(s.dr&&!G.gps&&s.dr.err>3){const r=s.dr.err/60/Math.cos(me.lat*R)*v.k;g.beginPath();g.arc(x,y,Math.max(9,r),0,7);g.fillStyle='#ffd93d66';g.fill();g.lineWidth=2;g.strokeStyle='#130d2b';g.setLineDash([4,4]);g.stroke();g.setLineDash([])}
  g.save();g.translate(x,y);g.rotate(s.h*R);g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(10,2,7,12);g.lineTo(-7,12);g.quadraticCurveTo(-10,2,0,-15);g.fillStyle='#ffd93d';g.fill();g.lineWidth=3;g.strokeStyle='#130d2b';g.stroke();g.restore()}
 // compass rose and wind
 {const X=44,Y=48;g.beginPath();g.arc(X,Y,30,0,7);g.fillStyle='#ffffffdd';g.fill();g.lineWidth=2.5;g.strokeStyle='#130d2b';g.stroke();for(const[a,t]of[[0,'N'],[90,'E'],[180,'S'],[270,'W']])text(t,X+Math.sin(a*R)*21,Y-Math.cos(a*R)*21,a?'#130d2b':'#e63946');if(bay){const f=s.tw||s.wind,a=f.from*R;arrow(g,X+Math.sin(a)*52,Y-Math.cos(a)*52,X+Math.sin(a)*12,Y-Math.cos(a)*12,'#fff',5,11)}}
 bar();
}
let barK='';
function bar(){const s=G.s,me=seen(),p=G.goal,lost=G.m.lost&&!G.found,oc=s.mode==='ocean';let t='',b='';
 if(lost)t=G.bear.length<2?'Your bearing lines will show up here.':'Tap the spot where the two lines cross.';
 else if(p){const d=S.toward({...s,...(oc?{lat:me.lat,lon:me.lon}:{})},p);t=`Bearing <b>${num(d.to)}° (${S.dir(d.to).toLowerCase()})</b><br>${L.far(d.m)} away`;b='<button class="btn y" data-c="steer">🧭 Steer this way</button><button class="btn" data-c="sail">✨ Sail me there</button>'}
 else t=oc?(s.dr&&!G.gps?`Our best guess: ${S.where(me)}.<br>${s.dr.err<3?'We know just where we are.':`We could be off by ${num(s.dr.err)} miles.`}`:`We are at ${S.where(s)}.`):'Tap the chart to pick a place.';
 if(oc&&G.m.id!=='stars'&&!lost)b+=`<button class="btn ${G.gps?'on':''}" data-c="gps">🛰️ GPS</button>`;b+='<button class="btn" data-c="x">← Sailing</button>';const k=t+b;if(k===barK)return;barK=k;$('cBar').innerHTML=`<p>${t}</p>${b}`}
$('cBar').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;audio();const c=b.dataset.c,s=G.s;if(c==='x'){openChart(false);return}
 if(c==='gps'){const n=sats().length;if(!n){sheet(`<h2>🛰️ No GPS yet</h2><p>${rich('{gps|GPS} needs satellites. Fly a satellite mission in Orbit Lab, and your own satellites will help you here!')}</p><p>For now, use the old sailors’ way: the star, the Sun and the clock.</p><div class="more"><button class="btn y" id="x">OK</button></div>`);$('x').onclick=shut;return}G.gps=!G.gps;if(G.gps&&s.dr){s.dr.lat=s.lat;s.dr.lon=s.lon;s.dr.err=0;toast('Your satellites found us!')}beep(990,.1);drawChart();return}
 const d=S.toward(s,G.goal);if(s.anchor)s.anchor=false;if(c==='steer'){s.helm='course';s.want=d.to;s.route=[];if(Math.abs(wrap(d.to-(s.tw||s.wind).from))<S.NOGO)toast('That’s upwind! You’ll need to zigzag');else toast(`Steering ${num(d.to)}°`)}else{Object.assign(s,{helm:'route',tack:0,crew:true,up:1,route:s.mode==='ocean'?plan(s,G.goal):[{...G.goal}]});toast('Captain Waffle takes over!')}openChart(false)};
const cp=new Map();let moved=0,cz=0;
cv.addEventListener('pointerdown',e=>{cp.set(e.pointerId,[e.offsetX,e.offsetY]);moved=0;cz=0;try{cv.setPointerCapture(e.pointerId)}catch(x){}});
cv.addEventListener('pointermove',e=>{const p=cp.get(e.pointerId);if(!p)return;const dx=e.offsetX-p[0],dy=e.offsetY-p[1];moved+=Math.abs(dx)+Math.abs(dy);cp.set(e.pointerId,[e.offsetX,e.offsetY]);if(cp.size===2){const[a,b]=[...cp.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(cz)zoom(d/cz);cz=d;moved=99;return}if(moved>7){cv.v.x-=dx/cv.v.k;cv.v.y+=dy/cv.v.k;drawChart()}});
cv.addEventListener('pointerup',e=>{cp.delete(e.pointerId);if(moved<=7&&!cp.size)tap(e.offsetX,e.offsetY)});cv.addEventListener('pointercancel',e=>cp.delete(e.pointerId));cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))},{passive:false});
function zoom(f){const b=G.s.mode==='bay';cv.v.k=clamp(cv.v.k*f,b?.15:1.6,b?4:160);drawChart()}$('zI').onclick=()=>zoom(1.4);$('zO').onclick=()=>zoom(1/1.4);
function tap(x,y){const s=G.s,[X,Y]=un(x,y);audio();G.idle=0;
 if(G.m.lost&&!G.found){if(G.bear.length<2){toast('First take two bearings');return}if(Math.hypot(X-s.x,Y-s.y)*cv.v.k<38||Math.hypot(X-s.x,Y-s.y)<45){G.found=true;beep(990,.15)}else{beep(260,.2);toast('Not there. Where do the lines cross?')}return}
 let p=s.mode==='bay'?{x:X,y:Y}:{lat:unm(Y),lon:wrap(X)};const snap=s.mode==='bay'?G.lay.filter(o=>o.kind==='buoy'):L.PLACES.map(a=>({name:a[0],lat:a[1],lon:a[2]}));for(const q of snap){const a=px(...pos(q));if(Math.hypot(a[0]-x,a[1]-y)<22){p=s.mode==='bay'?{x:q.x,y:q.y}:{lat:q.lat,lon:q.lon,name:q.name,r:20*NM};break}}
 beep(700,.08);G.goal=p;drawChart()}

// ---------- The sextant: slide the star down to the edge of the sea ----------
G.sextant=()=>{const s=G.s;if(W.dark<.2&&!TEST){G.see();toast('Waiting for the stars…')}s.warp=1;let arm=0,t0=performance.now(),run=true;const alt=s.lat;
 sheet(`<h2>📐 The sextant</h2><p>Slide until the {star} just touches the edge of the sea.</p><canvas id="sx" width="800" height="600" aria-label="View through the sextant"></canvas><input type="range" id="ar" min="0" max="90" step="0.1" value="0" aria-label="Angle"><div class="more"><button class="btn" id="dn">−</button><button class="btn" id="up">+</button><button class="btn y" id="ok" style="flex:1">✅ Read the angle</button><button class="btn back" id="x">← Sailing</button></div><p class="tell mid" id="sm">Angle: 0.0°</p>`.replace('{star}','<b>⭐ North Star</b>'),1,()=>{run=false;live()});
 const c=$('sx'),g=c.getContext('2d'),set=v=>{arm=clamp(v,0,90);$('ar').value=arm;$('sm').className='tell mid';$('sm').textContent=`Angle: ${arm.toFixed(1)}°`};$('ar').oninput=e=>set(+e.target.value);$('dn').onclick=()=>set(arm-.3);$('up').onclick=()=>set(arm+.3);$('x').onclick=shut;
 let dy=null;c.onpointerdown=e=>{dy=e.clientY;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(dy!==null){set(arm+(e.clientY-dy)*.07);dy=e.clientY}};c.onpointerup=()=>dy=null;
 $('ok').onclick=()=>{if(Math.abs(arm-alt)<.75){beep(990,.15);tune([784,1047]);G.takeSight(arm);shut()}else{beep(260,.2);$('sm').className='tell bad';$('sm').textContent=arm<alt?`The star is still above the sea. Slide more.`:'Too far! The star went under the sea. Slide back a little.'}};
 const rs=Array.from({length:70},(_,i)=>[(i*197)%800,(i*131)%900,1+(i%3)]);(function draw(){if(!run)return;const sw=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin((performance.now()-t0)/900)*5,H=430+sw,y=H-(alt-arm)*17;g.fillStyle='#120f45';g.fillRect(0,0,800,600);const q=g.createLinearGradient(0,150,0,H);q.addColorStop(0,'#120f45');q.addColorStop(1,'#3c4fa8');g.fillStyle=q;g.fillRect(0,0,800,H);
  g.fillStyle='#fff';for(const[x,b,r]of rs){const Y=((b+arm*17)%900+900)%900-150+sw;if(Y<H)g.fillRect(x,Y,r,r)}g.fillStyle='#0a2f78';g.fillRect(0,H,800,200);g.strokeStyle='#7fb6ff';g.lineWidth=5;g.beginPath();g.moveTo(0,H);g.lineTo(800,H);g.stroke();
  g.setLineDash([10,10]);g.strokeStyle='#ffffff55';g.lineWidth=3;g.beginPath();g.moveTo(400,0);g.lineTo(400,H);g.stroke();g.setLineDash([]);const near=Math.abs(arm-alt)<.75;const yy=clamp(y,34,585);g.save();g.translate(400,yy);g.fillStyle=near?'#7dffb0':'#ffe98a';g.strokeStyle='#130d2b';g.lineWidth=4;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?12:28;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.closePath();g.fill();g.stroke();g.restore();if(y<34){g.fillStyle='#ffe98a';g.font='700 30px "Comic Neue",sans-serif';g.textAlign='center';g.fillText('↓ slide it down',400,96)}
  g.beginPath();g.rect(0,0,800,600);g.moveTo(692,300);g.arc(400,300,292,0,2*Math.PI,true);g.closePath();g.fillStyle='#130d2b';g.fill();$('ar').style.setProperty('--p',arm/.9+'%');g.save();g.translate(130,520);g.fillStyle='#fff';g.strokeStyle='#ffd93d';g.lineWidth=7;g.beginPath();g.moveTo(-92,36);g.lineTo(-92+110,36);g.moveTo(-92,36);g.lineTo(-92+Math.cos(arm*R)*110,36-Math.sin(arm*R)*110);g.stroke();g.font='700 34px "Comic Neue",sans-serif';g.textAlign='left';g.fillText(arm.toFixed(1)+'°',-88,74);g.restore();requestAnimationFrame(draw)})()};

// ---------- Sailor's School ----------
function school(){G.redo=null;sheet(`<h2>🎓 Sailor’s School</h2><p>Each badge has a test with ${L.COUNT} questions. Get ${L.PASS} right to earn it!</p><div class="opts">${L.LEVELS.map(l=>`<button class="btn mis ${P.badges[l.id]?'won':''}" data-l="${l.id}"><span class="i">${l.icon}</span><span><b>${l.name}${P.badges[l.id]?' ✅':''}</b><small>${l.adv?'Advanced: ':''}${l.about}</small></span><span class="s">${P.badges[l.id]?P.badges[l.id]+'/10':''}</span></button>`).join('')}</div><button class="btn back" id="x">${up()}</button>`,0,()=>G.screen==='home'&&home());$('x').onclick=shut;$('sheetM').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{audio();level(L.LEVELS.find(l=>l.id===b.dataset.l))})}
function level(l){G.redo=()=>level(l);sheet(`<h2>${l.icon} ${l.name}</h2><p>Tap a word to learn it. Then take the test.</p><div class="wl">${l.words.map(w=>`<button class="btn" data-w="${w}">${esc(L.WORDS[w][0])}</button>`).join('')}</div><div class="more"><button class="btn y" id="tk">✏️ Take the test</button><button class="btn back" id="x">← Sailor’s School</button></div>`);G.onclose=()=>{G.redo=null};$('x').onclick=school;$('tk').onclick=()=>exam(l)}
function exam(l){G.redo=null;const T=G.exam={l,q:L.makeTest(l,P.miss[l.id]||[]),i:0,res:[]};ask()
 function ask(){const q=T.q[T.i];sheet(`<div class="track">${T.q.map((x,i)=>`<i class="${i<T.i?(T.res[i]?'yes':'no'):i===T.i?'now':''}"></i>`).join('')}</div><h2 style="font-size:27px">${esc(q.q)}</h2><div class="opts">${q.opts.map((o,i)=>`<button class="btn" data-o="${i}">${esc(o)}</button>`).join('')}</div><div id="ex"></div>`,1);const rq=()=>speak(q.q+' '+q.opts.join('. '));if(P.read)rq();
  $('sheetM').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const ok=q.opts[b.dataset.o]===q.a;T.res.push(ok);tune(ok?[784,1047]:[300,240]);$('sheetM').querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;if(q.opts[x.dataset.o]===q.a)x.classList.add('yes');else if(x===b)x.classList.add('no')});$('ex').innerHTML=`<p class="tell ${ok?'good':'mid'}">${ok?'Right! ':''}${esc(q.why)}</p><div class="more" style="margin-top:10px"><button class="btn y" id="nq">${T.i<T.q.length-1?'Next question':'See my score'}</button></div>`;$('nq').onclick=()=>{T.i++;T.i<T.q.length?ask():score()};$('nq').focus({preventScroll:true})})}
 function score(){const n=T.res.filter(Boolean).length,ok=n>=L.PASS,miss=T.q.filter((q,i)=>!T.res[i]).map(q=>q.w);P.miss[l.id]=miss;if(ok)P.badges[l.id]=Math.max(P.badges[l.id]||0,n);save();tune(ok?[523,659,784,1047]:[440,494]);sheet(`<h2>${ok?`${l.icon} You earned ${l.name}!`:'So close! Try again'}</h2><p>You got <b>${n} of ${T.q.length}</b> right.${ok?'':` You need ${L.PASS}.`}</p>${miss.length?`<p>Words to look at again:</p><div class="wl">${[...new Set(miss)].map(w=>`<p class="tell mid"><b>${esc(L.WORDS[w][0])}:</b> ${esc(L.WORDS[w][2])}</p>`).join('')}</div>`:'<p>Every one right! 🌟</p>'}<div class="more"><button class="btn y" id="sc">Sailor’s School</button><button class="btn" id="ta">🔁 Try again</button></div>`,1);$('sc').onclick=school;$('ta').onclick=()=>exam(l)}}

// ---------- Land and ports ----------
const NMI=60,mercY=a=>Math.log(Math.tan(Math.PI/4+a*R/2))/R,go2=(p,to,nm)=>({lat:p.lat+Math.cos(to*R)*nm/NMI,lon:wrap(p.lon+Math.sin(to*R)*nm/NMI/Math.cos(p.lat*R))}),miles=(a,b)=>S.rhumb(a,b).nm;
// is the straight chart line from a to b all water?
function clear(a,b,step=5){const y0=mercY(a.lat),dy=mercY(b.lat)-y0,dl=wrap(b.lon-a.lon),n=Math.max(1,Math.ceil(miles(a,b)/step));for(let i=1;i<=n;i++){const y=(y0+dy*i/n)*R,la=(2*Math.atan(Math.exp(y))-Math.PI/2)/R;if(MAP.onLand(la,wrap(a.lon+dl*i/n)))return false}return true}
// the closest open water to a point (many ports sit a little way inside the coast)
function water(p,gap=5){const wet=q=>!MAP.onLand(q.lat,q.lon);for(let r=0;r<1800;r+=r<40?4:20)for(let b=0;b<360;b+=r?20:360){const q=go2(p,b,r);if(Math.abs(q.lat)<78&&wet(q)&&(!gap||[0,60,120,180,240,300].every(a=>wet(go2(q,a,gap)))))return q}return p}
// Captain Waffle's route: straight if he can, or around the land if he can't. He thinks in squares half a degree wide.
const cells={},open=(i,j)=>cells[i+','+j]??(cells[i+','+j]=[[0,0],[.16,.16],[.16,-.16],[-.16,.16],[-.16,-.16],[.23,0],[-.23,0],[0,.23],[0,-.23]].every(o=>!MAP.onLand(i/2+o[0],wrap(j/2+o[1])))),spot=c=>({lat:c[0]/2,lon:c[1]/2}),wj=j=>((j+360)%720+720)%720-360;
const roomy=(a,b)=>{const to=S.rhumb(a,b).to;return [0,-90,90].every(k=>clear(go2(a,to+k,k?4:0),go2(b,to+k,k?4:0),k?3:1))}; // a line with some space on both sides
function plan(s,goal){const end=water(goal),last={...goal,...end,r:(goal.name?8:12)*NM},from={lat:s.lat,lon:s.lon};if(clear(from,end))return[last];
 const near=p=>{let b=null,bd=1e9;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const c=[Math.round(p.lat*2)+i,wj(Math.round(p.lon*2)+j)];if(Math.abs(c[0])>148||!open(...c))continue;const q=spot(c),d=miles(p,q)+(clear(p,q,2)?0:5000);if(d<bd){bd=d;b=c}}return b},a=near(from),z=near(end);if(!a||!z)return[last];
 const key=c=>c[0]+','+c[1],g={[key(a)]:0},back={},done=new Set(),Q=[[0,a]],zs=spot(z),h=c=>S.gc(spot(c),zs).nm*1.08,push=e=>{let i=Q.push(e)-1;while(i){const u=i-1>>1;if(Q[u][0]<=Q[i][0])break;[Q[u],Q[i]]=[Q[i],Q[u]];i=u}},pop=()=>{const t=Q[0],e=Q.pop();if(Q.length){Q[0]=e;let i=0;for(;;){let k=2*i+1;if(k>=Q.length)break;if(k+1<Q.length&&Q[k+1][0]<Q[k][0])k++;if(Q[i][0]<=Q[k][0])break;[Q[k],Q[i]]=[Q[i],Q[k]];i=k}}return t};
 let ok=false;while(Q.length){const c=pop()[1],k=key(c);if(done.has(k))continue;done.add(k);if(k===key(z)){ok=true;break}const tight=(i,j)=>!open(c[0]+i,wj(c[1]+j));for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(!i&&!j)continue;const n=[c[0]+i,wj(c[1]+j)],m=key(n);if(Math.abs(n[0])>148||done.has(m)||!open(...n))continue;const by=tight(i-1,j)||tight(i+1,j)||tight(i,j-1)||tight(i,j+1);if(by&&!clear(spot(c),spot(n),1))continue;const d=g[k]+30*Math.hypot(i,j*Math.cos(c[0]/2*R))*(by?1.5:1);if(d<(g[m]??1e9)){g[m]=d;back[m]=c;push([d+h(n),n])}}}
 if(!ok)return[last];const path=[];for(let c=z;c;c=back[key(c)])path.unshift({...spot(c),r:9*NM});path.push(last);
 const out=[];let p=from,i=0;while(i<path.length){let k=i,q=1;while(i+q<path.length&&q<130&&roomy(p,path[i+q])){k=i+q;q=q<8?q+1:q+6}out.push(path[k]);p=path[k];i=k+1}return out}
// close to the port we picked? Then we made it, whoever is steering. Sailing past it counts too
function inPort(s){if(!G.m.free||G.m.wild)return null;if(G.left&&miles(s,G.left)>60)G.left=null;const g=G.goal;if(!g||!g.name)return null;const d=miles(s,g);if(G.nearOf!==g){G.nearOf=g;G.nearest=1e9}G.nearest=Math.min(G.nearest,d);return d<9||d<35&&d>G.nearest+3?g:null}
function arrive(p,lay){const s=G.s;tune([523,659,784,1047]);G.port={name:p.name,lat:p.lat,lon:p.lon};G.goal=null;L.landfall(s,G,p.name,lay);G.line=lay?'Land ho! You found a wild coast.':`Land ho! You made it to ${p.name}.`;G.say=lay?'Nobody lives on this beach. Look around, or go back out to sea.':L.CITY&&L.CITY[p.name]?L.CITY[p.name].fact:'Look around the harbor, or go back out to sea.';W.act('Wave');openChart(false);F.need(true);coach();keep()}
// in a city, the card shows its name and a fact. On a phone lying on its side there's no space, but the 🔈 button still reads it
const inCity=()=>G.m.free&&G.port&&G.s.mode==='bay'&&G.layName.startsWith('city:')&&L.CITY[G.port.name]
// slow down when the coast we want comes into view, so he can watch it rise
function landAhead(s){const h=W.shore,g=G.goal||G.mark;if(s.motor&&h.near>44)s.motor=0;const ours=g&&g.lat!==undefined&&miles(s,g)<60;if(h.near>40){if(h.near>1e8)G.ho=false;return}
 if((ours||s.helm!=='route')&&s.warp>900&&(ours||Math.abs(wrap(h.to-s.cog))<50)){s.warp=900;if(!G.ho){G.ho=true;toast('Land ho!',2600);tune([523,784]);W.act('Wave');coach();if(W.view.mode==='chase'&&!W.view.star)G.turnTo=ours?99:2.2}}}
// ease the view around so the coast is in the picture
function faceLand(dt){if(!(G.turnTo>0))return;G.turnTo-=dt;const s=G.s,v=W.view,g=G.goal||G.mark,to=g&&g.lat!==undefined&&miles(s,g)<60?S.toward(s,g).to:W.shore.to;if(W.shore.near>50||v.mode!=='chase')return;const want=wrap(to-s.h)*R+.2;v.yaw+=Math.atan2(Math.sin(want-v.yaw),Math.cos(want-v.yaw))*Math.min(1,dt*3);v.pitch+=(.1-v.pitch)*Math.min(1,dt*3)}
function depart(){const s=G.s,p=G.port;audio();let q=water(p,12);G.left=p;G.port=null;shut();start(G.m,null,{lat:q.lat,lon:q.lon});G.left=p;for(const k of['t','t0','water','wx','sw'])if(s[k]!=null)G.s[k]=s[k];toast(`Goodbye, ${p.name}!`)}
// we touched a coast. Returns true if that was the end of the trip
function ashore(s){const g=G.goal;s.u=Math.min(s.u,1);
 if(G.m.free){const p=L.PLACES.map(a=>({name:a[0],lat:a[1],lon:a[2]})).find(a=>miles(s,a)<45&&!(G.left&&G.left.name===a.name));if(p){arrive(p);return true}
  const wildly=!(g&&g.name)&&(!g||MAP.onLand(g.lat,g.lon)||miles(s,g)<60)&&(s.helm!=='route'||s.route.length<2)&&!(!g&&G.left);if(wildly){const k=W.kind(s.lat,s.lon);arrive({name:'the coast',lat:s.lat,lon:s.lon},k==='green'?'beach':k);return true}}
 // not our stop: turn along the coast, the way that is closest to where we were going
 const want=s.route[0]?S.toward(s,s.route[0]).to:s.h;let to=null;for(let d=0;d<=180&&to===null;d+=10)for(const k of[1,-1]){const h=norm(want+k*d);if(clear(s,go2(s,h,14),2)){to=h;break}}if(to===null)to=norm(s.h+180);
 s.h=to;s.tack=0;if(s.helm==='route'&&s.route.length){if(!s.motor){s.motor=1;toast('Close to the rocks! Captain Waffle starts the motor',3200)}const out=go2(s,to,14),end=s.route.at(-1);s.route=[{...out,r:4*NM},...(s.mode==='ocean'&&end?plan({...s,...out},end):[])]}else{s.helm='course';s.want=to;s.warp=Math.min(s.warp,60);toast(G.m.free&&g?'Land is in the way! Captain Waffle knows a way around':'Land ahead! Turning along the coast',3400);beep(140,.3)}return false}

// ---------- Portland Harbor: ten things to find, and the Christmas train ----------
const HB=window.PORTLAND,home2=()=>!!(HB&&G.port&&G.port.name===HB.NAME&&G.s.mode==='bay'),got=()=>P.harbor||(P.harbor={}),nextUp=()=>HB.HUNT.find(h=>!got()[h.id]),TRAIN=()=>HB.HUNT.find(h=>h.id==='train');
const harborButton=()=>{const n=HB.HUNT.filter(h=>got()[h.id]).length;return`<span class="i">🚂</span><span><b>Christmas in Portland, Maine</b><small>Sail past two lighthouses to find the Christmas train!</small></span><span class="s">${n===HB.HUNT.length?'⭐':n+'/'+HB.HUNT.length}</span>`};
const atPier=()=>!!(HB&&HB.FISH.close(G.s.x,G.s.y)),atFort=()=>!!(HB&&HB.nearFort(G.s.x,G.s.y));
const harborButtons=()=>[atPier()?'<button class="btn main glow" id="hbTie">⚓ Tie up at the Fish Pier</button>':'',`<button class="btn main" id="hbGo">✨ ${G.s.helm==='route'?'Sailing there…':'Take me there'}</button>`,`<button class="btn" id="hbSn">${HB.snowOn?'☀️ Summer':'❄️ Snow'}</button>`,`<button class="btn${atFort()?' main glow':''}" id="hbTime">⏳ ${atFort()?'See it long ago':'Time machine'}</button>`,got().fish&&!atPier()?'<button class="btn" id="hbPier">🐟 Fish Pier</button>':''];
function toPortland(){start(L.MISSIONS.find(m=>m.free&&!m.wild),null,{lat:43.5,lon:-70});arrive({name:HB.NAME,lat:43.6,lon:-70.1});G.line='Welcome to Portland Harbor!';coach()}G.toPortland=toPortland;
function hunt(s){const h=nextUp()||TRAIN(),[x,y]=HB.spot(h),d=S.toward(s,{x,y}),n=HB.HUNT.filter(q=>got()[q.id]).length,all=n===HB.HUNT.length;return{i:h.icon,t:all?'You found it all! The train still toots for you.':`Find ${h.n}!`,n:`${L.far(d.m)} away${s.helm==='route'?'':' · '+aimWord(s,{x,y})}`,f:n/HB.HUNT.length}}
let huntT=0,wasAt=0;function look2(s,dt){huntT-=dt;if(huntT>0)return;huntT=.4;const at=atPier()?1:atFort()?2:0;if(at!==wasAt){wasAt=at;coach()}for(const h of HB.HUNT){if(got()[h.id])continue;const[x,y]=h.at;if(Math.hypot(s.x-x,s.y-y)>h.near)continue;got()[h.id]=1;save();tune([659,880,1047]);W.act('Jump');toast(`You found ${h.n.replace(/^The/,'the')}!`,2800);G.line=h.icon+' '+h.n;G.say=h.f;s.warp=Math.min(s.warp,2);coach();if(P.read&&!TEST)speak(h.n+'. '+h.f);if(!nextUp()){setTimeout(()=>{if(home2()){tune([523,659,784,1047]);toast('You explored the whole harbor! ⭐',4200)}},TEST?0:3200)}break}}
// at the Fish Pier he steps ashore (pier.html), and comes back to the same spot
function tieUp(){beep(520,.1);save();location.href='pier.html#from=boat'}
// the time machine opens on the side of the harbor he is near, and brings him back to the very same spot
function longAgo(){const s=G.s;beep(520,.1);got().spot={x:s.x,y:s.y,h:s.h,snow:HB.snowOn};save();location.href=HB.timeSide(s.x,s.y)+'.html#from=boat'}G.timePage=()=>HB.timeSide(G.s.x,G.s.y);
function fromTime(){const q=got().spot;if(!q||!isFinite(q.x+q.y+q.h))return fromFort();toPortland();const s=G.s;s.x=q.x;s.y=q.y;s.h=s.want=q.h;if(!!q.snow!==HB.snowOn)HB.setSnow(!!q.snow);save();G.line='Back from long ago!';G.say='Where will you sail next?';coach()}G.fromTime=fromTime;
function fromPier(){toPortland();const s=G.s,F=HB.FISH;s.x=F.wait[0];s.y=F.wait[1];s.h=s.want=F.outH;got().fish=1;save();G.line='Back from the Fish Pier!';G.say='Where will you sail next?';coach()}
function fromFort(){toPortland();const s=G.s,h=HB.HUNT.find(q=>q.id==='fort'),q=HB.spot(h);s.x=q[0]+30;s.y=q[1];s.h=s.want=90;save();G.line='Back from long ago!';G.say='Where will you sail next?';coach()}
function takeMe(id){const s=G.s,h=id?HB.HUNT.find(q=>q.id===id):nextUp()||TRAIN();Object.assign(s,{helm:'route',tack:0,crew:true,up:1,reef:0,motor:1,route:HB.way([s.x,s.y],HB.spot(h)).map(p=>({x:p[0],y:p[1],r:14}))});s.warp=Math.max(s.warp,4);G.going=h.id;beep(880,.12);toast('Captain Waffle takes you there!');coach()}
// the train is moving, so look again for the way now and then
let wayT=0;function steer2(s,dt){if(!G.going)return;const h=HB.HUNT.find(q=>q.id===G.going);if(s.helm!=='route'||got()[G.going]&&nextUp()&&!(G.going==='fish'&&!atPier())){G.going=null;if(s.helm==='route'){s.helm='course';s.want=s.h;s.route=[]}s.motor=0;s.warp=Math.min(s.warp,2);coach();return}wayT-=dt;if(wayT>0)return;wayT=5;const[x,y]=HB.spot(h);if(Math.hypot(x-s.x,y-s.y)<34){s.route=[];s.motor=0;s.helm='course';s.want=s.h;s.warp=1;G.going=null;coach();return}s.motor=1;s.route=HB.way([s.x,s.y],[x,y]).map(p=>({x:p[0],y:p[1],r:14}))}
const whistle=()=>{const c=[466,554,698],go=(t,d)=>setTimeout(()=>c.forEach((f,i)=>beep(f,d,.028,i?'triangle':'square')),t);go(0,.35);go(420,.35);go(860,1.3)};
if(HB)HB.event=k=>{if(!home2()||G.paused)return;if(k==='whistle')whistle();if(k==='bridge'){[0,350,700,1050].forEach(t=>setTimeout(()=>beep(1175,.25,.05),t));toast('Ding ding! The bridge is opening for you!',2600)}};

// ---------- The clock that runs it all ----------
let last=0,tick=0,saveT=0,trackT=0;
function update(dt){ // one frame of sailing
 const s=G.s,st=G.st,oc=s.mode==='ocean';if(G.chart&&!oc&&!TEST)return;
 if(G.raise){s.up=Math.min(1,s.up+dt*.42);if(s.up>=1)G.raise=0}
 if(G.blow){const d=G.blow.to-s.wind.kn;s.wind.kn+=Math.sign(d)*Math.min(Math.abs(d),G.blow.rate*dt)}if(s.wantFull&&s.wind.kn<17){s.reef=0;s.wantFull=false}
 const rud=(held[1]?1:0)-(held[-1]?1:0);if(s.helm==='hand'){s.rud+=clamp(rud-s.rud,-dt*4,dt*4);if(s.warp>S.SLOW)s.h=norm(s.h+rud*50*dt)}else s.rud=0;
 const was=[s.x,s.y,s.lat,s.lon];S.step(s,dt);
 // don't run onto the land
 if(!oc){for(const o of G.lay){const r=o.kind==='rocks'?9:o.size?o.size+(s.row?.9:2):o.r?W.coast(o)(Math.atan2(s.y-o.y,s.x-o.x))*.99+(s.row?1.5:4):0;if(!r)continue;const d=Math.hypot(s.x-o.x,s.y-o.y);if(d<r){const k=(r+.5)/Math.max(d,.1);s.x=o.x+(s.x-o.x)*k;s.y=o.y+(s.y-o.y)*k;s.u=Math.min(s.u,.5);if(!G.bump||performance.now()-G.bump>4000){G.bump=performance.now();toast(s.row?'Bump! That’s the shore':'Bump! Too shallow. Turn away');beep(140,.3)}}}
  // a mainland can have any shape. In a tight corner one push can lead into the next wall, so look again a few times
  if(G.lay.some(o=>o.shore)){let hit=0;for(let n=0;n<5;n++){let e=0;for(const o of G.lay)if(o.shore){const[d,x,y]=W.shoreDist(o.shore,s.x,s.y);if(d<4){const k=(d<0?-1:1)*4.4/Math.max(Math.abs(d),.05);s.x=x+(s.x-x)*k;s.y=y+(s.y-y)*k;e=hit=1}}if(!e)break}if(hit){s.u=Math.min(s.u,.5);if(!G.bump||performance.now()-G.bump>4000){G.bump=performance.now();toast('Bump! That’s the shore. Turn away');beep(140,.3)}}}}
 else{const p=inPort(s);if(p){arrive(p);return}if(MAP.onLand(s.lat,s.lon)){[s.x,s.y,s.lat,s.lon]=was;if(ashore(s))return}}
 if(s.water<=0){s.water=12;toast('A rain cloud filled the water tank!',3000)}
 for(const e of s.events){if(e.k==='tack'){toast('Tack!',1100);beep(500,.1)}if(e.k==='jibe'){G.jibed=true;toast(e.v?'JIBE! Watch your head!':'Jibe!',1300);beep(330,.15)}}s.events.length=0;
 if(s.over>4&&!G.leaned){G.leaned=1;toast('She’s leaning too far! Reef the sail',2600)}if(s.over<=0)G.leaned=0;
 trackT+=dt;if(trackT>(oc?.4:1.2)){trackT=0;const p=seen();if(!(G.m.lost&&!G.found))G.track.push(oc?[p.lat,G.track.length?G.track.at(-1)[1]+wrap(p.lon-G.track.at(-1)[1]):p.lon]:[s.x,s.y]);if(G.track.length>600)G.track.splice(0,1)}
 if(oc&&s.warp<=8&&Math.random()<dt/45)W.dolphins();if(oc&&s.warp<=8&&Math.random()<dt/90)W.whale();if(!oc&&!G.m.wild&&s.wind.kn<18&&!s.fog&&Math.random()<dt/60)W.dolphins();
 if(G.m.id==='compass'&&G.step===2)s.fog=clamp(Math.max(.0,(S.toward(s,G.mark).m-35)/90),.25,1);
 if(oc){landAhead(s);faceLand(dt)}else if(home2()){look2(s,dt);steer2(s,dt)}
 // is the step done?
 G.idle+=s.helm==='route'||s.warp>60?0:dt;if(st.ok){const ok=st.ok(s,G);G.held=ok?G.held+dt*Math.min(s.warp,4):Math.max(0,G.held-dt*1.5);if(ok&&G.held>=(st.hold||0)){advance();return}}
 saveT+=dt;if(saveT>4){saveT=0;keep()}
}
function loop(t){
 const dt=Math.min(.1,(t-last)/1000||0);last=t;if(!TEST)requestAnimationFrame(loop);const s=G.s;if(!s)return;frame(dt)}
function frame(dt){
 if(G.screen==='home'){S.step(G.s,Math.min(dt,.05));if(Math.hypot(G.s.x,G.s.y)>150){G.s.x=G.s.y=0;W.pos=null}W.draw(G.s,dt);return}
 if(!G.paused&&!G.done)update(dt);else if(G.done&&!G.paused)S.step(G.s,dt);if(G.screen!=='play')return;const s=G.s;
 // the star view turns by itself to the North Star, until you drag
 if(W.view.star===1){const v=W.star(s,W.POLE);W.aim(0,clamp(Math.asin(v.y)/R*.72,6,60))}
 W.draw(s,G.paused?0:dt);if(G.m.wild&&!G.paused)X.frame(dt);labels();tick+=dt;if(tick>.09){tick=0;hud();dial();if(!G.done)live();if(G.chart)drawChart();mood(s)}
}
G.draw0=()=>W.draw(G.s,0);const shutter=()=>{beep(1900,.03,.05,'square');setTimeout(()=>beep(1300,.05,.05,'square'),60)};
X=EXPLORER(G,{sheet,shut,beep,tune,toast,speak,esc,store,save,audio,start,shutter});
G.frame=frame;G.plan=plan;G.clear=clear;G.arrive=arrive;G.depart=depart;G.update=update;G.home=home;G.start=start;G.press=press;G.help=help;G.shut=shut;G.openChart=openChart;G.tap=tap;G.px=px;G.pos=pos;G.brief=brief;G.school=school;G.exam=exam;G.keep=keep;
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.screen==='play')keep();if(ac)ac.suspend()}else{last=performance.now();if(ac&&!P.mute)ac.resume()}});addEventListener('pagehide',()=>G.screen==='play'&&keep());
(async()=>{const bar=$('bar').firstElementChild;try{await W.init($('gl'),p=>{bar.style.width=p*90+'%'})}catch(e){$('loadT').innerHTML='This device can’t show 3D right now. Try another browser or device.<br><br><a class="btn" href="index.html">← Orbit Lab</a>';console.error(e);if(window.STUCK)STUCK(e);return}
 home();{const w=/wild=(\w+)/.exec(location.hash);if(w&&WILD.PL[w[1]]){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}X.go(w[1])}else if(location.hash==='#journal')X.places();else if(location.hash==='#photos')X.journal();else if(location.hash==='#school')school();else if(/^#find=/.test(location.hash)){const id=location.hash.slice(6);if(WILD.A[id]){X.go(WILD.placeOf(id));X.showMe(id)}}else if(/^#mission=/.test(location.hash)){const m=L.MISSIONS.find(m=>m.id===location.hash.slice(9));if(m)start(m)}else if(location.hash==='#portland')toPortland();else if(location.hash==='#pier'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}fromPier()}else if(location.hash==='#fort'||location.hash==='#here'){const f=location.hash==='#here'?fromTime:fromFort;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}f()}}if(!TEST)requestAnimationFrame(loop);frame(.016);$('load').hidden=true;G.ready=true;if(!TEST)W.captain();if(TEST){const s=document.createElement('script');s.src='ocean-tests.js';document.body.append(s)}})();
})();
