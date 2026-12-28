// Sky Lab: the game. Fly a seaplane over the cities of Ocean Lab, through rings, past famous sights, and splash down in the bay.
// The idea of a gate course that ends with a scored landing, and the sounds, come from Skyward by Arjune Mirchandani (MIT license, see SKYWARD-LICENSE.txt).
(()=>{
'use strict';
const S=SKYSIM,W=SEAWORLD,A=W.air,Y=SKYTOURS,$=i=>document.getElementById(i),{clamp,mix}=S,TEST=/[?&]test/.test(location.search),memory={};
const store={get(k){if(TEST)return memory[k]||null;try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){if(TEST){memory[k]=v;return}try{localStorage.setItem(k,v)}catch(e){}}};
const KEY='bb-orbit-lab-v1',read=k=>{try{const v=JSON.parse(store.get(k));return v&&typeof v==='object'?v:null}catch(e){return null}};
const P=Object.assign({stars:{},perfect:{},mute:false,read:false,help:true,pilot:false},(read(KEY)||{}).air),save=()=>store.set(KEY,JSON.stringify(Object.assign(read(KEY)||{},{air:P}))); // kept inside Orbit Lab's save, like Ocean Lab, so the backup file has it
const G=window.__sky={P,mode:'load',p:null,city:null,R:null,plan:null,ring:0,got:0,miss:0,seen:null,phase:'',free:false,sun:'day',paused:false,hist:0};
const inp={keys:new Set(),sx:0,sy:0,x:0,y:0,idle:0}; // sx, sy: the stick on the screen. Tilt control can feed the same two numbers later.
const CITY=W.city.CITY,name=n=>Y.title(n),HOURS={day:n=>CITY[n].hour||10.5,sunset:()=>17.75,night:()=>22};

// ---------- Voice and sounds ----------
function speak(t,pitch=1){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[^\p{L}\p{N}\p{P}\s]/gu,''));u.rate=.92;u.pitch=pitch;speechSynthesis.speak(u)}catch(e){}}
let ac=null,out,eng,engF,engO=[],bed,air,rumble,hiss;
function audio(){if(P.mute||TEST)return;try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;ac=new C();out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);engF=ac.createBiquadFilter();engF.type='lowpass';engF.frequency.value=600;engF.Q.value=2;engF.connect(out);eng=ac.createGain();eng.gain.value=0;eng.connect(engF);
  for(const[t,d]of[['sawtooth',0],['square',9],['sawtooth',-11]]){const o=ac.createOscillator();o.type=t;o.detune.value=d;o.frequency.value=60;o.connect(eng);o.start();engO.push(o)}
  const n=ac.sampleRate*4;bed=ac.createBuffer(1,n,ac.sampleRate);const b=bed.getChannelData(0);for(let i=0;i<n;i++)b[i]=Math.random()*2-1;
  const layer=(type,f,q)=>{const s=ac.createBufferSource();s.buffer=bed;s.loop=true;const l=ac.createBiquadFilter(),g=ac.createGain();l.type=type;l.frequency.value=f;l.Q.value=q;g.gain.value=0;s.connect(l);l.connect(g);g.connect(out);s.start(0,Math.random()*3);return{l,g}};air=layer('lowpass',600,.7);hiss=layer('bandpass',900,.6)}
  if(ac.state==='suspended')ac.resume()}catch(e){ac=null}}
function hum(p){if(!ac||!eng)return;const t=ac.currentTime,on=G.mode==='fly'&&!G.paused&&!P.mute&&!document.hidden?1:0,sp=p.v*4.5;for(const o of engO)o.frequency.setTargetAtTime(44+p.thr*42+sp*.12,t,.09);eng.gain.setTargetAtTime(p.off?0:on*(.028+p.thr*.055),t,.12);engF.frequency.setTargetAtTime(380+sp*2.6,t,.15);const r=clamp((p.v-10)/70,0,1);air.g.gain.setTargetAtTime(on*r*r*.2,t,.12);air.l.frequency.setTargetAtTime(340+p.v*30,t,.16);hiss.g.gain.setTargetAtTime(on*(p.wet?clamp(p.v/22,0,1)*.1:0),t,.1)}
function tone(f,d,v,type='sine',wait=0){if(!ac||P.mute)return;const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)}
const chime=n=>{const b=520*Math.pow(1.0595,Math.min(n,12)*2);tone(b,.18,.22,'triangle');tone(b*1.5,.3,.16,'sine',.07)};
function sweep(f0,f1,f2,d,v,q=1.2){if(!ac||P.mute)return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bed;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d*.3);f.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.18);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*2);s.stop(t+d+.1)}
const whoosh=()=>sweep(320,2400,340,.36,.16),splashS=k=>sweep(900,1500,260,.5+.6*k,.18+.22*k,.5),boing=()=>{if(!ac||P.mute)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(130,t);for(let i=1;i<9;i++)o.frequency.linearRampToValueAtTime(130+i*38+(i%2?70:-40),t+i*.055);g.gain.setValueAtTime(.24,t);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g);g.connect(out);o.start(t);o.stop(t+.65)},tada=()=>{tone(660,.24,.2,'triangle');tone(880,.24,.2,'triangle',.15);tone(1320,.5,.18,'triangle',.3)};

// ---------- Little messages ----------
let toastT=0,factT=0;function toast(t,s=2){$('toast').textContent=t;$('toast').classList.add('on');toastT=s}
const FD=G.fold=FOLD(P,save,{tap:()=>{audio();tone(620,.08,.1,'triangle')}});
function coach(t,read=true){if(G.say===t)return;G.say=t;$('cT').textContent=t;FD.news();if(P.read&&read&&!TEST)speak(t)}
function fact(s){G.fact=s;$('fN').textContent=s.name;$('fT').textContent=s.fact;$('fact').hidden=false;$('play').classList.add('told');factT=9;if(P.read&&!TEST)speak(s.name+'. '+s.fact)}
const untell=()=>{$('fact').hidden=true;$('play').classList.remove('told');factT=0};$('fact').onclick=untell;$('fR').onclick=e=>{e.stopPropagation();speak(G.fact.name+'. '+G.fact.fact);factT=12};

// ---------- Starting a flight ----------
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function fly(n,free){audio();shut();$('home').hidden=true;untell();$('load').hidden=false;$('load').classList.add('go');$('loadT').textContent=`Flying to ${name(n)}…`;$('bar').firstElementChild.style.width='60%';G.mode='load';if(!TEST)await wait(60);start(n,free);$('load').hidden=true;audio()}
function start(n,free){leave();const R=G.R=A.load(n),L=R.env.lane,a=L.h*S.D;G.city=n;G.free=!!free;G.plan=Y.plan(R);G.p=S.make({x:L.x-Math.sin(a)*L.len*.42,y:L.y-Math.cos(a)*L.len*.42,h:L.h});G.ring=G.got=G.miss=0;G.seen=new Set();G.perfect=false;G.phase='takeoff';G.air=G.watch=0;G.hitT=G.lookT=-99;G.done=false;G.paused=false;G.say='';
 Object.assign(G,{s:{mode:'bay',lat:SEALOG.PLACES.find(q=>q[0]===n)[1],lon:0,x:0,y:0,h:0,t:HOURS[G.sun](n)*3600,warp:1,sky0:60,fog:0,wind:{from:L.h,kn:6}}}); // planes take off into the wind
 A.setRings(free?[]:G.plan.rings);Object.assign(A.cam,{mode:G.camMode||0,yaw:0,pitch:0,snap:true,shift:null,fov:0});A.px=G.p.x;A.py=G.p.y;inp.sx=inp.sy=inp.x=inp.y=0;inp.keys.clear();knob();thr(0);
 marks();mapBase();$('snowB').hidden=n!=='Portland';G.mode='fly';$('play').hidden=false;$('home').hidden=true;$('tricks').hidden=true;if(A.hero&&!TEST)A.hero.play('Wave',{once:true});hud(true);guide()}
function guide(){if(G.school)return SC().guide();const big=G.rex&&G.rex.say();if(big){$('lever').classList.remove('glow');$('stick').classList.toggle('glow',!!G.stomp&&G.stomp.on&&!G.stomp.towers);return coach(big)}const p=G.p,touch=matchMedia('(pointer:coarse)').matches,up=P.pilot?(touch?'Pull the stick back':'Press the ⬇ arrow'):(touch?'Push the stick up':'Press the ⬆ arrow');$('lever').classList.toggle('glow',G.phase==='takeoff'&&p.thr<.5||G.phase==='land'&&p.thr>.15);$('stick').classList.toggle('glow',G.phase==='takeoff'&&p.thr>=.5&&p.v>14);
 if(G.phase==='takeoff')coach(p.thr<.5?(touch?'Slide the red lever up to FAST!':'Slide the red lever up to FAST, or hold W.'):p.v<17?'Here we go! The plane needs speed before it can fly.':`${up} to take off!`);
 else if(G.phase==='tour')coach(G.free?'Fly anywhere you like! Look for the white name tags.':G.ring===0?'You’re flying! Go through the gold ring.':G.ring<3?'The wings hold you up. Tip them to turn!':G.ring<6?'Follow the gold rings and look for famous places.':'Great flying, Captain! Keep following the rings.',G.ring===0||G.free);
 else if(G.phase==='land')coach(p.z>90?'Time to land! Slide the lever down to SLOW.':p.thr>.15?'Slide the lever down to SLOW and glide to the buoys.':'Nice and easy… let her float down onto the water.');
 else if(G.phase==='wet')coach('Splash! Slide the lever to FAST to fly again.')}
G.start=start;G.fly=fly;
// a landing beside the Fish Pier opens it (pier.html), and he takes off from there afterward
const F=window.PORTLAND&&PORTLAND.FISH,atPier=()=>!!(F&&G.city==='Portland'&&!G.school&&G.mode==='fly'&&G.p.wet&&G.p.v<9&&F.close(G.p.x,G.p.y)),tieUp=()=>{save();location.href='pier.html#from=plane'};$('tieB').onclick=tieUp;G.atPier=atPier;
// the time machine: he leaves the plane in the sky, and finds it in the very same spot
const TIME=window.PORTLAND,timeOn=()=>!!(TIME&&G.city==='Portland'&&!G.school&&G.mode==='fly'&&!atPier()&&G.phase!=='done');
function longAgo(){const p=G.p;P.spot={x:p.x,y:p.y,z:p.z,h:p.h,v:p.v,thr:p.thr,wet:p.wet,free:G.free,ring:G.ring,got:G.got,miss:G.miss,phase:G.phase,seen:[...G.seen],snow:TIME.snowOn};save();location.href=TIME.timeSide(p.x,p.y)+'.html#from=plane'}$('timeB').onclick=()=>{tone(520,.12,.14,'triangle');longAgo()};
function fromTime(){const q=P.spot,p=G.p;if(!q||!isFinite(q.x+q.y+q.z+q.h+q.v+q.thr))return;Object.assign(p,{x:q.x,y:q.y,z:q.z,h:q.h,v:q.v,wet:!!q.wet});if(!q.wet){p.z=Math.max(60,q.z);p.v=Math.max(34,q.v)}
 G.ring=q.ring;G.got=q.got;G.miss=q.miss;G.phase=q.phase;G.seen=new Set(q.seen);G.plan.rings.forEach((r,i)=>{if(i<G.ring)r.got=true});if(!!q.snow!==TIME.snowOn)$('snowB').click();thr(q.thr);A.px=p.x;A.py=p.y;A.cam.snap=true;hud(true);guide();toast('Back in the plane!',1.8)}Object.assign(G,{guide,fromTime,timeOn,timePage:()=>TIME.timeSide(G.p.x,G.p.y)});
function fromPier(){const p=G.p;Object.assign(p,{x:F.out[0],y:F.out[1],h:F.outH,v:0,thr:0});G.phase='wet';A.px=p.x;A.py=p.y;A.cam.snap=true;hud(true);guide();toast('Back in the plane!',1.8)}G.fromPier=fromPier;
const SC=()=>window.SKYSCHOOL,leave=()=>{G.school=A.school=false;G.hold=false;if(G.rex)G.rex.leave();SC().leave();A.dock.hide();A.cam.at=null;A.cam.fade=0};
// the first mission: check the plane with Gizmo, then learn to fly with Captain Waffle
async function school(){audio();shut();$('home').hidden=true;untell();$('load').hidden=false;$('load').classList.add('go');$('loadT').textContent='Rolling out the seaplane…';$('bar').firstElementChild.style.width='60%';G.mode='load';await wait(40);await A.dock.load();start('Sydney',true);SC().start();$('load').hidden=true;audio()}G.fly1=school;

// ---------- One moment of flying ----------
function tick(dt){const p=G.p,E=G.R.env,K=inp.keys,k=c=>K.has(c)?1:0;
 // the arrow keys and the stick both ease toward where he points them
 const flip=P.pilot?-1:1,kx=k('ArrowRight')-k('ArrowLeft'),ky=(k('ArrowUp')-k('ArrowDown'))*flip,tx=clamp(kx+inp.sx,-1,1),ty=clamp(ky+inp.sy*flip,-1,1),e=1-Math.exp(-dt*7);inp.x+=(tx-inp.x)*e;inp.y+=(ty-inp.y)*e;
 if(k('KeyW'))thr(p.thr+dt*.8);if(k('KeyS'))thr(p.thr-dt*.8);
 inp.idle=Math.hypot(tx,ty)>.08?0:inp.idle+dt;if(G.school&&SC().tick(dt))return;const next=!G.free&&G.plan.rings[G.ring];let ix=inp.x,iy=inp.y;
 // Captain Waffle helps: with hands off, she steers herself gently to the next ring or the landing buoys
 if(P.help&&!p.wet&&!G.free&&!p.trick&&!G.hold){const g=next||S.approach(p,E.lane),q=S.pilot(p,g),hand=clamp(1-Math.hypot(tx,ty)*1.3,0,1)*clamp(inp.idle*1.4,.25,1);ix=clamp(ix+q.x*.8*hand,-1,1);iy=clamp(iy+(next||p.thr>.18?q.y:g.far?q.y:clamp(q.y,-.2,0))*.85*hand,-1,1)}
 const o={x:p.x,y:p.y,z:p.z};p.cx=ix;p.cy=iy;S.step(p,{x:ix,y:iy},E,dt,P.help);
 for(const v of p.events.splice(0))happen(v);
 for(const v of A.crumble.check(p))crumble(v);
 if(next&&!p.wet){const c=S.crossed(o,p,next);if(c===1){next.got=true;G.got++;G.ring++;chime(G.got);whoosh();A.stars(p);if(A.hero&&G.got%5===0&&!TEST)A.hero.play('Jump',{once:true});last()}else if(c===-1){G.miss++;G.ring++;toast('Missed it. That’s OK, keep going!');last()}
  else if(G.ring>0){ // flew far past the ring: move on
   const n=G.plan.rings[G.ring],d=Math.hypot(p.x-n.x,p.y-n.y),b=(p.x-n.x)*Math.sin(n.h*S.D)+(p.y-n.y)*Math.cos(n.h*S.D);if(b>40&&d>230){let j=G.ring,best=1e9;for(let i=G.ring+1;i<G.plan.rings.length;i++){const r=G.plan.rings[i],q=Math.hypot(p.x-r.x,p.y-r.y);if(q<best){best=q;j=i}}if(j>G.ring){G.miss+=j-G.ring;G.ring=j;last()}}}}
 for(const s of G.plan.sights)if(!G.seen.has(s.name)&&!p.wet&&Math.hypot(p.x-s.x,p.y-s.y)<s.near){G.seen.add(s.name);tone(990,.2,.16,'sine');tone(1480,.35,.12,'sine',.1);fact(s);if(G.free&&G.seen.size===G.plan.sights.length)toast('You found every sight!',2.6)}
 if(!p.wet&&p.warn&&p.t>(G.warnT||0)){G.warnT=p.t+4;tone(420,.12,.1,'square');tone(420,.12,.1,'square',.18)}}
function last(){if(G.ring>=G.plan.rings.length&&G.phase==='tour'){G.phase='land';toast('All the rings are done. Time to land!',2.6);tada()}}
function happen(v){const p=G.p;if(G.school&&SC().happen(v))return;
 if(v.k==='takeoff'){G.phase=G.free?'tour':G.ring>=G.plan.rings.length?'land':'tour';toast('We’re flying!',1.6);chime(4);A.splash(p,.6)}
 if(v.k==='boing'){boing();A.stars(p,14);toast(['Boing!','Whoa! Up and over!','Bouncy!'][Math.floor(Math.random()*3)],1.4)}
 if(v.k==='skip'){splashS(.6);A.splash(p,.8);toast('Skip! Try it slower and softer.',1.8)}
 if(v.k==='home')toast('Let’s head back to the city!',2);
 if(v.k==='shore'&&p.t>(G.shoreT||0)){G.shoreT=p.t+4;thr(0);toast('That’s land! Turn around.',1.8)}
 if(v.k==='land'){splashS(clamp(v.down/6,.2,1));A.splash(p,clamp(.4+v.down/8,.4,1.2));const soft=v.down<2.6;G.down=v;if(G.phase==='land'){G.perfect=v.inLane&&v.score>=60;G.phase='done';toast(G.perfect?'Perfect landing!':soft?'Soft as a feather!':'Splash!',2);G.end=1.9}else{G.phase='wet';toast(soft?'Soft as a feather!':'Splash!',1.8)}}
 if(v.k==='trick'){toast(v.kind==='loop'?'Loop-the-loop!':'Barrel roll!',1.5);tada()}}
// an easter egg in Just Fly: every tall tower is made of toy blocks (see sky-crumble.js). They fall when he flies into them, and build themselves back up
A.crumble.on=()=>G.mode==='fly'&&G.free&&!G.school;
function crumble(v){if(v==='hit'){ // look back to watch it fall: always for a landmark, but only now and then for a plain tower, so he can see where he's going
  const t=G.p.t,big=A.crumble.here().big,again=t-G.hitT<.7;G.hitT=t;if(big||!(G.watch>0)&&t-G.lookT>14){G.watch=big?4.2:2.6;G.lookT=t}if(again)return;toast('CRUMBLE!',1.6);sweep(900,260,70,.5,.5,.6);sweep(150,110,45,3.2,.7,.5);for(let i=0;i<14;i++)tone(170+Math.random()*420,.07,.16,'square',.1+Math.random()*2.2)}if(v==='up'){toast('Block by block…',2);for(let i=0;i<22;i++)tone(260*Math.pow(1.0595,i),.09,.13,'triangle',i*.17)}if(v==='done'){toast('Good as new!',1.8);tada()}}
function trick(k){const p=G.p;if(G.mode!=='fly'||G.stomp||G.paused||G.school||p.wet||p.trick||p.hop)return;const g=Math.max(0,G.R.env.top(p.x,p.y));if(p.z<g+16){toast('Fly higher first!',1.4);return}p.trick={k,t:0,side:inp.x<-.1?-1:1};whoosh();if(A.hero&&!TEST)A.hero.play('Wave',{once:true})}

// ---------- The end of a tour ----------
function finish(){if(G.school)return SC().finish();const n=G.plan.rings.length,a=G.got>=n-2,b=G.seen.size>=G.plan.sights.length,st=[a,b,true],c=st.filter(Boolean).length,first=!P.stars[G.city];P.stars[G.city]=Math.max(P.stars[G.city]||0,c);if(G.perfect)P.perfect[G.city]=1;save();G.done=true;tada();const i=Y.ORDER.indexOf(G.city),nx=[...Y.ORDER.slice(i+1),...Y.ORDER.slice(0,i)].find(q=>!P.stars[q])||Y.ORDER[(i+1)%Y.ORDER.length];
 sheet(`<div class="stars">${'⭐'.repeat(c)}${'☆'.repeat(3-c)}</div><h2>You toured ${name(G.city)}!</h2><ul class="chk"><li class="${a?'':'no'}">${a?'⭐':'☆'} Rings: ${G.got} of ${n}</li><li class="${b?'':'no'}">${b?'⭐':'☆'} Sights: ${G.seen.size} of ${G.plan.sights.length}</li><li>⭐ ${G.perfect?'Perfect landing between the buoys!':G.down&&G.down.inLane?'You landed between the buoys!':'Splashdown!'}</li></ul>
 <div class="more"><button class="btn y" id="mN">Next: ${name(nx)} ▶</button></div><div class="more"><button class="btn" id="mA">↻ Again</button>${G.city==='Portland'?'<button class="btn" id="mP">🐟 Visit the Fish Pier</button>':''}<button class="btn" id="mF">🕊️ Just fly here</button><button class="btn" id="mH">🏠 Cities</button></div>`);
 if($('mP'))$('mP').onclick=tieUp;$('mN').onclick=()=>fly(nx);$('mA').onclick=()=>fly(G.city);$('mF').onclick=()=>{shut();G.free=true;G.phase='wet';A.setRings([]);hud(true)};$('mH').onclick=home;if(P.read&&!TEST)speak(`You toured ${name(G.city)}! You got ${c} star${c>1?'s':''}.`)}

// ---------- Windows ----------
function sheet(h){$('sheet').innerHTML=h;$('modal').hidden=false;G.paused=true;const b=$('sheet').querySelector('button');if(b)b.focus({preventScroll:true})}
function shut(){$('modal').hidden=true;G.paused=false}
const sw=(id,on,t,d='')=>`<label class="sw"><input type="checkbox" id="${id}" ${on?'checked':''}><span>${t}${d?`<small>${d}</small>`:''}</span></label>`;
function options(){const f=G.mode==='fly';sheet(`<h2>${f?'Taking a break':'Settings'}</h2>${f?`<div class="more"><button class="btn y" id="mG">▶ Keep flying</button></div><div class="more"><button class="btn" id="mA">↻ Start over</button><button class="btn" id="mF">${G.school?'⏭ Skip ahead':G.free?'⭕ Ring tour':'🕊️ Just fly'}</button><button class="btn" id="mH">🏠 Cities</button></div>`:''}
 <div>${sw('oM',!P.mute,'Sound')}${sw('oR',P.read,'Read to me')}${sw('oH',P.help,'Captain Waffle helps','Let go of the stick and the plane steers itself to the next ring.')}${sw('oP',P.pilot,'Fly like a real pilot','Pull back to go up. Push forward to go down.')}</div>
 <div class="keys"><b>⬅ ➡ ⬆ ⬇</b><span>Steer</span><b>W S</b><span>Faster, slower</span><b>L R</b><span>Loop, roll</span><b>C</b><span>Camera</span><b>Drag</b><span>Look around</span></div>${f?'':'<div class="more"><button class="btn y" id="mG">OK</button></div>'}`);
 $('oM').onchange=e=>{P.mute=!e.target.checked;save();audio();if(G.p)hum(G.p)};$('oR').onchange=e=>{P.read=e.target.checked;save();if(!P.read)try{speechSynthesis.cancel()}catch(x){}};$('oH').onchange=e=>{P.help=e.target.checked;save()};$('oP').onchange=e=>{P.pilot=e.target.checked;save();labels()};
 $('mG').onclick=()=>{shut();if(G.done&&G.mode==='fly')finish()};if(f){$('mA').onclick=()=>G.school?school():fly(G.city,G.free);$('mF').onclick=()=>{if(G.school){shut();SC().skip()}else fly(G.city,!G.free)};$('mH').onclick=home}}
G.labels=labels;function labels(){if(G.stomp)return;$('sU').textContent=P.pilot?'DOWN':'UP';$('sD').textContent=P.pilot?'UP':'DOWN'}
function home(){shut();leave();G.mode='home';$('play').hidden=true;$('home').hidden=false;untell();try{speechSynthesis.cancel()}catch(e){}const nx=P.school||Object.keys(P.stars).length?Y.ORDER.find(n=>!P.stars[n]):null,F=window.SKYFACES;$('list').innerHTML=`<button class="btn city school ${P.school?'':'next'}" id="hSchool"><i><img src="${F.gizmo}" alt=""><img src="${F.waffle}" alt=""></i><span><b>${P.school?'':'Start here: '}Flight School</b><small>Check the plane with Gizmo, then learn to fly with Captain Waffle!</small></span>${P.school?'<span class="s">🎖️</span>':''}</button>`+[...Y.ORDER.slice(-1),...Y.ORDER.slice(0,-1)].map(n=>{const s=P.stars[n]||0,t=Y.TOURS[n];return`<button class="btn city ${n===nx?'next':''}" data-n="${n}"><i>${t.icon}</i><span><b>${name(n)}</b><small>${t.where==='Panama'?'Central America':t.where}</small><span class="s" aria-label="${s} of 3 stars">${'⭐'.repeat(s)}${'☆'.repeat(3-s)}${P.perfect[n]?' 🎯':''}${P.rex&&P.rex[n]?' 🦖':''}</span></span></button>`}).join('');
 $('list').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>fly(b.dataset.n));$('hSchool').onclick=school;demo()}
// behind the city list, the robot pilot flies around
function demo(){const n=G.city||'Sydney',R=G.R&&G.R.name===n?G.R:G.R=A.load(n);G.city=n;G.plan=Y.plan(R);A.setRings([]);const r=G.plan.rings[2];G.p=S.make({x:r.x,y:r.y,z:Math.max(105,r.z+50),h:r.h,v:40,thr:.45,wet:false});G.demo=3;G.s={mode:'bay',lat:0,lon:0,x:0,y:0,h:0,t:HOURS.day(n)*3600,warp:1,sky0:60,fog:0,wind:{from:R.env.lane.h,kn:6}};Object.assign(A.cam,{mode:0,yaw:28,pitch:.08,snap:true,shift:innerWidth>980?[-.27,-.04]:innerWidth>700?[-.24,-.2]:[0,-.05]});A.px=G.p.x;A.py=G.p.y;if(!P.stars[n]&&G.s.lat===0)G.s.lat=SEALOG.PLACES.find(q=>q[0]===n)[1]}
function drift(dt){const p=G.p,l=G.plan.rings,g=l[G.demo%l.length],q=S.pilot(p,{...g,z:Math.max(105,g.z+50)},.8);const o={...p};p.cx=q.x;p.cy=q.y;S.step(p,q,G.R.env,dt,true);p.events.length=0;if(S.crossed(o,p,{...g,r:300})||Math.hypot(p.x-g.x,p.y-g.y)<40)G.demo++;if(p.wet){p.wet=false;p.z=40;p.v=40}A.cam.yaw=28+18*Math.sin(p.t*.12)}

// ---------- Controls ----------
function thr(v){const p=G.p;p.thr=clamp(v,0,1);const h=Math.round(p.thr*100);$('slot').style.setProperty('--p',h+'%');const t=$('lever').clientHeight||212;$('grip').style.bottom=50+p.thr*(t-106)+'px';$('lever').setAttribute('aria-valuenow',h)}
const lev=$('lever');lev.onpointerdown=e=>{audio();lev.setPointerCapture(e.pointerId);lev.on=true;pull(e)};lev.onpointermove=e=>{if(lev.on)pull(e)};lev.onpointerup=lev.onpointercancel=()=>{lev.on=false};
function pull(e){const r=lev.getBoundingClientRect();thr((r.bottom-53-e.clientY)/(r.height-106))}
const st=$('stick');st.onpointerdown=e=>{audio();st.setPointerCapture(e.pointerId);st.on=true;push(e)};st.onpointermove=e=>{if(st.on)push(e)};st.onpointerup=st.onpointercancel=()=>{st.on=false;inp.sx=inp.sy=0;knob()};
function push(e){const r=st.getBoundingClientRect(),q=r.width*.33;let x=(e.clientX-r.left-r.width/2)/q,y=-(e.clientY-r.top-r.height/2)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const dead=v=>Math.abs(v)<.12?0:v;inp.sx=dead(x);inp.sy=dead(y);knob(x,y)}
function knob(x=0,y=0){const r=(st.clientWidth||172)*.29;$('knob').style.transform=`translate(${x*r}px,${-y*r}px) rotate(${x*28}deg)`}
// drag the picture to look around
const gl=$('gl');let look=null,lookT=0;gl.onpointerdown=e=>{audio();if(G.mode!=='fly')return;gl.setPointerCapture(e.pointerId);look={x:e.clientX,y:e.clientY,a:A.cam.yaw,b:A.cam.pitch}};gl.onpointermove=e=>{if(!look)return;A.cam.yaw=look.a+(e.clientX-look.x)*.35;A.cam.pitch=clamp(look.b+(e.clientY-look.y)*.006,-.45,1);lookT=2.2};gl.onpointerup=gl.onpointercancel=()=>{look=null};
addEventListener('keydown',e=>{if(G.mode!=='fly')return;const c=e.code;if(c==='Escape'||c==='KeyP'){e.preventDefault();if($('modal').hidden)options();else if(!G.done)shut();return}if(G.paused)return;if(/^Arrow|^Space/.test(c))e.preventDefault();if(e.repeat)return;audio();inp.keys.add(c);if(c==='KeyL')trick('loop');if(c==='KeyR')trick('roll');if(c==='KeyC'&&!G.stomp)$('camB').click()});
addEventListener('keyup',e=>inp.keys.delete(e.code));addEventListener('blur',()=>inp.keys.clear());document.addEventListener('visibilitychange',()=>{inp.keys.clear();if(document.hidden&&G.mode==='fly'&&!G.paused)options();if(G.p)hum(G.p)});
$('camB').onclick=()=>{G.camMode=A.cam.mode=((G.camMode||0)+1)%3;A.cam.yaw=A.cam.pitch=0;toast(['Behind the plane','Close up','Pilot’s seat'][A.cam.mode],1.2)};
$('sunB').onclick=()=>{G.sun={day:'sunset',sunset:'night',night:'day'}[G.sun];G.s.t=HOURS[G.sun](G.city)*3600;$('sunB').textContent={day:'☀️',sunset:'🌇',night:'🌙'}[G.sun];toast({day:'Good morning!',sunset:'Sunset',night:'City lights!'}[G.sun],1.2)};
const HB=window.PORTLAND;$('snowB').onclick=()=>{HB.setSnow(!HB.snowOn);$('snowB').textContent=HB.snowOn?'❄️':'☀️';toast(HB.snowOn?'Brrr! It’s Christmastime!':'Hello, summer!',1.4)};
// in Portland the train toots when he flies close, and the bridge rings its bell
HB.event=(k,d)=>{if(G.mode!=='fly'||G.paused||G.city!==HB.NAME)return;if(k==='whistle')[0,.42,.86].forEach((t,i)=>[466,554,698].forEach(f=>tone(f,i<2?.34:1.25,.05,'square',t)));if(k==='bridge')for(let i=0;i<4;i++)tone(1175,.25,.09,'sine',i*.3)};
$('menuB').onclick=options;$('hOpt').onclick=options;$('loopB').onclick=()=>trick('loop');$('rollB').onclick=()=>trick('roll');

// ---------- Name tags, the arrow, the map and the numbers ----------
let tags=[];function marks(){tags.forEach(t=>t.el.remove());tags=G.plan.sights.map(s=>{const el=document.createElement('div');el.className='lb';el.textContent=s.name;$('marks').append(el);return{s,el}})}
const mapC=document.createElement('canvas');mapC.width=mapC.height=360;let MZ=2700,mapAt=[0,0];
function mapBase(){const g=mapC.getContext('2d'),R=G.R,N=180,im=g.createImageData(360,360);mapAt=R.env.mid;MZ=R.c.own?4100:2700;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*MZ+mapAt[0],y=(.5-(j+.5)/N)*MZ+mapAt[1],l=R.env.land(x,y),c=l<0?[47,140,230]:l>40?[176,196,120]:[150,214,120];for(let a=0;a<2;a++)for(let b=0;b<2;b++)im.data.set([...c,255],((j*2+a)*360+i*2+b)*4)}g.putImageData(im,0,0);
 g.fillStyle='#b8a9b9';for(const b of R.X.box){if(b.h<9)continue;const[x,y]=R.fwd(b.u,b.v);g.fillRect((x-mapAt[0])/MZ*360+180-1,180-(y-mapAt[1])/MZ*360-1,2.4,2.4)}}
function map(){const c=$('map');if(!c.offsetWidth)return;const g=c.getContext('2d'),p=me(),span=1150,k=300/span,at=(x,y)=>[(x-p.x)*k+150,150-(y-p.y)*k];g.save();g.fillStyle='#8fd37a';g.fillRect(0,0,300,300);g.imageSmoothingEnabled=true;const q=MZ*k;const[x0,y0]=at(mapAt[0]-MZ/2,mapAt[1]+MZ/2);g.drawImage(mapC,x0,y0,q,q);
 const L=G.R.env.lane,a=L.h*S.D,A0=at(L.x-Math.sin(a)*L.len/2,L.y-Math.cos(a)*L.len/2),A1=at(L.x+Math.sin(a)*L.len/2,L.y+Math.cos(a)*L.len/2);g.lineCap='round';g.strokeStyle='#130d2b';g.lineWidth=17;g.beginPath();g.moveTo(...A0);g.lineTo(...A1);g.stroke();g.strokeStyle='#ff9f43';g.lineWidth=11;g.stroke();
 for(const s of G.plan.sights){const[x,y]=at(s.x,s.y);g.beginPath();g.arc(x,y,9,0,7);g.fillStyle=G.seen.has(s.name)?'#3fbf73':'#ffffff';g.fill();g.lineWidth=3.5;g.strokeStyle='#130d2b';g.stroke()}
 if(!G.free)G.plan.rings.forEach((r,i)=>{if(i<G.ring)return;const[x,y]=at(r.x,r.y);g.beginPath();g.arc(x,y,i===G.ring?11:6,0,7);g.lineWidth=i===G.ring?8:5;g.strokeStyle='#130d2b';g.stroke();g.lineWidth=i===G.ring?4.5:2.5;g.strokeStyle=i===G.ring?'#ffd93d':'#bfeaff';g.stroke()});
 g.translate(150,150);g.rotate(p.h*S.D);g.beginPath();g.moveTo(0,-19);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.closePath();g.fillStyle=G.stomp?'#3fbf73':'#e63946';g.fill();g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#130d2b';g.stroke();g.restore();
 g.font='26px Bangers,Impact';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#130d2b';g.fillStyle='#fff';g.strokeText('N',150,28);g.fillText('N',150,28)}
const me=()=>G.stomp?G.stomp.p:G.p,WINDS=['N','NE','E','SE','S','SW','W','NW'];let hudT=0;
function hud(now){hudT-=1;if(hudT>0&&!now)return;hudT=5;const p=G.p,n=G.plan.rings.length;$('tieB').hidden=!atPier();$('timeB').hidden=!timeOn();if(G.stomp){G.rex.hud();guide();map();return}if(G.rex)G.rex.hud();$('nums').innerHTML=`<div><small>Speed</small><b>${Math.round(p.v*2.237)} mph</b></div><div><small>Height</small><b>${p.wet?0:Math.round((p.z-S.FLOATS)*3.28)} ft</b></div><div><small>Heading</small><b>${WINDS[Math.round(p.h/45)%8]} ${Math.round(p.h)%360}°</b></div>`;
 $('cR').innerHTML=G.free?`<span>🕊️ ${name(G.city)}</span><span>👀 ${G.seen.size}/${G.plan.sights.length}</span>`:`<span>⭕ ${Math.min(G.got,n)}/${n}</span><span>👀 ${G.seen.size}/${G.plan.sights.length}</span><span>${name(G.city)}</span>`;$('tricks').hidden=p.wet||p.z<34||!!p.trick||!!G.school;guide();map()}
function over(){const p=me(),w=innerWidth,h=innerHeight;if(G.school)SC().over();for(const t of tags){const d=Math.hypot(t.s.x-p.x,t.s.y-p.y),q=A.project(t.s.x,t.s.y,t.s.z+34),on=q.on&&d<950&&d>45&&q.x>-60&&q.x<w+60&&q.y>40&&q.y<h;t.el.hidden=!on;if(on){t.el.style.transform=`translate(${q.x}px,${q.y}px) translate(-50%,-100%) scale(${clamp(1.15-d/1900,.7,1)})`;t.el.classList.toggle('ok',G.seen.has(t.s.name))}}
 // the arrow shows the way when the next ring is off the screen
 const L=G.R.env.lane,g=G.free?null:G.plan.rings[G.ring]||(G.phase==='land'?{x:L.x,y:L.y,z:0}:null),el=$('arrow');if(!g||p.wet){el.hidden=true;return}const q=A.project(g.x,g.y,g.z),d=S.wrap(Math.atan2(g.x-p.x,g.y-p.y)/S.D-p.h),m=70,inside=q.on&&q.x>m&&q.x<w-m&&q.y>m&&q.y<h-60;el.hidden=inside&&!!G.plan.rings[G.ring];if(el.hidden)return;
 if(inside){el.style.transform=`translate(${q.x}px,${q.y-46+Math.sin(p.t*5)*6}px) rotate(180deg)`;return}const a=Math.abs(d)<60&&q.on?Math.atan2(q.x-w/2,-(q.y-h/2)):d*S.D,c=Math.sin(a),e=-Math.cos(a),r=Math.min((w/2-m)/Math.max(.001,Math.abs(c)),(h*.5-m-30)/Math.max(.001,Math.abs(e)),Math.min(w,h)*.34);el.style.transform=`translate(${w/2+c*r}px,${h*.46+e*r}px) rotate(${a}rad)`}

// ---------- The clock of the game ----------
let was=0;function frame(dt){if(G.mode==='load')return;const go=G.mode==='home'||!G.paused;if(go){if(G.mode==='home'){for(let t=dt;t>1e-4;t-=.02)drift(Math.min(.02,t))}else if(G.stomp)for(let t=dt;t>1e-4;t-=.034)G.rex.tick(Math.min(.034,t));else{for(let t=dt;t>1e-4;t-=.02)tick(Math.min(.02,t));if(G.phase==='done'&&!G.done&&(G.end-=dt)<=0)finish()}}
 if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');if(factT>0&&go&&(factT-=dt)<=0)untell();
 if(G.mode==='fly'&&!look){if(G.watch>0&&go&&!G.stomp){ // look back at the tower while it tumbles
   G.watch-=dt;const q=A.crumble.spot(),p=G.p;if(q&&Math.hypot(q[0]-p.x,q[1]-p.y)>26){const to=G.watch>.9?S.wrap(Math.atan2(q[0]-p.x,q[1]-p.y)/S.D-p.h+17):0;A.cam.yaw+=S.wrap(to-A.cam.yaw)*(1-Math.exp(-dt*4))}}else if(lookT>0)lookT-=dt;else{const k=Math.exp(-dt*3);A.cam.yaw*=k;A.cam.pitch*=k}}
 A.draw(me(),G.s,go?dt:0,{next:G.free||G.mode==='home'?-1:G.ring});if(G.mode==='fly'){over();if(go)hud()}hum(me())}
G.frame=frame;G.hud=hud;G.ui={toast,fact,untell,speak,sheet,shut,chime,tada,tone,sweep,splash:splashS,whoosh,save,last,WINDS};G.saved=()=>read(KEY);G.tick=tick;G.inp=inp;G.thr=thr;G.trick=trick;G.finish=finish;G.home=home;G.hud=hud;
const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.06,Math.max(.001,(t-was)/1000));was=t;frame(dt);
 // a slow tablet draws a slightly softer picture, so flying stays smooth
 if(G.mode==='fly'&&!G.paused&&!document.hidden){slow+=dt;if(++frames>=100){if(slow/frames>.027&&(W.sharp||Math.min(devicePixelRatio||1,2))>1)W.sharp=Math.max(1,(W.sharp||Math.min(devicePixelRatio||1,2))-.25);slow=frames=0}}else slow=frames=0};let slow=0,frames=0;
addEventListener('resize',()=>{if(G.p)thr(G.p.thr);knob()});
(async()=>{const bar=$('bar').firstElementChild;try{await W.init($('gl'),p=>{bar.style.width=p*70+'%'});await A.init();labels()}catch(e){$('loadT').innerHTML='This device can’t show 3D right now. Try another browser or device.<br><br><a class="btn" href="index.html">← Orbit Lab</a>';console.error(e);if(window.STUCK)STUCK(e);return}
 bar.style.width='90%';await wait(20);home();$('load').hidden=true;A.pilot();if(location.hash==='#portland')fly('Portland',true);if(location.hash==='#school')school();{const c=decodeURIComponent((/^#city=(.+)$/.exec(location.hash)||[])[1]||'');if(Y.ORDER.includes(c))fly(c)}if(location.hash==='#pier'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}fly('Portland',true).then(fromPier)}if(location.hash==='#here'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}const q=P.spot;fly('Portland',!q||q.free!==false).then(fromTime)}if(TEST){const s=document.createElement('script');s.src='sky-tests.js';document.body.append(s)}else requestAnimationFrame(loop);G.ready=true})();
})();
