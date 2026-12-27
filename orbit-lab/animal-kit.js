// What the animal games share: the save, sounds, messages, goals with facts, windows, the stick, and the clock. (Be the Whale came first and has its own copy of these.)
// ANIMALKIT(G, {key, goals, place, icon, end, back}) fills in G. back: [words, page] when it isn't an animal game. key: its name in Orbit Lab's save. place: where in Explorer Mode it lives.
window.ANIMALKIT=(G,o)=>{
'use strict';
const $=i=>document.getElementById(i),TEST=/[?&]test/.test(location.search),memory={},clamp=(x,a,b)=>x<a?a:x>b?b:x,W=SEAWORLD;
const store={get(k){if(TEST)return memory[k]||null;try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){if(TEST){memory[k]=v;return}try{localStorage.setItem(k,v)}catch(e){}}};
const KEY='bb-orbit-lab-v1',read=()=>{try{const v=JSON.parse(store.get(KEY));return v&&typeof v==='object'?v:null}catch(e){return null}};
const P=Object.assign({done:{},hero:0,mute:false,read:false},(read()||{})[o.key]),save=()=>store.set(KEY,JSON.stringify(Object.assign(read()||{},{[o.key]:P})));P.found=1;
const touch=()=>matchMedia('(pointer:coarse)').matches;
// ---------- Voice and sounds ----------
function speak(t){if(TEST)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[^\p{L}\p{N}\p{P}\s]/gu,''));u.rate=.92;speechSynthesis.speak(u)}catch(e){}}
let ac=null,out,bed;const loops={};
function audio(){if(P.mute||TEST)return;try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;ac=new C();out=ac.createGain();out.gain.value=.55;out.connect(ac.destination);const n=ac.sampleRate*4;bed=ac.createBuffer(1,n,ac.sampleRate);const b=bed.getChannelData(0);for(let i=0;i<n;i++)b[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume()}catch(e){ac=null}}
function tone(f,d,v,type='sine',wait=0,f2=0){if(!ac||P.mute)return;const t=ac.currentTime+wait,s=ac.createOscillator(),g=ac.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(out);s.start(t);s.stop(t+d+.05)}
function sweep(f0,f1,f2,d,v,q=1,wait=0,pan=0){if(!ac||P.mute)return;const t=ac.currentTime+wait,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bed;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d*.25);f.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.12);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);if(pan&&ac.createStereoPanner){const k=ac.createStereoPanner();k.pan.value=clamp(pan,-1,1);g.connect(k);k.connect(out)}else g.connect(out);s.start(t,Math.random()*2);s.stop(t+d+.1)} // pan: -1 is the left ear, 1 is the right
// a sound that goes on: hum('wind',{type,f,q},volume)
function hum(n,s,v){if(!ac)return;let l=loops[n];if(!l){const b=ac.createBufferSource();b.buffer=bed;b.loop=true;l=loops[n]={l:ac.createBiquadFilter(),g:ac.createGain()};l.l.type=s.type;l.g.gain.value=0;b.connect(l.l);l.l.connect(l.g);l.g.connect(out);b.start(0,Math.random()*3)}const on=G.mode==='play'&&!G.paused&&!P.mute&&!document.hidden?1:0;l.l.Q.value=s.q||.7;l.l.frequency.setTargetAtTime(s.f,ac.currentTime,.2);l.g.gain.setTargetAtTime(on*v,ac.currentTime,.2)}
const chime=()=>{tone(660,.2,.2,'triangle');tone(990,.35,.15,'sine',.09)},tada=()=>{tone(660,.24,.2,'triangle');tone(880,.24,.2,'triangle',.15);tone(1320,.5,.18,'triangle',.3)};
// ---------- Little messages ----------
let toastT=0,factT=0;function toast(t,s=2){$('toast').textContent=t;$('toast').classList.add('on');toastT=s}
function coach(t){if(G.say===t)return;G.say=t;$('cT').textContent=t;if(P.read)speak(t)}
// a fact can wait its turn: while he is busy aiming (o.hold), it lines up and shows afterward
const line=[];function fact(f){if(line.length||o.hold&&o.hold())line.push(f);else show(f)}function show(f){G.fact=f;$('fN').textContent=f[0];$('fT').textContent=f[1];$('fact').hidden=false;$('play').classList.add('told');factT=10;if(P.read)speak(f[0]+'. '+f[1])}
const untell=()=>{$('fact').hidden=true;$('play').classList.remove('told');factT=0};$('fact').onclick=untell;$('fR').onclick=e=>{e.stopPropagation();speak(G.fact[0]+'. '+G.fact[1]);factT=12};
// ---------- Goals ----------
const goal=()=>o.goals.find(g=>!G.done[g.id])||null;
function ticks(){const c=goal();$('ticks').innerHTML=o.goals.map(g=>`<i class="${G.done[g.id]?'ok':g===c?'on':''}">${G.done[g.id]?'✓':g.icon}</i>`).join('')}
function win(id){if(G.done[id])return false;const g=o.goals.find(q=>q.id===id);G.done[id]=true;P.done[id]=1;save();chime();toast(g.yes,1.8);fact(g.fact);ticks();G.say='';return true}
// ---------- Windows ----------
function sheet(h){$('sheet').classList.remove('has-next');$('sheet').innerHTML=h;$('modal').hidden=false;G.paused=true;const b=$('sheet').querySelector('button');if(b)b.focus({preventScroll:true})}function shut(){$('modal').hidden=true;G.paused=false}
const LAB=/[?&]from=lab\b/.test(location.search),BACK=o.back?o.back[0]:LAB?'🐾 Animal Lab':'⛵ Back to the boat';function leave(){try{speechSynthesis.cancel()}catch(e){}location.href=o.back?o.back[1]:LAB?'animal-lab.html':'ocean.html#wild='+o.place}
const sw=(id,on,t)=>`<label class="sw"><input type="checkbox" id="${id}" ${on?'checked':''}><span>${t}</span></label>`;
function options(){sheet(`<h2>Taking a rest</h2><div class="more"><button class="btn y" id="mG">▶ Keep playing</button></div><div class="more"><button class="btn" id="mA">↻ Start over</button><button class="btn" id="mL">${BACK}</button></div><div>${sw('oM',!P.mute,'Sound')}${sw('oR',P.read,'Read to me')}</div><div class="keys">${o.keys.map(k=>`<b>${k[0]}</b><span>${k[1]}</span>`).join('')}</div>`);
 $('oM').onchange=e=>{P.mute=!e.target.checked;save();audio();for(const n in loops)if(P.mute)loops[n].g.gain.value=0};$('oR').onchange=e=>{P.read=e.target.checked;save();if(!P.read)try{speechSynthesis.cancel()}catch(x){}};$('mG').onclick=shut;$('mA').onclick=()=>{shut();G.start()};$('mL').onclick=leave}
// next: something to try after this one {img, say, go, url, badge}. He always chooses, and a tap left over from playing doesn't count
function ending(icon,title,text,more,next){G.over=true;P.hero=1;save();tada();untell();sheet(`<div class="pic"><img src="icons/${o.key}.webp" alt="${icon}"></div><h2>${title}</h2><p class="big">${text}</p>${more?`<p>${more}</p>`:''}${next&&next.badge?`<div class="both"><img src="${next.badge}" alt=""><b>New badge: Both Sides of the Bay!</b></div>`:''}${next?`<button class="next" id="mN"><img src="${next.img}" alt=""><span>${next.say}</span><b>${next.go} ▶</b></button>`:''}<div class="more"><button class="btn${next?'':' y'}" id="mG">▶ Keep playing</button><button class="btn" id="mL">${BACK}</button></div>`);if(next){const at=Date.now();$('sheet').classList.add('has-next');$('sheet').scrollTop=0;$('mN').onclick=()=>{if(Date.now()-at<700)return;try{speechSynthesis.cancel()}catch(e){}location.href=next.url}}$('mG').onclick=shut;$('mL').onclick=leave;if(P.read)speak(next?`${title} ${next.say}`:title)}
// ---------- Controls ----------
const inp={keys:new Set(),sx:0,sy:0,x:0,y:0};const st=$('stick');
st.onpointerdown=e=>{audio();st.setPointerCapture(e.pointerId);st.on=true;push(e)};st.onpointermove=e=>{if(st.on)push(e)};st.onpointerup=st.onpointercancel=()=>{st.on=false;inp.sx=inp.sy=0;knob()};
function push(e){const r=st.getBoundingClientRect(),q=r.width*.33;let x=(e.clientX-r.left-r.width/2)/q,y=-(e.clientY-r.top-r.height/2)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const dead=v=>Math.abs(v)<.12?0:v;inp.sx=dead(x);inp.sy=dead(y);knob(x,y)}
function knob(x=0,y=0){const r=(st.clientWidth||172)*.29;$('knob').style.transform=`translate(${x*r}px,${-y*r}px)`}
function aim(dt,k=7){const h=c=>inp.keys.has(c)?1:0,tx=clamp(h('ArrowRight')-h('ArrowLeft')+inp.sx,-1,1),ty=clamp(h('ArrowUp')-h('ArrowDown')+inp.sy,-1,1),e=1-Math.exp(-dt*k);inp.x+=(tx-inp.x)*e;inp.y+=(ty-inp.y)*e}
const still=()=>{inp.sx=inp.sy=inp.x=inp.y=0;inp.keys.clear();st.on=false;knob()};
const gl=$('gl');let look=null,lookT=0;gl.onpointerdown=e=>{audio();if(G.mode!=='play')return;try{gl.setPointerCapture(e.pointerId)}catch(x){}look={x:e.clientX,y:e.clientY,a:o.cam.yaw,b:o.cam.pitch}};gl.onpointermove=e=>{if(!look)return;o.cam.yaw=look.a+(e.clientX-look.x)*.4;o.cam.pitch=clamp(look.b+(e.clientY-look.y)*.006,-.9,1.1);lookT=2.6};gl.onpointerup=gl.onpointercancel=()=>{look=null};
addEventListener('keydown',e=>{if(G.mode!=='play')return;const c=e.code;if(c==='Escape'||c==='KeyP'){e.preventDefault();if($('modal').hidden)options();else shut();return}if(G.paused)return;if(/^Arrow|^Space/.test(c))e.preventDefault();if(e.repeat)return;audio();if(o.key1&&o.key1(c))return;inp.keys.add(c)});
addEventListener('keyup',e=>inp.keys.delete(e.code));addEventListener('blur',()=>inp.keys.clear());document.addEventListener('visibilitychange',()=>{inp.keys.clear();if(document.hidden&&G.mode==='play'&&!G.paused&&!TEST)options();for(const n in loops)if(document.hidden)loops[n].g.gain.value=0});
$('menuB').onclick=options;for(const b of document.querySelectorAll('#play .btn'))b.addEventListener('keydown',e=>{if(e.code==='Space')e.preventDefault()});
// ---------- The clock ----------
function tidy(dt){if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');if(factT>0&&!G.paused&&(factT-=dt)<=0)untell();if(line.length&&factT<=0&&!G.paused&&!(o.hold&&o.hold()))show(line.shift());if(!look){if(lookT>0)lookT-=dt;else{const k=Math.exp(-dt*2.4);o.cam.yaw*=k;o.cam.pitch*=k}}}
let was=0,slow=0,frames=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.06,Math.max(.001,(t-was)/1000));was=t;G.frame(dt);if(!G.paused&&!document.hidden){slow+=dt;if(++frames>=100){if(slow/frames>.027&&(W.sharp||Math.min(devicePixelRatio||1,2))>1)W.sharp=Math.max(1,(W.sharp||Math.min(devicePixelRatio||1,2))-.25);slow=frames=0}}else slow=frames=0}; // a slow tablet draws a slightly softer picture
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function begin(world,tests){const bar=$('bar').firstElementChild;save();try{await W.init($('gl'),p=>{bar.style.width=p*55+'%'});await world.init();bar.style.width='75%';await wait(20);await world.load()}catch(e){$('loadT').innerHTML='This device can’t show 3D right now. Try another browser or device.<br><br><a class="btn" href="'+(o.back?o.back[1]:'ocean.html')+'">'+(o.back?o.back[0]:'← Ocean Lab')+'</a>';console.error(e);if(window.STUCK)STUCK(e);return}
 bar.style.width='95%';G.start();$('load').hidden=true;G.ready=true;if(TEST){const s=document.createElement('script');s.src=tests;document.body.append(s)}else requestAnimationFrame(loop)}
let seed=1;const rnd=()=>TEST?(seed=(seed*16807)%2147483647)/2147483647:Math.random();
Object.assign(G,{P,options,leave,win,saved:read,inp});
return{$,TEST,P,save,forget:()=>{line.length=0;untell()},touch,speak,audio,tone,sweep,hum,chime,tada,toast,coach,fact,untell,goal,ticks,win,sheet,shut,leave,ending,inp,aim,still,knob,tidy,begin,rnd,clamp}};
