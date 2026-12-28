// Be the Whale: the game. Part of Ocean Lab. He is a humpback in a bay off Newfoundland: swim, breathe, gulp krill, blow a net of bubbles, leap, and dive to the bottom.
(()=>{
'use strict';
const S=WHALESIM,W=SEAWORLD,A=W.deep,$=i=>document.getElementById(i),{clamp,mix,D}=S,TEST=/[?&]test/.test(location.search),memory={};
const store={get(k){if(TEST)return memory[k]||null;try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){if(TEST){memory[k]=v;return}try{localStorage.setItem(k,v)}catch(e){}}};
const KEY='bb-orbit-lab-v1',read=k=>{try{const v=JSON.parse(store.get(k));return v&&typeof v==='object'?v:null}catch(e){return null}};
const P=Object.assign({done:{},hero:0,mute:false,read:false},(read(KEY)||{}).whale),save=()=>store.set(KEY,JSON.stringify(Object.assign(read(KEY)||{},{whale:P}))); // kept inside Orbit Lab's save, so the backup file has it
P.found=1;const G=window.__whale={P,mode:'load',p:null,krill:null,goal:null,done:{},food:0,meals:0,paused:false,gone:0,blows:0};
const inp={keys:new Set(),sx:0,sy:0,x:0,y:0};const touch=()=>matchMedia('(pointer:coarse)').matches;

// ---------- Voice and sounds ----------
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[^\p{L}\p{N}\p{P}\s]/gu,''));u.rate=.92;speechSynthesis.speak(u)}catch(e){}}
let ac=null,out,bed,deepG,airG,echo;
function audio(){if(P.mute||TEST)return;try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;ac=new C();out=ac.createGain();out.gain.value=.55;out.connect(ac.destination);const n=ac.sampleRate*4;bed=ac.createBuffer(1,n,ac.sampleRate);const b=bed.getChannelData(0);for(let i=0;i<n;i++)b[i]=Math.random()*2-1;
  const layer=(type,f,q)=>{const s=ac.createBufferSource();s.buffer=bed;s.loop=true;const l=ac.createBiquadFilter(),g=ac.createGain();l.type=type;l.frequency.value=f;l.Q.value=q;g.gain.value=0;s.connect(l);l.connect(g);g.connect(out);s.start(0,Math.random()*3);return{l,g}};deepG=layer('lowpass',190,.8);airG=layer('bandpass',700,.5);
  echo=ac.createGain();const d=ac.createDelay(2),f=ac.createGain(),l=ac.createBiquadFilter();d.delayTime.value=.62;f.gain.value=.45;l.type='lowpass';l.frequency.value=900;echo.connect(l);l.connect(out);l.connect(d);d.connect(f);f.connect(d);d.connect(out)}
  if(ac.state==='suspended')ac.resume()}catch(e){ac=null}}
function tone(f,d,v,type='sine',wait=0){if(!ac||P.mute)return;const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)}
function sweep(f0,f1,f2,d,v,q=1,wait=0){if(!ac||P.mute)return;const t=ac.currentTime+wait,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bed;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d*.25);f.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.12);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*2);s.stop(t+d+.1)}
const chime=()=>{tone(660,.2,.2,'triangle');tone(990,.35,.15,'sine',.09)},tada=()=>{tone(660,.24,.2,'triangle');tone(880,.24,.2,'triangle',.15);tone(1320,.5,.18,'triangle',.3)},blowS=k=>{sweep(500,2300,420,.7+.7*k,.35+.55*k,.45);sweep(160,260,90,.5+.5*k,.25*k,.7)},splashS=k=>{sweep(900,1300,180,.7+1.3*k,.3+.5*k,.4);sweep(120,90,40,.6+1.2*k,.7*k,.6)},bubbleS=(n=6)=>{for(let i=0;i<n;i++)tone(260+Math.random()*620,.09,.07,'sine',i*.05+Math.random()*.06)};
// far away, another whale sings
function song(){if(!ac||P.mute)return;let t=ac.currentTime+.1;const n=3+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const o=ac.createOscillator(),v=ac.createOscillator(),vg=ac.createGain(),g=ac.createGain(),a=130+Math.random()*190,b=a*(.7+Math.random()*1.1),d=.9+Math.random()*1.5;o.type='sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.5);o.frequency.exponentialRampToValueAtTime(a*(.8+Math.random()*.5),t+d);v.frequency.value=5.5;vg.gain.value=6;v.connect(vg);vg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+d*.25);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(echo);o.start(t);v.start(t);o.stop(t+d+.05);v.stop(t+d+.05);t+=d+.15+Math.random()*.5}}
let songT=6,heart=0;function sounds(dt){if(!ac)return;const t=ac.currentTime,p=G.p,on=G.mode==='swim'&&!G.paused&&!P.mute&&!document.hidden?1:0,up=A.above;deepG.g.gain.setTargetAtTime(on*(up?0:.24+p.v*.012),t,.2);deepG.l.frequency.setTargetAtTime(150+p.v*22,t,.2);airG.g.gain.setTargetAtTime(on*(up?.07:0),t,.2);if(!on)return;if(!up&&(songT-=dt)<0){songT=14+Math.random()*14;song()}if(p.air<.22&&!p.top&&(heart-=dt)<0){heart=.95;tone(62,.16,.5);tone(54,.2,.4,'sine',.2)}}

// ---------- Little messages ----------
let toastT=0,factT=0;function toast(t,s=2){$('toast').textContent=t;$('toast').classList.add('on');toastT=s}
function coach(t){if(G.say===t)return;G.say=t;$('cT').textContent=t;if(P.read&&!TEST)speak(t)}
function fact(f){G.fact=f;$('fN').textContent=f[0];$('fT').textContent=f[1];$('fact').hidden=false;$('play').classList.add('told');factT=10;if(P.read&&!TEST)speak(f[0]+'. '+f[1])}
const untell=()=>{$('fact').hidden=true;$('play').classList.remove('told');factT=0};$('fact').onclick=untell;$('fR').onclick=e=>{e.stopPropagation();speak(G.fact[0]+'. '+G.fact[1]);factT=12};

// ---------- Six things a humpback does ----------
const near=()=>S.near(G.p,G.krill),GOALS=[
 {id:'swim',icon:'🐋',yes:'You’re swimming!',fact:['You are huge!','You are about 50 feet long. That’s longer than a school bus! Your long white flippers help you turn.'],say:()=>touch()?'You’re a humpback whale! Slide the red lever to FAST and swim.':'You’re a humpback whale! Hold W to go FAST. Steer with the arrow keys.'},
 {id:'air',icon:'💨',yes:'What a breath!',fact:['One big breath','Whales breathe air, like you do. That tall cloud is warm, wet breath. It can go almost as high as a giraffe!'],say:p=>p.top?'Breathe! Each big blow fills up your air.':`You need air! ${touch()?'Push the stick UP':'Hold the ⬆ arrow'} and swim to the top.`},
 {id:'krill',icon:'🦐',yes:'Yum!',fact:['Tiny food, big whale','Krill look like little shrimp. Bristles in your mouth, called baleen, let the water out and keep the krill in.'],say:()=>{const n=near();return n&&n.d<26?'Krill! Now tap GULP!':'Follow the arrow to a pink cloud of krill.'}},
 {id:'net',icon:'🫧',yes:'A bubble net!',fact:['A net made of bubbles','Krill and fish don’t like to swim through the bubbles, so they bunch up. Humpbacks often do this as a team!'],say:p=>{if(p.net)return'Round and round you go, blowing bubbles…';const n=near();if(n&&n.c.net>0)return'They’re all bunched up. Tap GULP!';if(p.air<.2)return'Get some air first. Swim to the top!';return n&&n.d<S.REACH-4?'Now tap BUBBLES to make a net around the krill!':'Find more krill. This time, use BUBBLES!'}},
 {id:'leap',icon:'💦',yes:'You jumped!',fact:['That’s a breach!','When a whale jumps out of the water, it’s called a breach. Nobody knows for sure why whales do it. Maybe it’s fun!'],say:p=>p.fly?'WHEEE!':p.z>-15&&!(p.pitch>.4)?'Let’s jump! First, dive down deep.':p.thr<.75?`Now go FAST! ${touch()?'Slide the lever all the way up.':'Hold W.'}`:`Now swim straight UP and don’t stop!`},
 {id:'deep',icon:'⚓',yes:'You found it!',fact:['200 feet down','It’s blue and dark here, because water soaks up the sunlight. Humpbacks can dive even deeper than this!'],say:p=>p.air<.45&&p.z>-25?'Fill up your air for a deep dive. Go to the top!':'Follow the arrow to the bottom of the sea. Look for something old!'}];
const goal=()=>GOALS.find(g=>!G.done[g.id])||null;
function win(id){if(G.done[id])return;const g=GOALS.find(q=>q.id===id);if(id!=='swim'&&!G.done.swim)win('swim');G.done[id]=true;P.done[id]=1;save();chime();toast(g.yes,1.8);fact(g.fact);ticks();G.say='';if(id==='swim'&&!G.done.air)G.p.air=Math.min(G.p.air,.42);if(!goal())G.end=7}
function ticks(){const c=goal();$('ticks').innerHTML=GOALS.map(g=>`<i class="${G.done[g.id]?'ok':g===c?'on':''}">${G.done[g.id]?'✓':g.icon}</i>`).join('')}

// ---------- Starting ----------
let seed=1;const rnd=()=>TEST?(seed=(seed*16807)%2147483647)/2147483647:Math.random();
function start(){shut();G.p=S.make({x:-10,y:-70,z:-11,h:25,thr:.12,v:2,air:.7});G.krill=S.krill(S.env,rnd,{x:34,y:14,z:-17});G.done={};G.food=0;G.gone=0;G.blows=0;G.end=0;G.over=false;G.say='';G.mode='swim';G.s={mode:'bay',lat:47,lon:-54,x:0,y:0,h:0,t:10.6*3600,warp:1,sky0:60,fog:0,wind:{from:220,kn:8},sea:{H:.7,to:40,L:46},u:0};S.env.wave=(x,y)=>W.height(x-G.p.x,y-G.p.y);
 Object.assign(A.cam,{yaw:0,pitch:0,snap:true,fresh:true,want:false,wait:0,side:0});A.px=G.p.x;A.py=G.p.y;inp.sx=inp.sy=inp.x=inp.y=0;inp.keys.clear();knob();thr(G.p.thr);untell();$('play').hidden=false;ticks();hud(true);
 if(W.wild)W.wild.set([{id:'gannet',move:'fly',n:4,x:-30,y:70,R:34,gap:6,z:15,v:8,style:'dive',per:9,big:1.45},{id:'puffin',move:'fly',n:3,x:60,y:40,R:30,gap:4,z:8,v:9,flap:15,big:1.8}],[])}
G.start=start;

// ---------- One moment of swimming ----------
function tick(dt){const p=G.p,K=inp.keys,k=c=>K.has(c)?1:0,tx=clamp(k('ArrowRight')-k('ArrowLeft')+inp.sx,-1,1),ty=clamp(k('ArrowUp')-k('ArrowDown')+inp.sy,-1,1),e=1-Math.exp(-dt*6);inp.x+=(tx-inp.x)*e;inp.y+=(ty-inp.y)*e;if(k('KeyW'))thr(p.thr+dt*.9);if(k('KeyS'))thr(p.thr-dt*.9);
 const o=[p.x,p.y];S.step(p,inp,S.env,dt);S.feed(p,G.krill,S.env,dt,rnd);G.gone+=Math.hypot(p.x-o[0],p.y-o[1]);for(const v of p.events.splice(0))happen(v);
 if(!G.done.swim&&G.gone>26&&p.t>2.5)win('swim');if(!G.done.deep&&Math.hypot(p.x-A.anchor[0],p.y-A.anchor[1],p.z-A.anchor[2])<15)win('deep');G.food=Math.max(0,G.food-dt/45);
 // bubbles: a wall of them while he swims the ring, a stream while he pushes water out, and a few now and then
 G.bub=(G.bub||0)+dt;const b=p.net?.030:A.full>.25&&A.open<.2?.05:.6;while(G.bub>b){G.bub-=b;if(p.top||p.fly)continue;const n=S.nose(p,p.net?1.5:A.full>.25?5.6:4.4),r=p.net?1.1:.7;for(let i=0;i<(p.net?2:1);i++)A.bubble(n[0]+(Math.random()-.5)*r,n[1]+(Math.random()-.5)*r,n[2]+(p.net?.8:.9)+(Math.random()-.5)*r,(p.net?.28:.10)+Math.random()*(p.net?.42:.16),p.net?{up:1.1+Math.random()*.8,L:16}:{});if(p.net&&Math.random()<.35)bubbleS(1)}
 if(G.end>0&&!p.fly&&!p.net&&(G.end-=dt)<=0)finish()}
function happen(v){const p=G.p;
 if(v.k==='blow'){A.blow(p,v.big);blowS(v.big);G.blows++;if(v.full&&p.calls>1&&!G.done.air&&G.done.swim)win('air');else if(v.full&&p.calls>1&&G.fullT!==p.calls&&!G.toldFull){G.toldFull=true;toast('All full of air!',1.5)}}
 if(v.k==='dive'){G.toldFull=false;sweep(700,500,160,.8,.2,.5)}
 if(v.k==='need'){toast('Time for a breath! Up we go!',2.4)}
 if(v.k==='leap'){A.splash(p,.35+.3*v.size);splashS(.4);sweep(300,1500,500,.9,.3,.6);if(v.size>.35)toast(['WHEEE!','Up, up, up!','Wow!'][Math.floor(rnd()*3)],1.5)}
 if(v.k==='crash'){A.splash(p,.5+.5*v.size);splashS(.5+.5*v.size);G.best=Math.max(G.best||0,v.peak);if(v.size>.2)win('leap');toast('SPLASH!',1.6)}
 if(v.k==='open'){sweep(180,420,120,.9,.35,.8)}
 if(v.k==='yum'){G.food=Math.min(10,G.food+v.n);G.meals+=v.n;sweep(260,110,60,.6,.6,.8,.35);bubbleS(8);if(v.net){win('net');win('krill')}else win('krill');toast(v.net?'What a mouthful!':['Gulp!','Yum!','Mmm, krill!'][Math.floor(rnd()*3)],1.5);if(G.food>=9.5){G.food=10;if(!G.stuffed){G.stuffed=true;tada();toast('Your tummy is full!',2.4)}}else if(G.food<6)G.stuffed=false}
 if(v.k==='miss')toast('Just water. Get closer to the krill!',1.8);
 if(v.k==='netted'){toast('They’re trapped! GULP!',2);chime()}
 if(v.k==='home')toast('Let’s stay in the bay!',1.8);if(v.k==='shore'&&p.t>(G.shoreT||0)){G.shoreT=p.t+8;toast('Too shallow! Turn around.',1.8)}if(v.k==='arch'){chime();toast('Through the stone arch!',2)}}
function gulp(){if(G.mode!=='swim'||G.paused)return;audio();S.gulp(G.p,G.krill)}
function net(){if(G.mode!=='swim'||G.paused)return;audio();const r=S.blowNet(G.p,G.krill,S.env);if(r==='far')toast('Find some krill first!',1.6);if(r==='air')toast('Get some air first!',1.6);if(r==='ok'){bubbleS(10);toast('Bubble net!',1.5)}}
G.gulp=gulp;G.net=net;

// ---------- Windows ----------
function sheet(h){$('sheet').innerHTML=h;$('modal').hidden=false;G.paused=true;const b=$('sheet').querySelector('button');if(b)b.focus({preventScroll:true})}function shut(){$('modal').hidden=true;G.paused=false}
const LAB=/[?&]from=lab\b/.test(location.search),EXP=/[?&]from=explore\b/.test(location.search),BACK=EXP?'🧭 Back to Explore':LAB?'🐾 Animal Lab':'⛵ Back to the boat';function leave(){try{speechSynthesis.cancel()}catch(e){}location.href=EXP?'../explore/index.html#animals':LAB?'animal-lab.html':'ocean.html#wild=newfoundland'}G.leave=leave;
function finish(){G.over=true;const first=!P.hero;P.hero=1;save();tada();untell();sheet(`<div class="pic"><img src="icons/whale.webp" alt="🐋"></div><h2>${first?'You’re a real humpback!':'What a whale!'}</h2><p class="big">You swam, you breathed, you ate, you jumped, and you found the old anchor at the bottom of the sea.</p><p>Want to keep going? Try the stone arch, or find the silver fish.</p><div class="more"><button class="btn y" id="mG">▶ Keep swimming</button><button class="btn" id="mL">${BACK}</button></div>`);$('mG').onclick=shut;$('mL').onclick=leave;if(P.read&&!TEST)speak('You’re a real humpback!')}
const sw=(id,on,t,d='')=>`<label class="sw"><input type="checkbox" id="${id}" ${on?'checked':''}><span>${t}${d?`<small>${d}</small>`:''}</span></label>`;
function options(){sheet(`<h2>Taking a rest</h2><div class="more"><button class="btn y" id="mG">▶ Keep swimming</button></div><div class="more"><button class="btn" id="mA">↻ Start over</button><button class="btn" id="mL">${BACK}</button></div><div>${sw('oM',!P.mute,'Sound')}${sw('oR',P.read,'Read to me')}</div>
 <div class="keys"><b>⬅ ➡ ⬆ ⬇</b><span>Steer</span><b>W S</b><span>Faster, slower</span><b>Space</b><span>Gulp!</span><b>B</b><span>Bubbles</span><b>Drag</b><span>Look around</span></div>`);
 $('oM').onchange=e=>{P.mute=!e.target.checked;save();audio();sounds(0)};$('oR').onchange=e=>{P.read=e.target.checked;save();if(!P.read)try{speechSynthesis.cancel()}catch(x){}};$('mG').onclick=shut;$('mA').onclick=start;$('mL').onclick=leave}

// ---------- Controls ----------
function thr(v){const p=G.p;p.thr=clamp(v,0,1);const h=Math.round(p.thr*100);$('slot').style.setProperty('--p',h+'%');const t=$('lever').clientHeight||212;$('grip').style.bottom=50+p.thr*(t-106)+'px';$('lever').setAttribute('aria-valuenow',h)}
const lev=$('lever');lev.onpointerdown=e=>{audio();lev.setPointerCapture(e.pointerId);lev.on=true;pull(e)};lev.onpointermove=e=>{if(lev.on)pull(e)};lev.onpointerup=lev.onpointercancel=()=>{lev.on=false};lev.onkeydown=e=>{if(e.code==='ArrowUp'||e.code==='ArrowDown'){e.stopPropagation();e.preventDefault();thr(G.p.thr+(e.code==='ArrowUp'?.1:-.1))}};
function pull(e){const r=lev.getBoundingClientRect();thr((r.bottom-53-e.clientY)/(r.height-106))}
const st=$('stick');st.onpointerdown=e=>{audio();st.setPointerCapture(e.pointerId);st.on=true;push(e)};st.onpointermove=e=>{if(st.on)push(e)};st.onpointerup=st.onpointercancel=()=>{st.on=false;inp.sx=inp.sy=0;knob()};
function push(e){const r=st.getBoundingClientRect(),q=r.width*.33;let x=(e.clientX-r.left-r.width/2)/q,y=-(e.clientY-r.top-r.height/2)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const dead=v=>Math.abs(v)<.12?0:v;inp.sx=dead(x);inp.sy=dead(y);knob(x,y)}
function knob(x=0,y=0){const r=(st.clientWidth||172)*.29;$('knob').style.transform=`translate(${x*r}px,${-y*r}px)`}
const gl=$('gl');let look=null,lookT=0;gl.onpointerdown=e=>{audio();if(G.mode!=='swim')return;try{gl.setPointerCapture(e.pointerId)}catch(x){}look={x:e.clientX,y:e.clientY,a:A.cam.yaw,b:A.cam.pitch}};gl.onpointermove=e=>{if(!look)return;A.cam.yaw=look.a+(e.clientX-look.x)*.4;A.cam.pitch=clamp(look.b+(e.clientY-look.y)*.006,-1,1.1);lookT=2.6};gl.onpointerup=gl.onpointercancel=()=>{look=null};
addEventListener('keydown',e=>{if(G.mode!=='swim')return;const c=e.code;if(c==='Escape'||c==='KeyP'){e.preventDefault();if($('modal').hidden)options();else shut();return}if(G.paused)return;if(/^Arrow|^Space/.test(c))e.preventDefault();if(e.repeat)return;audio();inp.keys.add(c);if(c==='Space')gulp();if(c==='KeyB')net()});
addEventListener('keyup',e=>inp.keys.delete(e.code));addEventListener('blur',()=>inp.keys.clear());document.addEventListener('visibilitychange',()=>{inp.keys.clear();if(document.hidden&&G.mode==='swim'&&!G.paused&&!TEST)options();sounds(0)});
$('menuB').onclick=options;$('gulpB').onclick=gulp;$('bubB').onclick=net;for(const b of['gulpB','bubB'])$(b).onkeydown=e=>{if(e.code==='Space')e.preventDefault()};

// ---------- The dials, the arrow and the map ----------
let hudT=0;const setT=(i,t)=>{if($(i).textContent!==t)$(i).textContent=t};
function hud(now){hudT-=1;if(hudT>0&&!now)return;hudT=4;const p=G.p,a=Math.round(p.air*100),low=p.air<.25&&!p.top,ft=p.fly||p.top?0:Math.max(0,Math.round((S.TOP-p.z)*3.28));$('airB').firstElementChild.style.width=a+'%';$('airB').classList.toggle('low',low);$('gauge').classList.toggle('low',low);$('airB').setAttribute('aria-valuenow',Math.round(p.air*S.MINUTES));setT('airN',Math.ceil(p.air*S.MINUTES-.05)+' min');$('foodI').style.width=G.food*10+'%';setT('foodN',G.food>9?'Full!':G.food<.5?'Empty':'');$('depI').style.width=clamp(ft/2,0,100)+'%';setT('depN',ft+' ft');
 const n=near(),busy=!!(p.gulp||p.net||p.fly),g=goal();$('gulpB').classList.toggle('off',busy||!n||n.d>30);$('bubB').classList.toggle('off',busy||!n||n.d>S.REACH);$('gulpB').classList.toggle('glow',!busy&&!!n&&n.d<24&&!!g&&(g.id==='krill'||g.id==='net'&&n.c.net>0));$('bubB').classList.toggle('glow',!busy&&!!n&&n.d<S.REACH-4&&!!g&&g.id==='net'&&!(n.c.net>0)&&p.air>.2);$('lever').classList.toggle('glow',!!g&&p.thr<.5&&(g.id==='swim'||g.id==='leap'&&p.z<-15));$('stick').classList.toggle('glow',!!g&&g.id==='air'&&!p.top&&inp.y<.4||p.air<.2&&!p.top&&!p.need);
 if(p.air<.24&&!p.top&&!p.fly&&!p.net&&(!g||g.id!=='air'))coach('Your air is low. Swim to the top and breathe!');else coach(g?g.say(p):p.top?'Dive down, or rest here in the sun.':'Swim anywhere you like. You’re the whale!');map()}
const mapC=document.createElement('canvas');mapC.width=mapC.height=150;const MZ=620;
function mapBase(){const g=mapC.getContext('2d'),im=g.createImageData(150,150),c=[0,0,0];for(let j=0;j<150;j++)for(let i=0;i<150;i++){const x=((i+.5)/150-.5)*MZ,y=(.5-(j+.5)/150)*MZ,z=S.ground(x,y);let q;if(z>-1)q=z>5?[122,178,98]:[232,214,160];else{const k=clamp(-z/60,0,1);q=[mix(120,14,k),mix(214,70,k),mix(240,150,k)]}im.data.set([...q,255],(j*150+i)*4)}g.putImageData(im,0,0)}
function map(){const c=$('map');if(!c.offsetWidth)return;const g=c.getContext('2d'),p=G.p,k=300/300,at=(x,y)=>[(x-p.x)*k+150,150-(y-p.y)*k];g.fillStyle='#0e4696';g.fillRect(0,0,300,300);const q=MZ*k,[x0,y0]=at(-MZ/2,MZ/2);g.drawImage(mapC,x0,y0,q,q);const dot=(x,y,r,f)=>{const a=at(x,y),d=Math.hypot(a[0]-150,a[1]-150);if(d>136){a[0]=150+(a[0]-150)/d*136;a[1]=150+(a[1]-150)/d*136}g.beginPath();g.arc(a[0],a[1],r,0,7);g.fillStyle=f;g.fill();g.lineWidth=3;g.strokeStyle='#130d2b';g.stroke()};
 for(const l of G.krill)if(l.gone<=0)dot(l.x,l.y,9,'#ff8d86');if(G.done.leap||G.done.deep){dot(...S.BAY.deep.slice(0,2),8,'#ffd93d')}
 g.save();g.translate(150,150);g.rotate(p.h*D);g.beginPath();g.moveTo(0,-20);g.quadraticCurveTo(9,-6,5,9);g.lineTo(13,20);g.lineTo(0,14);g.lineTo(-13,20);g.lineTo(-5,9);g.quadraticCurveTo(-9,-6,0,-20);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#130d2b';g.stroke();g.restore();g.font='26px Bangers,Impact';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#130d2b';g.fillStyle='#fff';g.strokeText('N',150,28);g.fillText('N',150,28)}
function over(){const p=G.p,w=innerWidth,h=innerHeight,el=$('arrow'),q0=goal();$('lens').style.opacity=A.lens>0?Math.min(.9,A.lens*1.1).toFixed(2):0;let t=null;if(q0&&!p.net&&!p.fly&&!(p.gulp&&p.gulp.t<2)){if(q0.id==='krill'||q0.id==='net'){const n=near();if(n&&n.d>15)t={x:n.c.x,y:n.c.y,z:n.c.z+S.size(n.c)}}else if(q0.id==='deep'&&!(p.air<.45&&p.z>-25))t={x:A.anchor[0],y:A.anchor[1],z:A.anchor[2]+5}}if(!t||p.top&&q0.id!=='deep'&&A.above&&p.air<.9){el.hidden=true;return}el.hidden=false;
 const q=A.project(t.x,t.y,t.z),m=70,inside=q.on&&q.x>m&&q.x<w-m&&q.y>m+20&&q.y<h-90;if(inside){el.style.transform=`translate(${q.x}px,${q.y-34+Math.sin(p.t*5)*6}px) rotate(180deg)`;return}
 const d=S.wrap(Math.atan2(t.x-p.x,t.y-p.y)/D-p.h-A.cam.yaw),a=Math.abs(d)<55&&q.on?Math.atan2(q.x-w/2,-(q.y-h/2)):Math.abs(d)<55&&A.above?Math.PI:d*D,c=Math.sin(a),e=-Math.cos(a),r=Math.min((w/2-m)/Math.max(.001,Math.abs(c)),(h*.5-m-30)/Math.max(.001,Math.abs(e)),Math.min(w,h)*.34);el.style.transform=`translate(${w/2+c*r}px,${h*.46+e*r}px) rotate(${a}rad)`}

// ---------- The clock of the game ----------
let was=0;function frame(dt){if(G.mode!=='swim')return;const go=!G.paused;if(go)for(let t=dt;t>1e-4;t-=.02)tick(Math.min(.02,t));if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');if(factT>0&&go&&(factT-=dt)<=0)untell();if(!look){if(lookT>0)lookT-=dt;else{const k=Math.exp(-dt*2.4);A.cam.yaw*=k;A.cam.pitch*=k}}A.draw(G.p,G.s,go?dt:0,G.krill);over();if(go)hud();sounds(dt)}
G.frame=frame;G.inp=inp;G.thr=thr;G.win=win;G.GOALS=GOALS;G.finish=finish;G.saved=()=>read(KEY);G.options=options;
let slow=0,frames=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.06,Math.max(.001,(t-was)/1000));was=t;frame(dt);
 // a slow tablet draws a slightly softer picture, so swimming stays smooth
 if(!G.paused&&!document.hidden){slow+=dt;if(++frames>=100){if(slow/frames>.027&&(W.sharp||Math.min(devicePixelRatio||1,2))>1)W.sharp=Math.max(1,(W.sharp||Math.min(devicePixelRatio||1,2))-.25);slow=frames=0}}else slow=frames=0};
addEventListener('resize',()=>{if(G.p)thr(G.p.thr);knob()});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bar=$('bar').firstElementChild;save();try{await W.init($('gl'),p=>{bar.style.width=p*55+'%'});await A.init();bar.style.width='75%';await wait(20);await A.load();mapBase()}catch(e){$('loadT').innerHTML='This device can’t show 3D right now. Try another browser or device.<br><br><a class="btn" href="ocean.html">← Ocean Lab</a>';console.error(e);if(window.STUCK)STUCK(e);return}
 bar.style.width='95%';start();$('load').hidden=true;G.ready=true;if(TEST){const s=document.createElement('script');s.src='whale-tests.js';document.body.append(s)}else requestAnimationFrame(loop)})();
})();
