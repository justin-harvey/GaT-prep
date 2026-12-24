// Be the Penguin: the game. A secret part of Ocean Lab. One big day (and ten weeks) for a gentoo penguin in the Falkland Islands.
(()=>{
'use strict';
const S=PENGSIM,W=SEAWORLD,A=W.falklands,G=window.__peng={mode:'load',done:{}},{clamp,D,ss,mix}=S,at=(o,d)=>S.near(G.p,o,d),wet=p=>['swim','fly','wait'].includes(p.mode);
const seaward='Waddle back into the sea!';
const GOALS=[
 {id:'waddle',icon:'🐧',yes:'Splash!',fact:['Why penguins waddle','Rocking from side to side saves energy. Each step swings you into the next one, like a playground swing.'],say:()=>K.touch()?'You’re a gentoo penguin! Push the stick and waddle down the penguin road to the sea.':'You’re a gentoo penguin! Waddle down the penguin road to the sea with the arrow keys.'},
 {id:'fast',icon:'💨',yes:'22 miles an hour!',fact:['The fastest of all','No other bird swims as fast as a gentoo penguin. It can go 22 miles an hour!'],say:p=>wet(p)?'Your flippers are wings now! Hold the big button to go FAST.':seaward},
 {id:'fish',icon:'🐟',yes:'Belly full!',fact:['A spiky tongue','You have no teeth! Little spikes on your tongue point backward, so slippery fish can’t wiggle out.'],say:p=>!wet(p)?seaward:p.ate?'Gulp! Keep going. Swim right through the school.':'Follow the arrow to the fish, and swim right into them!'},
 {id:'leap',icon:'🌊',yes:'What a jumper!',fact:['Breathing on the go','You can’t breathe underwater. Leaping lets you grab a breath without slowing down.'],say:p=>!wet(p)?seaward:'Time for some air! Go fast, then aim up and leap out of the sea.'},
 {id:'lion',icon:'🦭',yes:'He gave up!',fact:['Quick turns win','A sea lion is much bigger than you. But you’re small, so you can turn much quicker!'],say:p=>{const l=G.w.lion;return !l?'What’s that behind you?':!wet(p)?'The sea lion is waiting. Go back in when you’re ready!':l.st==='lunge'?'He’s right behind you! TURN HARD!':'A sea lion! Swim fast, and turn when he gets close.'}},
 {id:'surf',icon:'🏄',yes:'Surf’s up!',fact:['Real surfers','Gentoos in the Falkland Islands really do ride waves to the beach. Then they skid in on their bellies!'],say:p=>{const m=p.mode;return m==='surf'?'You’re surfing! Lean left and right.':m==='slide'?'Belly slide! Tap PUSH to go farther.':m==='pop'?'Ta-da!':m==='wait'?'Paddle, paddle…':!wet(p)?seaward:S.inSurf(p)?S.coming(p,G.w.t)<9?'Here it comes! Tap SURF!':'Wait here for a big wave…':'Ready to go home? Follow the arrow to the waves.'}},
 {id:'nest',icon:'🪨',yes:'Two eggs!',fact:['A pebble says I like you','Gentoos give each other pebbles for the nest. And yes, sneaky neighbors really do steal them!'],say:p=>{const q=G.w.thief;return wet(p)?'Your partner is waiting on land. Swim to the beach!':['go','grab','home','drop'].includes(q.st)?'Hey! What is that neighbor doing?':q.st==='smug'&&!p.carry?S.canTake(p,G.w)?'Tap TAKE IT BACK!':'That’s your pebble! Go next door and get it back.':p.mode==='bow'?'A pebble for you!':p.carry?at(S.NEST,1.7)?'Tap GIVE!':'Bring it to your partner at the nest.':S.pebble(p,G.w)?'A good one! Tap PICK IT UP.':G.w.nest.n?`Your nest needs ${S.NEED-G.w.nest.n} more. Find another pebble!`:'Let’s build a nest! Follow the arrow to a nice pebble.'}},
 {id:'chase',icon:'🐥',yes:'Yum yum yum!',fact:['Catch me if you can','Gentoo parents really do run away from their chicks! The chick who keeps up gets the food.'],say:p=>{const w=G.w;return w.nest.weeks>0&&!w.chase?w.nest.eggs?'You and your partner take turns on the eggs…':'They’re growing so fast!':p.mode==='feed'?'Open wide!':w.run>=S.RUN?'What good runners! Tap FEED.':'The chicks are hungry! Run, and make them chase you!'}}];
const K=ANIMALKIT(G,{key:'penguin',place:'falklands',goals:GOALS,cam:A.cam,hold:()=>G.p&&(G.p.mode==='surf'||G.p.mode==='slide'||G.w.lion&&G.w.lion.st!=='leave')&&(innerWidth<=1000||innerHeight<=460),keys:[['⬅ ➡ ⬆ ⬇','Waddle, or steer in the water'],['Hold Space','Swim fast'],['Space','The big yellow button'],['Drag','Look around']],key1:c=>key(c)}),{$,toast,tone,sweep,chime,tada,win:won,inp}=K;
G.GOALS=GOALS;

// ---------- Starting ----------
G.start=()=>{K.shut();G.p=S.make({x:S.road(-36)+.4,y:-37,h:8});G.w=S.world();G.done={};G.over=false;G.end=0;G.huntIn=0;G.say='';G.mode='play';G.s={mode:'bay',lat:-51.5,lon:-59,x:0,y:0,h:0,t:10.4*3600,warp:1,sky0:60,fog:0,wind:{from:290,kn:7},u:0};G.p.best=K.P.slide||0;A.reset();Object.assign(A.cam,{yaw:0,pitch:0,snap:true,up:undefined});K.still();K.forget();$('play').hidden=false;K.ticks();hud(true)};
const scale=[0,2,4,7,9,12,14,16,19,21,24],note=(i,v=.18,w=0)=>tone(349*Math.pow(2,scale[clamp(i,0,10)]/12),.32,v,'triangle',w),peep=(k=1,w=0,v=.07)=>{tone(1900*k,.09,v,'sine',w,2700*k);tone(2500*k,.10,v*.8,'sine',w+.10,1800*k)},
 honk=(k=1,w=0,v=.10)=>{for(let i=0;i<3;i++){tone(290*k,.17,v,'sawtooth',w+i*.24,360*k);tone(430*k,.17,v*.6,'square',w+i*.24,520*k);sweep(700*k,1100*k,600*k,.17,v*1.3,1.4,w+i*.24)}};
const splash=(k=1)=>{sweep(700,2400,500,.55*k,.34*k,.6);tone(140,.16,.26*k,'triangle',0,70)};

// ---------- What happens ----------
function happen(v){const p=G.p,w=G.w,c=Math.sin(p.h*D),n=Math.cos(p.h*D);
 if(v.k==='dive'){splash();A.splash(p.x,p.y,0,.9,c,n);for(let i=0;i<26;i++)A.bubble(p.x+(Math.random()-.5)*.6,p.y+(Math.random()-.5)*.6,-.2-Math.random()*.6,.01+Math.random()*.03);won('waddle')}
 if(v.k==='land'){sweep(900,500,300,.3,.16,.7);A.splash(p.x,p.y,p.z+.2,.3)}
 if(v.k==='fast'){if(G.done.waddle&&won('fast'))tada();else sweep(400,900,500,.4,.14,.8)}
 if(v.k==='fish'){note(Math.min(9,v.n-1),.2);sweep(900,1500,500,.12,.16,1.2);for(let i=0;i<5;i++){const b=S.beak(p);A.bubble(b[0],b[1],b[2],.008+Math.random()*.014)}if(v.n===S.FULL)won('fish');else if(v.n<S.FULL)toast(['Gulp!','Yum!','Got one!'][v.n%3],.8)}
 if(v.k==='leap'){splash(.6);A.splash(p.x,p.y,0,.55,c*1.5,n*1.5);tone(500,.3,.12,'triangle',0,880)}
 if(v.k==='splash'){splash(.8);A.splash(p.x,p.y,0,.8,c,n);if(!G.done.leap&&G.done.fish){G.hops=(G.hops||0)+1;note(G.hops*2,.18);if(G.hops>=3){won('leap');G.huntIn=5}else toast(G.hops===1?'One!':'Two! One more!',1.2)}}
 if(v.k==='dip')sweep(700,1500,400,.25,.16,.6);
 if(v.k==='lion'){K.untell();toast('Watch out behind you!',1.8);growl()}
 if(v.k==='lunge'){growl(1.3);tone(880,.12,.2,'square');tone(880,.12,.2,'square',.16)}
 if(v.k==='dodge'){note(v.n*2,.2);note(v.n*2+2,.2,.1);toast(['Missed me!','Too slow!','Bye-bye!'][v.n-1]||'Ha!',1.5)}
 if(v.k==='nip'){toast('Eek! He got a tail feather!',1.6);honk(1.4,0,.05);splash(.4);for(let i=0;i<20;i++)A.bubble(p.x+(Math.random()-.5)*.6,p.y+(Math.random()-.5)*.6,p.z+(Math.random()-.5)*.5,.01+Math.random()*.03)}
 if(v.k==='safe'){tada();won('lion')}
 if(v.k==='early')toast('Not yet! Wait for the wave…',1.4);
 if(v.k==='paddle'){K.untell();G.good=v.good;sweep(500,900,500,.3,.14,.8)}
 if(v.k==='surf'){toast(G.good===1?'PERFECT!':G.good>.5?'Great timing!':'You caught it!',1.5);tone(392,.3,.2,'triangle',0,784);sweep(400,1500,900,1.2,.3,.5)}
 if(v.k==='beach'){sweep(1600,900,400,.9,.34,.5);A.splash(p.x,p.y,p.z,.9,c*3,n*3)}
 if(v.k==='push'){note(v.n+1,.16);sweep(900,600,300,.14,.2,.7)}
 if(v.k==='slid'){K.P.slide=p.best;K.save();const ft=v.ft+' feet!';won('surf');toast(v.rec&&G.done.nest?'New record: '+ft:'You slid '+ft,2.6);tada()}
 if(v.k==='bend')sweep(500,300,200,.2,.08,.8);
 if(v.k==='got'){tone(1250,.07,.2,'triangle');tone(1700,.09,.14,'triangle',.06)}
 if(v.k==='bow'){honk(.9,.1,.05)}
 if(v.k==='give'){tone(1100,.07,.22,'triangle');note(v.n+1,.2,.1);note(v.n+3,.2,.22);honk(1.15,.4,.05);if(v.n<S.NEED)toast(['','She loves it!','So shiny!','Perfect fit!'][v.n]||'',1.3)}
 if(v.k==='sneak'){tone(220,.18,.12,'triangle',0,196);tone(196,.18,.12,'triangle',.24,174);tone(174,.3,.12,'triangle',.48,150)}
 if(v.k==='stolen'){tone(1100,.07,.2,'triangle');honk(1.25,.1,.05)}
 if(v.k==='smug'){toast('Hey! That’s MY pebble!',2);honk(.8,.1,.09)}
 if(v.k==='honk')honk(1,0,.12);
 if(v.k==='back')toast('Got it back!',1.4);
 if(v.k==='eggs'){won('nest');tada();G.t0=G.s.t}
 if(v.k==='week')note(v.n-1,.1);
 if(v.k==='hatch'){toast('Hello, little ones!',2);for(let i=0;i<4;i++)peep(1+.12*i,.2+i*.3)}
 if(v.k==='hungry'){G.s.t=10.4*3600;K.untell();toast('PEEP PEEP! Feed us!',2);for(let i=0;i<5;i++)peep(.9+.1*(i%3),i*.2)}
 if(v.k==='trip'){sweep(700,400,250,.16,.12,.8);peep(.7,.05);A.kick(w.chicks[v.i].x,w.chicks[v.i].y,8,.9)}
 if(v.k==='enough'){tada();toast('What good runners!',1.8)}
 if(v.k==='feed')for(let i=0;i<8;i++)peep(1+.15*(i%4),.2+i*.32);
 if(v.k==='fed'){won('chase');G.end=5}
 if(v.k==='edge')toast(p.y<-20?'Home is the other way!':wet(p)?'The big ocean is out there. Stay close!':'Rocks! Turn around.',1.6)}
const growl=(k=1)=>{tone(120*k,.5,.16,'sawtooth',0,90*k);tone(150*k,.4,.12,'sawtooth',.45,100*k);sweep(300,420,200,.6,.3,.9)};
let stepD=0,flapT=0;

// ---------- One moment ----------
function tick(dt){const p=G.p,w=G.w,s=G.s;K.aim(dt,p.mode==='swim'?8:9);if(p.mode==='swim'&&G.over!==true&&!G.done.fish)0;const o=p.gone;S.step(p,{x:inp.x,y:inp.y,cam:A.cam.a||0},dt,w);for(const v of p.events.splice(0))happen(v);
 if(p.mode==='walk'){stepD+=p.gone-o;if(stepD>.19){stepD=0;sweep(S.shore(p.x)-p.y<w0()?1300:800,600,300,.07,.05,.8)}}
 if(p.mode==='swim'&&p.v>4&&(flapT-=dt)<=0){flapT=p.dash?.30:.55;sweep(260,520,200,.22,.10+.10*p.v/S.TOP,.7)}
 if(G.huntIn>0&&p.mode==='swim'&&S.ground(p.x,p.y)<-3.2&&(G.huntIn-=dt)<=0)S.hunt(p,w,K.rnd);
 if(p.mode==='family')s.t=(10.4+24*ss(2,11,p.s))*3600%86400; // one slow night stands for all ten weeks
 if(p.mode!=='swim'&&p.mode!=='fly')p.dash=false;
 if(G.end>0&&(G.end-=dt)<=0)K.ending('🐧','What a penguin!','You hit 22 miles an hour, fooled a sea lion, surfed a wave and built a home. And your chicks are fast, just like you!',`Your longest belly slide: ${p.best} feet. Can you go farther?`)}
const w0=()=>S.swash(G.w.t)+2;

// ---------- Buttons ----------
const ACT={surf:['🏄 Surf!',()=>S.go(G.p,G.w)],push:['👋 Push!',()=>S.push(G.p)],pick:['🪨 Pick it up!',()=>S.pick(G.p,G.w)],give:['💝 Give!',()=>S.give(G.p,G.w)],take:['😤 Take it back!',()=>S.takeBack(G.p,G.w)],feed:['🐟 Feed!',()=>S.feed(G.p,G.w)]};
function action(){const p=G.p,w=G.w,g=K.goal(),M=p.mode;if(M==='slide')return'push';if(M==='swim')return S.inSurf(p)&&p.z>-2.4&&(!g||g.id==='surf'||g.id==='nest'||g.id==='chase')&&S.coming(p,w.t)<15?'surf':'';if(M!=='walk')return'';if(w.chase===1&&w.run>=S.RUN)return'feed';if(S.canTake(p,w)&&!p.carry)return'take';if(p.carry&&at(S.NEST,1.7)&&w.nest.n<S.NEED)return'give';if(!p.carry&&g&&g.id==='nest'&&w.thief.st!=='smug'&&!['go','grab','home','drop'].includes(w.thief.st)&&S.pebble(p,w))return'pick';return''}
function act(){if(G.mode!=='play'||G.paused)return;K.audio();const a=action();if(a){ACT[a][1]();if(a!=='push'&&a!=='surf')K.still();hud(true)}}
function dash(on){if(G.mode!=='play'||G.paused&&on)return;K.audio();G.p.dash=on&&G.p.mode==='swim';hud(true)}
function key(c){if(c==='Space'||c==='Enter'&&document.activeElement===document.body){if(action())act();else dash(true);return true}return false}
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')dash(false)});addEventListener('blur',()=>dash(false));
const fb=$('flap');fb.onpointerdown=e=>{e.preventDefault();try{fb.setPointerCapture(e.pointerId)}catch(x){}G.held=true;dash(true)};fb.onpointerup=fb.onpointercancel=()=>{G.held=false;dash(false)};fb.oncontextmenu=e=>e.preventDefault();$('actB').onclick=act;
Object.assign(G,{act,dash,action});

// ---------- The dials, the arrow and the map ----------
let hudT=0;const setT=(i,t)=>{if($(i).textContent!==t)$(i).textContent=t},hide=(i,h)=>{const e=$(i);if(h!==e.hasAttribute('hidden'))e.toggleAttribute('hidden',h)};
function hud(now){hudT-=1;if(hudT>0&&!now)return;hudT=3;const p=G.p,w=G.w,M=p.mode,a=action(),g=K.goal(),sw=M==='swim'||M==='fly',l=w.lion;if(G.held&&M==='swim')p.dash=true;hide('flap',!sw);hide('stick',['family','feed','bow','pick','pop'].includes(M));hide('actB',!a);if(a&&$('actB').textContent!==ACT[a][0])$('actB').textContent=ACT[a][0];$('actB').classList.toggle('glow',!!a);
 if(sw){const v=p.v*S.MPH;setT('mph',String(Math.round(v)));fb.style.setProperty('--p',clamp(v/22,0,1).toFixed(3));fb.classList.toggle('down',p.dash);fb.classList.toggle('ready',!p.dash&&!G.done.fast)}
 const lunge=l&&l.st==='lunge'&&sw;hide('cue',!lunge);if(lunge){$('cue').classList.toggle('l',l.side<0);$('cue').classList.toggle('r',l.side>0)}
 let one='',q=0,t='',two='',r=0,u='',green=false;if(w.nest.weeks>0&&!w.chase){one='WEEK';q=w.nest.weeks/S.WEEKS;t=Math.max(1,Math.ceil(w.nest.weeks))+' of '+S.WEEKS}else if(w.chase===1){one='CHASE';q=w.run/S.RUN;t=w.run>=S.RUN?'Yes!':''}else if(g&&g.id==='nest'){one='NEST';q=w.nest.n/S.NEED;t=w.nest.n+' of '+S.NEED}else if(M==='slide'||M==='pop'){one='SLIDE';q=(p.slid||0)/26;t=Math.round((p.slid||0)*3.281)+' feet'}else if(sw||M==='wait'){one='BELLY';q=p.ate/S.FULL;t=p.ate>=S.FULL?'Full!':p.ate+' of '+S.FULL}
 if(l&&l.st!=='leave'&&sw){two='DODGED';r=l.n/S.DODGES;u=l.n+' of '+S.DODGES}else if(M==='swim'&&S.inSurf(p)&&(!g||['surf','nest','chase'].includes(g.id))){const d=S.coming(p,w.t);two='WAVE';r=1-clamp(d/S.LONG,0,1);green=d<5.2;u=green?'NOW!':d<15?'Ready…':''}
 hide('gauge',!one);if(one){setT('oneB',one);$('oneI').style.width=Math.round(clamp(q,0,1)*100)+'%';setT('oneN',t)}for(const e of[$('twoB'),$('twoI').parentNode,$('twoN')])if(e.hidden!==!two)e.hidden=!two;if(two)setT('twoB',two);$('twoI').style.width=Math.round(r*100)+'%';$('twoI').classList.toggle('now',green);setT('twoN',u);
 const surfing=['wait','surf','slide','pop'].includes(M);K.coach(surfing?GOALS[5].say(p):g?g.say(p):'You’re a penguin! Swim, leap, surf, and beat your best slide.');map()}
const mapC=document.createElement('canvas');mapC.width=100;mapC.height=210;const MX=200,MY=210,Y0=-62;
{const g=mapC.getContext('2d'),im=g.createImageData(100,210);for(let j=0;j<210;j++)for(let i=0;i<100;i++){const x=(i-50)*2+1,y=Y0+(210-j)/210*MY,q=y-S.shore(x),z=S.ground(x,y),c=q>0?z<-6?[34,118,168]:z<-2.4?[52,152,190]:[120,208,212]:q>-24?[246,232,200]:Math.hypot(x*.8,y-S.NEST.y)<9||Math.abs(x-S.road(y))<1.6&&y<-22?[176,142,108]:[140,162,84];im.data.set([...c,255],(j*100+i)*4)}g.putImageData(im,0,0)}
function map(){const c=$('map');if(!c.offsetWidth)return;const g=c.getContext('2d'),p=G.p,w=G.w,k=300/(wet(p)?86:52),X=(x,y)=>[(x-p.x)*k+150,150-(y-p.y)*k];g.fillStyle=p.y>50?'#2276a8':'#8ca254';g.fillRect(0,0,300,300);const[x0,y0]=X(-MX/2,Y0+MY);g.drawImage(mapC,x0,y0,MX*k,MY*k);const dot=(o,r,f)=>{const a=X(o.x,o.y),d=Math.hypot(a[0]-150,a[1]-150);if(d>134){a[0]=150+(a[0]-150)/d*134;a[1]=150+(a[1]-150)/d*134}g.beginPath();g.arc(a[0],a[1],r,0,7);g.fillStyle=f;g.fill();g.lineWidth=3;g.strokeStyle='#130d2b';g.stroke()},id=K.goal()?.id;
 if(wet(p))dot(w.school,11,'#ff9f43');if(w.lion)dot(w.lion,12,'#e63946');if(id==='nest'&&!p.carry)for(const q of w.pebbles)if(!q.gone)dot(q,7,'#c3c9d2');if(!wet(p))dot(S.NEST,10,'#fff');for(const c of w.chicks)dot(c,7,'#b9bcc4');g.save();g.translate(150,150);g.rotate(p.h*D);g.beginPath();g.moveTo(0,-19);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.closePath();g.fillStyle='#ffd93d';g.fill();g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#130d2b';g.stroke();g.restore()}
function target(){const p=G.p,w=G.w,g=K.goal(),out={x:clamp(p.x,-20,20),y:12,z:.6},road=()=>p.y<-24?{x:S.road(p.y+6),y:p.y+6,z:S.ground(S.road(p.y+6),p.y+6)+.5}:out;if(!g)return null;if(['walk'].includes(p.mode)){if(['waddle','fast','fish','leap','surf','lion'].includes(g.id))return road();if(g.id==='nest'){if(['go','grab','home','drop'].includes(w.thief.st))return null;const o=w.thief.st==='smug'&&!p.carry?S.canTake(p,w)?null:S.NEXT:p.carry?at(S.NEST,1.6)?null:S.NEST:S.pebble(p,w)?null:w.pebbles.filter(q=>!q.gone).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];return o?{x:o.x,y:o.y,z:S.ground(o.x,o.y)+(o===S.NEST||o===S.NEXT?1:.25)}:null}}
 if(p.mode==='swim'){if(g.id==='fish'){const F=w.school;return Math.hypot(F.x-p.x,F.y-p.y)<3.5?null:{x:F.x,y:F.y,z:F.z}}if(g.id==='surf'&&!S.inSurf(p)||g.id==='nest'||g.id==='chase'){const x=clamp(p.x,-22,22),y=(p.y>30?30:18)+S.shore(x);return{x,y,z:-.4}}}return null}
function over(){const p=G.p,W0=innerWidth,h=innerHeight,el=$('arrow'),t=target();if(!t){el.hidden=true;return}el.hidden=false;const q=A.project(t.x,t.y,t.z),m=70;if(q.on&&q.x>m&&q.x<W0-m&&q.y>m+20&&q.y<h-90){el.style.transform=`translate(${q.x}px,${q.y-26+Math.sin(p.t*5)*6}px) rotate(180deg)`;return}
 const a=S.wrap(Math.atan2(t.x-p.x,t.y-p.y)/D-A.cam.a)*D,c=Math.sin(a),e=-Math.cos(a),r=Math.min((W0/2-m)/Math.max(.001,Math.abs(c)),(h*.5-m-30)/Math.max(.001,Math.abs(e)),Math.min(W0,h)*.34);el.style.transform=`translate(${W0/2+c*r}px,${h*.46+e*r}px) rotate(${a}rad)`}

// ---------- The clock of the game ----------
G.frame=dt=>{if(G.mode!=='play')return;const go=!G.paused;if(go)for(let t=dt;t>1e-4;t-=.02)tick(Math.min(.02,t));K.tidy(dt);A.draw(G.p,G.s,go?dt:0,G.w);over();if(go)hud();const p=G.p,up=A.above,near=clamp(1-Math.abs(p.y-12)/70,.15,1),roll=ss(.55,1,S.fract(S.phase(6,G.w.t)))+ss(.5,.1,S.fract(S.phase(6,G.w.t)));K.hum('surf',{type:'lowpass',f:up?900:220,q:.4},(.06+.34*roll)*near*(up?1:.5));K.hum('deep',{type:'lowpass',f:160+p.v*22,q:.8},up?0:.16+.02*p.v);K.hum('wind',{type:'bandpass',f:420,q:.6},up?.04:0)};
addEventListener('resize',()=>K.knob());G.hud=hud;K.begin(A,'penguin-tests.js');
})();
