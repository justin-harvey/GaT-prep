// Be the Flamingo: the game. A secret part of Ocean Lab. He starts as a gray young flamingo in a lagoon in Namibia, and ends up bright pink with a nest of his own.
(()=>{
'use strict';
const S=FLAMSIM,W=SEAWORLD,A=W.lagoon,G=window.__flam={mode:'load',done:{}},{clamp,D}=S,near=max=>S.near(G.p,G.w.patches,max),at=(o,d)=>Math.hypot(G.p.x-o.x,G.p.y-o.y)<d;
const ICON={L:'🦶⬅️',R:'➡️🦶',look:'👀',wings:'🪽'};
const GOALS=[
 {id:'wade',icon:'🦩',yes:'Nice wading!',fact:['Stilts for legs','Your long legs keep your feathers dry. And what looks like a backward knee? That’s really your ankle!'],say:()=>K.touch()?'You’re a young flamingo, all gray. Use the stick to wade around!':'You’re a young flamingo, all gray. Wade around with the arrow keys!'},
 {id:'stomp',icon:'🦶',yes:'What a swirl!',fact:['Stomp, stomp, stomp','Flamingos stomp to stir up the mud, and food comes swirling out. They can even make tiny tornadoes in the water!'],say:p=>p.mode==='stomp'?'Stomp the mud! Left, right, left, right…':near(3.4)?'This is the spot! Tap STOMP!':'Follow the arrow to some bubbly mud.'},
 {id:'scoop',icon:'🦐',yes:'Slurp!',fact:['Upside-down dinner','You eat with your head upside down! Your beak lets water out and keeps food in, a bit like a whale’s mouth.'],say:p=>p.mode==='scoop'?'Swing your beak left and right to catch the shrimp!':p.mode==='stomp'?'Stomp until the mud swirls!':'Stomp up some more mud, then eat!'},
 {id:'rest',icon:'🦵',yes:'Perfect balance!',fact:['Easy on one leg','Standing on one leg is less work for a flamingo than standing on two. They can even sleep that way!'],say:p=>p.one?'One leg up… hold it…':'Time for a rest. Let go and stand very still.'},
 {id:'pink',icon:'🌸',yes:'You’re PINK!',fact:['You are what you eat','Color in the shrimp and algae turns your feathers pink. For real flamingos it takes a few years!'],say:p=>p.mode==='stomp'?'Stomp! Left, right, left, right…':p.mode==='scoop'?'Swing your beak left and right!':near(3.4)?'Shrimp! Tap STOMP!':'Every meal makes you pinker. Find more bubbly mud!'},
 {id:'dance',icon:'💃',yes:'What a dancer!',fact:['Everybody dance!','Before they build nests, flamingos dance in big groups. They march, turn their heads and spread their wings together.'],say:p=>{const d=p.dance;if(d)return d.phase==='copy'?'Your turn! Do the same moves.':d.phase==='cheer'?'All together now!':d.phase==='oops'?'Almost! Watch again.':'Watch the flock…';return at(S.FLOCK,9.5)?'They want to dance! Tap DANCE!':'You’re as pink as they are. Go and meet the flock!'}},
 {id:'nest',icon:'🪺',yes:'Hello, little one!',fact:['Gray, like you were','A flamingo chick hatches gray or white. In a few years it will be pink too!'],say:p=>{const n=G.w.nest;return p.mode==='sit'?'Keep the egg warm. Mom and dad take turns!':n.egg>0?'An egg! Tap SIT to keep it warm.':n.mud>=S.LOADS?'Your nest is done! Now wait and see…':p.mode==='build'?'Tap MUD to build your nest up high, away from the water.':at(S.NEST,4.6)?'A good dry spot! Tap BUILD.':'Follow the arrow to the mud flat, and build a nest!'}}];
const K=ANIMALKIT(G,{key:'flamingo',place:'namibia',goals:GOALS,cam:A.cam,keys:[['⬅ ➡ ⬆ ⬇','Wade. In the mud, ⬅ ➡ are your feet'],['Space','The big yellow button'],['⬆ ⬇','In the dance: look, and wings'],['Drag','Look around']],key1:c=>key(c)}),{$,toast,tone,sweep,chime,tada,win:won,inp}=K;
G.GOALS=GOALS;

// ---------- Starting ----------
G.start=()=>{K.shut();G.p=S.make({x:-1,y:-3,h:20,pink:0});G.w=S.world();G.done={};G.over=false;G.end=0;G.say='';G.mode='play';G.s={mode:'bay',lat:-23,lon:14.5,x:0,y:0,h:0,t:9.1*3600,warp:1,sky0:60,fog:0,wind:{from:225,kn:5},u:0};A.reset();Object.assign(A.cam,{yaw:0,pitch:0,snap:true});K.still();K.untell();$('play').hidden=false;K.ticks();if(W.wild)W.wild.set([{id:'pelican',move:'fly',n:3,x:10,y:20,R:42,gap:4,z:17,v:7,soar:1,flap:4}],[]);hud(true)};
const melody=[0,4,7,4,9,7,4,2,0,7,12,9],note=(i,v=.2,w=0)=>{const f=330*Math.pow(2,melody[i%melody.length]/12);tone(f,.32,v,'triangle',w);tone(f*4,.08,v*.25,'sine',w)};
const honk=(k=1,w=0)=>{for(const[a,b]of[[330,280],[415,300]])tone(a*k,.17,.045,'sawtooth',w+Math.random()*.03,b*k)};
const SND={L:()=>{tone(150,.13,.3,'triangle')},R:()=>{tone(200,.13,.3,'triangle')},look:()=>{honk(1.15);honk(1.25,.16)},wings:()=>sweep(300,900,250,.55,.35,.6)};

// ---------- What happens ----------
function happen(v){const p=G.p,d=v.side||v.m;
 if(v.k==='stomp'){hit(d);const c=Math.cos(p.h*D)*.06*(d==='L'?-1:1),n=Math.sin(p.h*D)*.06*(d==='L'?-1:1),x=p.x+c,y=p.y-n;A.splash(x,y,.7+p.stir*.8);for(let i=0;i<4;i++)A.mudPuff(x,y,{s:.12+Math.random()*.16});note(v.n-1,.22);tone(d==='L'?95:120,.14,.4,'triangle');sweep(600,900,200,.16,.12,.6);if(v.groove&&v.n%4===0)toast(['Stomp it!','Good beat!','Muddy!'][Math.floor(K.rnd()*3)],.9)}
 if(v.k==='same'){tone(130,.12,.12,'square');toast('Other foot!',.8)}
 if(v.k==='swirl'){sweep(200,700,160,1.1,.4,.8);tada();won('stomp');toast('It’s swirling! Heads down!',1.7)}
 if(v.k==='shrimp'){note(v.n+2,.18);sweep(900,1600,700,.10,.14,1.2)}
 if(v.k==='fed'){won('stomp');if(v.n)won('scoop');toast(v.n>=S.SHRIMP?'Every single one!':v.n>7?'Yum! So many shrimp!':v.n?'Tasty!':'Oops, they got away!',1.7);honk()}
 if(v.k==='pink'){if(!G.done.pink){won('pink');tada();A.flockDo('look');setTimeout(()=>honk(1.1),200)}}
 if(v.k==='rested')won('rest');
 if(v.k==='dance'){K.untell();toast('Watch and copy!',1.6);honk()}
 if(v.k==='show'){A.flockDo(v.m);cue(ICON[v.m]);SND[v.m]()}
 if(v.k==='turn'){toast('Your turn!',1.2);tone(880,.18,.18,'triangle')}
 if(v.k==='right'){SND[v.m]();note(v.n+3,.16,.02);if(v.m==='L'||v.m==='R'){hit(v.m);A.splash(p.x,p.y,.6)}}
 if(v.k==='wrong'){SND[v.m]&&SND[v.m]();tone(170,.3,.12,'square',.05);toast('Almost! Watch again.',1.3)}
 if(v.k==='cheer'){tada();for(const m of p.dance.seq)A.flockDo(m);A.flockDo('wings');p.wings=1;honk(1);honk(1.2,.3);honk(.95,.55);toast(['Yes!','Perfect!','Everybody!'][Math.min(2,p.dance.round)],1.5)}
 if(v.k==='danced')won('dance');
 if(v.k==='reach')sweep(300,220,120,.35,.2,.7);
 if(v.k==='plop'){note(v.n-1,.2);sweep(260,160,70,.28,.4,.8);tone(90,.16,.35,'triangle')}
 if(v.k==='built'){tada();toast('A mud volcano, just your size!',2.2)}
 if(v.k==='egg'){chime();toast('An egg!',2)}
 if(v.k==='sit'){K.untell();G.t0=G.s.t}
 if(v.k==='day'&&v.n%7===0)tone(520+v.n*8,.2,.1,'triangle');
 if(v.k==='hatch'){G.s.t=9.1*3600;G.s.warp=1;tada();for(let i=0;i<4;i++)tone(1500+i*160,.09,.12,'sine',.5+i*.13,2100);won('nest');G.end=8.5}
 if(v.k==='edge')toast('That’s the edge of the lagoon!',1.6)}
let cueT=0;function cue(t){$('cue').textContent=t;$('cue').classList.add('on');cueT=S.BEAT*.8}
function hit(s){const b=$(s==='L'?'bL':'bR');b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),110)}

// ---------- One moment ----------
function tick(dt){const p=G.p;K.aim(dt,p.mode==='scoop'?14:9);S.step(p,{x:p.mode==='scoop'?clamp(inp.x+(G.hold||0),-1,1):inp.x,y:inp.y,cam:A.cam.a||0},dt,G.w);S.wait(p,G.w,dt);for(const v of p.events.splice(0))happen(v);if(!G.done.wade&&p.gone>9)won('wade');
 if(p.mode==='sit'){const k=clamp(p.day/S.DAYS,0,1);G.s.warp=60;G.s.t=(9.1+24*4*k)*3600%86400} // four gentle days and nights stand for all 28
 if(G.end>0&&(G.end-=dt)<=0)K.ending('🐣','Welcome to the flock!','You started out gray and hungry. Now you’re bright pink, you can dance, and somebody small is following you around.','Go for a walk with your chick!')}

// ---------- Buttons ----------
const ACT={stomp:['🦶 Stomp!',()=>S.startStomp(G.p,G.w)],dance:['💃 Dance!',()=>S.startDance(G.p,K.rnd)],build:['🪺 Build!',()=>S.startBuild(G.p,G.w)],mud:['🟤 Mud!',()=>S.mud(G.p,G.w)],sit:['🥚 Sit!',()=>S.brood(G.p,G.w)]};
function action(){const p=G.p,n=G.w.nest;if(p.mode==='build')return n.egg>0?'sit':n.mud<S.LOADS?'mud':'';if(p.mode!=='walk')return'';if(G.done.dance&&!G.done.nest&&at(S.NEST,4.6))return'build';if(G.done.pink&&at(S.FLOCK,9.5)&&!(near(3.4)&&!G.done.pink))return'dance';return near(3.4)?'stomp':''}
function act(){if(G.mode!=='play'||G.paused)return;K.audio();const a=action();if(a){ACT[a][1]();K.still();hud(true)}}
function side(s){const p=G.p;if(G.paused)return;K.audio();if(p.mode==='stomp')S.foot(p,s);else if(p.mode==='dance')S.copy(p,s)}
function key(c){const p=G.p;if(c==='Space'||c==='Enter'&&document.activeElement===document.body){act();return true}const f={ArrowLeft:'L',ArrowRight:'R'}[c];if(f&&(p.mode==='stomp'||p.mode==='dance')){side(f);return true}if(p.mode==='dance'&&(c==='ArrowUp'||c==='ArrowDown')){S.copy(p,c==='ArrowUp'?'look':'wings');return true}return false}
for(const[b,s,k]of[['bL','L',-1],['bR','R',1]]){const e=$(b);e.onpointerdown=v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(x){}G.hold=k;side(s)};e.onpointerup=e.onpointercancel=()=>{if(G.hold===k)G.hold=0};e.onclick=v=>{if(v.detail===0)side(s)}}
$('actB').onclick=act;$('moves').querySelectorAll('button').forEach(b=>b.onclick=()=>{K.audio();S.copy(G.p,b.dataset.m)});$('backB').onclick=()=>{if(S.quit(G.p))hud(true)};
G.act=act;G.side=side;G.action=action;

// ---------- The dials, the arrow and the map ----------
let hudT=0;const setT=(i,t)=>{if($(i).textContent!==t)$(i).textContent=t},hide=(i,h)=>{if($(i).hidden!==h)$(i).hidden=h};
function hud(now){hudT-=1;if(hudT>0&&!now)return;hudT=3;const p=G.p,m=p.mode,a=action(),n=G.w.nest,g=K.goal(),feet=m==='stomp'||m==='scoop'||m==='dance';hide('bL',!feet);hide('bR',!feet);$('play').classList.toggle('feet',feet);hide('stick',m!=='walk');hide('moves',m!=='dance');hide('backB',!(m==='stomp'||m==='dance'||m==='build'&&!(n.egg<0)));hide('actB',!a);if(a&&$('actB').textContent!==ACT[a][0])$('actB').textContent=ACT[a][0];$('actB').classList.toggle('glow',!!a);
 const nextFoot=m==='stomp'&&!(p.full>0)?p.last==='L'?'R':'L':'',sc=m==='scoop';$('bL').classList.toggle('next',nextFoot==='L');$('bR').classList.toggle('next',nextFoot==='R');for(const[b,w]of[['bL','LEFT'],['bR','RIGHT']]){const i=$(b).firstElementChild,t=sc?(b==='bL'?'➡️':'➡️'):'🦶';if(i.textContent!==t)i.textContent=t}
 $('pinkI').style.width=Math.round(p.pink*100)+'%';setT('pinkN',p.pink>=1?'Wow!':p.pink<.05?'Gray':'');
 let two='',w=0,t='';if(m==='stomp'){two='MUD';w=p.stir;t=p.stir>=1?'Swirl!':''}else if(sc){two='SHRIMP';w=p.eat/S.SHRIMP;t=p.eat+' of '+S.SHRIMP}else if(m==='build'||m==='sit'||n.mud){two=m==='sit'?'DAYS':'NEST';w=m==='sit'?Math.min(1,p.day/S.DAYS):n.mud/S.LOADS;t=m==='sit'?'Day '+Math.min(S.DAYS,Math.floor(p.day)+1):Math.round(S.TALL*39.37*n.mud/S.LOADS)+' inches'}else if(m==='dance'){two='DANCE';w=p.dance.round/S.ROUNDS.length;t=Math.min(S.ROUNDS.length,p.dance.round+1)+' of '+S.ROUNDS.length}for(const e of[$('twoB'),$('stirI').parentNode,$('twoN')])if(e.hidden!==!two)e.hidden=!two;if(two)setT('twoB',two);$('stirI').style.width=Math.round(w*100)+'%';setT('twoN',t);
 const d=p.dance,show=d&&(d.phase==='copy'||d.phase==='cheer');hide('dots',!show);if(show){const h=d.seq.map((q,i)=>`<i class="${i<d.i?'ok':''}"></i>`).join('');if($('dots').innerHTML!==h)$('dots').innerHTML=h}
 const fits=!g?false:m==='stomp'||m==='scoop'?['stomp','scoop','pink'].includes(g.id):m==='dance'?g.id==='dance':m!=='build'||g.id==='nest';K.coach(fits?g.say(p):m==='stomp'?'Stomp! Left, right, left, right…':m==='scoop'?'Swing your beak left and right!':m==='dance'?GOALS[5].say(p):'You’re a flamingo! Eat, dance, or stand on one leg.');map()}
const mapC=document.createElement('canvas');mapC.width=mapC.height=150;const MZ=124;
function mapBase(){const g=mapC.getContext('2d'),im=g.createImageData(150,150);for(let j=0;j<150;j++)for(let i=0;i<150;i++){const x=((i+.5)/150-.5)*MZ,y=(.5-(j+.5)/150)*MZ,z=S.ground(x,y),k=clamp(-z/.5,0,1),q=z>1.2?[232,160,92]:z>-.02?[240,214,166]:[130-60*k,214-40*k,206-10*k];im.data.set([...q,255],(j*150+i)*4)}g.putImageData(im,0,0)}
function map(){const c=$('map');if(!c.offsetWidth)return;const g=c.getContext('2d'),p=G.p,k=300/76,X=(x,y)=>[(x-p.x)*k+150,150-(y-p.y)*k];g.fillStyle='#e9b06a';g.fillRect(0,0,300,300);const q=MZ*k,[x0,y0]=X(-MZ/2,MZ/2);g.drawImage(mapC,x0,y0,q,q);const dot=(o,r,f)=>{const a=X(o.x,o.y),d=Math.hypot(a[0]-150,a[1]-150);if(d>134){a[0]=150+(a[0]-150)/d*134;a[1]=150+(a[1]-150)/d*134}g.beginPath();g.arc(a[0],a[1],r,0,7);g.fillStyle=f;g.fill();g.lineWidth=3;g.strokeStyle='#130d2b';g.stroke()};
 for(const l of G.w.patches)if(l.rest<=0)dot(l,8,'#ff8d86');dot(S.FLOCK,11,'#ff5f8a');if(G.done.dance)dot(S.NEST,11,'#8a6643');g.save();g.translate(150,150);g.rotate(p.h*D);g.beginPath();g.moveTo(0,-19);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#130d2b';g.stroke();g.restore()}
function over(dt){if(cueT>0&&(cueT-=dt)<=0)$('cue').classList.remove('on');const p=G.p,w=innerWidth,h=innerHeight,el=$('arrow'),g=K.goal();let t=null;if(p.mode==='walk'&&g){if(['stomp','scoop','pink'].includes(g.id)){const n=near();if(n&&n.d>2.6)t={...n.c,z:.5}}else if(g.id==='dance'&&!at(S.FLOCK,8))t={...S.FLOCK,z:1.7};else if(g.id==='nest'&&!at(S.NEST,4))t={...S.NEST,z:.7}}if(!t){el.hidden=true;return}el.hidden=false;const q=A.project(t.x,t.y,t.z),m=70;if(q.on&&q.x>m&&q.x<w-m&&q.y>m+20&&q.y<h-90){el.style.transform=`translate(${q.x}px,${q.y-26+Math.sin(p.t*5)*6}px) rotate(180deg)`;return}
 const a=S.wrap(Math.atan2(t.x-p.x,t.y-p.y)/D-A.cam.a)*D,c=Math.sin(a),e=-Math.cos(a),r=Math.min((w/2-m)/Math.max(.001,Math.abs(c)),(h*.5-m-30)/Math.max(.001,Math.abs(e)),Math.min(w,h)*.34);el.style.transform=`translate(${w/2+c*r}px,${h*.46+e*r}px) rotate(${a}rad)`}

// ---------- The clock of the game ----------
G.frame=dt=>{if(G.mode!=='play')return;const go=!G.paused;if(go)for(let t=dt;t>1e-4;t-=.02)tick(Math.min(.02,t));K.tidy(dt);A.draw(G.p,G.s,go?dt:0,G.w);over(dt);if(go)hud();K.hum('wind',{type:'lowpass',f:420},.05);K.hum('water',{type:'bandpass',f:900,q:.5},G.p.v>.3&&G.p.z<0?.05:.008)};
addEventListener('resize',()=>K.knob());G.hud=hud;mapBase();K.begin(A,'flamingo-tests.js');
})();
