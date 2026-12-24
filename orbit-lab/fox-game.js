// Be the Arctic Fox: the game. A secret part of Ocean Lab. A young fox crosses the frozen sea to Greenland, learns to pounce, and ends up with a den full of pups.
(()=>{
'use strict';
const S=FOXSIM,W=SEAWORLD,A=W.tundra,G=window.__fox={mode:'load',done:{}},{clamp,D,ss,mix}=S,at=(o,d)=>Math.hypot(G.p.x-o.x,G.p.y-o.y)<d,near=max=>S.near(G.p,G.w.spots,max);
const hunting=p=>p.mode==='crouch'?p.free?'Tap again when the circle is on the rings!':'Let go when the circle is on the rings!':['leap','stuck','pop'].includes(p.mode)?p.mode==='leap'?'Wheee!':p.hit?'You got it!':'Just snow! Listen again.':S.ears(p).match?'Both ears match! Hold the paw button.':'Which ear is louder? Turn until both match.';
const seek=()=>near(S.NEAR)?'Something is under the snow! Tap LISTEN.':'Follow the arrow. Something is scratching…';
const GOALS=[
 {id:'trot',icon:'🐾',yes:'Fast feet!',fact:['Furry snow boots','You have thick fur on the bottoms of your feet! It keeps them warm, and it makes your steps very quiet.'],say:()=>K.touch()?'You’re a young Arctic fox! Push the stick to trot through the snow.':'You’re a young Arctic fox! Trot through the snow with the arrow keys.'},
 {id:'listen',icon:'👂',yes:'Super ears!',fact:['Ears that aim','You can hear a lemming moving under the snow. Lemmings are small, furry cousins of mice.'],say:p=>p.mode==='walk'?seek():hunting(p)},
 {id:'pounce',icon:'❄️',yes:'What a pounce!',fact:['Nose first!','Your long, pointy nose slips into the snow like a dart. That’s why diving in face first doesn’t hurt.'],say:p=>p.mode==='walk'?seek():hunting(p)},
 {id:'bury',icon:'📦',yes:'Saved for later!',fact:['A snack for later','When there’s lots of food, foxes hide some. The cold ground keeps it fresh, like a freezer.'],say:p=>p.carry?'Don’t eat this one! Tap BURY and save it for later.':p.mode==='dig'?'Dig, dig, dig!':p.mode==='walk'?'Catch one more. '+seek():hunting(p)},
 {id:'storm',icon:'🌨️',yes:'Good morning!',fact:['A tail for a blanket','Your fluffy tail wraps around you like a blanket. Your winter fur is one of the warmest in the world!'],say:p=>p.mode==='curl'?p.night>.12?'Shh… look at the northern lights.':'Nose under your tail. Nice and warm.':G.w.blow?'A snowstorm! Tap CURL UP.':'The wind is getting stronger…'},
 {id:'find',icon:'🦴',yes:'Breakfast!',fact:['Fox freezer','Foxes remember their hiding places and sniff them out again, even weeks later.'],say:p=>p.mode==='dig'?'Dig, dig, dig!':S.byCache(p,G.w)?'You buried it right here! Tap DIG.':'You’re hungry! Where did you bury your snack?'},
 {id:'bear',icon:'🐻‍❄️',yes:'Full tummy!',fact:['Follow the big guy','Arctic foxes follow polar bears across the ice. When a bear is full, the fox gets the leftovers.'],say:p=>{const b=G.w.bear;return p.mode==='eat'?'Yum!':!b?'':b.free?at(S.MEAL,1.7)?'Leftovers! Tap EAT.':'He’s gone. Go and get the leftovers!':b.st==='leave'?'He’s full. Let him walk away…':b.wait?'A polar bear! Stay back and wait.':'Look, giant paw prints! Follow them.'}},
 {id:'den',icon:'🌼',yes:'Six pups!',fact:['A very old house','Fox families can have up to 14 pups! Some dens have been used for 300 years.'],say:p=>G.w.den.open>0?'Who’s in there?':S.byDen(p)?'This is it! Tap DIG to open your den.':'Winter is ending. Walk home, and watch the snow melt!'}];
const K=ANIMALKIT(G,{key:'fox',place:'svalbard',goals:GOALS,cam:A.cam,hold:()=>G.p&&['listen','crouch','leap','stuck','pop'].includes(G.p.mode)&&(innerWidth<=1000||innerHeight<=460),keys:[['⬅ ➡ ⬆ ⬇','Trot. When you listen, ⬅ ➡ turn'],['Space','The big yellow button'],['Hold Space','Crouch. Let go to pounce'],['Drag','Look around']],key1:c=>key(c)}),{$,toast,tone,sweep,chime,tada,win:won,inp}=K;
G.GOALS=GOALS;

// ---------- Starting ----------
G.start=()=>{K.shut();G.p=S.make({x:-1,y:-5,h:35});G.w=S.world();G.done={};G.over=false;G.end=0;G.blowIn=0;G.say='';G.mode='play';G.s={mode:'bay',lat:63,lon:-22,x:0,y:0,h:0,t:10.2*3600,warp:1,sky0:60,fog:0,wind:{from:290,kn:5},u:0};A.reset();Object.assign(A.cam,{yaw:0,pitch:0,snap:true});K.still();K.forget();$('play').hidden=false;K.ticks();hud(true);if(!G.seen&&!K.TEST){G.seen=true;G.intro()}};
// the trip across the sea ice, on a map seen from above the North Pole
G.intro=()=>{const pj=(lat,lon)=>{const r=2160*Math.tan((90-lat)*D/2),a=(lon+4)*D;return[278+r*Math.sin(a),r*Math.cos(a)-77]},P=l=>l.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L'),lands=SEAMAP.LAND.map(({p})=>{const l=[];for(const[lon,lat]of p){if(lat<62)continue;const q=pj(lat,lon),o=l[l.length-1];if(!o||Math.hypot(o[0]-q[0],o[1]-q[1])>1.6)l.push(q)}return l}).filter(l=>l.length>5&&l.some(q=>q[0]>-20&&q[0]<480&&q[1]>-20&&q[1]<230)),
 R=[[78.6,14],[80,9],[80.6,0],[80,-9],[78,-15],[75.4,-19]].map(q=>pj(...q)),path='M'+R[0]+R.slice(1).map((q,i)=>{const a=R[i],n=R[i+2]||q,m=R[i-1]||a;return`C${a[0]+(q[0]-m[0])/6} ${a[1]+(q[1]-m[1])/6} ${q[0]-(n[0]-a[0])/6} ${q[1]-(n[1]-a[1])/6} ${q[0]} ${q[1]}`}).join(''),nm=(t,lat,lon)=>{const q=pj(lat,lon);return`<text x="${q[0]}" y="${q[1]}" text-anchor="middle" font-family="Bangers,Impact" font-size="22" letter-spacing=".5" fill="#130d2b" stroke="#fff" stroke-width="5" paint-order="stroke">${t}</text>`};
 K.sheet(`<h2>Across the frozen sea</h2><div class="mapbox"><svg viewBox="0 0 460 210" role="img" aria-label="A map from Svalbard to Greenland"><rect width="460" height="210" fill="#d8ecf8"/>${lands.map(l=>`<path d="M${P(l)}Z" fill="#fff" stroke="#130d2b" stroke-width="2" stroke-linejoin="round"/>`).join('')}<path d="${path}" fill="none" stroke="#e63946" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="1 9"/>${nm('Svalbard',75.6,17)}${nm('Greenland',76.0,-42)}<circle r="8" fill="#ffd93d" stroke="#130d2b" stroke-width="3" cx="${R[5][0]}" cy="${R[5][1]}"/><g><path d="M-10-3C-12-12-9-16-5-15L-2-10H2L5-15C9-16 12-12 10-3 11 5 5 10 0 11-5 10-11 5-10-3Z" fill="#fff" stroke="#130d2b" stroke-width="2.6" stroke-linejoin="round"/><circle cy="6" r="2.2" fill="#130d2b"/><animateMotion dur="5s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .3 1" path="${path}"/></g></svg></div><p class="big">There are no lemmings in Svalbard. So our young fox walks all the way to Greenland!</p><p>A real fox did this in 2018. It crossed 940 miles of ice and snow in 21 days.</p><div class="more"><button class="btn y" id="mG">▶ Let’s go!</button></div>`);$('mG').onclick=()=>{K.audio();K.shut()};if(K.P.read)K.speak('There are no lemmings in Svalbard. So our young fox walks all the way to Greenland!')};
const scale=[0,3,7,10,12,15,19,22],note=(i,v=.18,w=0)=>tone(392*Math.pow(2,scale[clamp(i,0,7)]/12),.34,v,'triangle',w),yip=(k=1,w=0,v=.10)=>{tone(620*k,.10,v,'sawtooth',w,980*k);tone(980*k,.12,v*.7,'triangle',w+.07,560*k)};

// ---------- What happens ----------
function happen(v){const p=G.p,w=G.w,c=Math.sin(p.h*D),n=Math.cos(p.h*D);
 if(v.k==='listen'){K.untell();yip(.7,0,.05)}
 if(v.k==='match'){tone(880,.16,.16,'triangle');tone(1320,.2,.12,'triangle',.08);won('listen')}
 if(v.k==='scurry')toast('It ran! Listen…',1.4);
 if(v.k==='crouch')sweep(300,240,160,.3,.12,.7);
 if(v.k==='leap'){K.untell();A.puff(p.x,p.y,10,.7);sweep(300,1400,500,.55,.28,.9);tone(300,.4,.14,'triangle',0,760)}
 if(v.k==='catch'||v.k==='miss'){const x=p.x+c*.16,y=p.y+n*.16;A.dent(x,y);A.puff(x,y,80,1.25,{s:1.25});tone(120,.22,.5,'triangle',0,55);sweep(1800,900,250,.5,.4,.5)}
 if(v.k==='pop'){A.puff(p.x+c*.16,p.y+n*.16,16,.8);sweep(500,1500,700,.25,.2,.8);if(v.hit){yip(1.1,.15);toast('Got it!',1.3)}else toast(['Brrr! Just snow.','So close!','A face full of snow!'][p.misses%3],1.5)}
 if(v.k==='gulp'){note(v.n%4,.2);note(v.n%4+2,.2,.12);p.idle=0;if(!won('pounce'))toast('Yum!',1)}
 if(v.k==='carry')yip(.9);
 if(v.k==='dig')K.untell();
 if(v.k==='fling'){A.puff(p.x+c*.3,p.y+n*.3,5,.8,{vx:-c*1.2,vy:-n*1.2});if(p.s>.8)A.puff(p.x+c*.3,p.y+n*.3,2,.8,{dirt:1,vx:-c*1.1,vy:-n*1.1});sweep(1500,900,500,.10,.16,.7)}
 if(v.k==='buried'){won('bury');G.blowIn=5.5;tone(140,.2,.35,'triangle')}
 if(v.k==='curl'){K.untell();G.t0=G.s.t/3600}
 if(v.k==='calm')for(let i=0;i<4;i++)tone(523*[1,1.25,1.5,2][i],1.4,.05,'sine',.8+i*.5);
 if(v.k==='morning'){G.s.t=9.6*3600;won('storm');A.puff(p.x,p.y,18,.8)}
 if(v.k==='found'){won('find');yip();G.bearIn=1.2}
 if(v.k==='wait'){K.untell();toast('A polar bear!',1.8);growl()}
 if(v.k==='close'){toast('Too close! Back up!',1.7);growl();yip(1.2,.2)}
 if(v.k==='bite'){sweep(700,500,300,.09,.14,.8);tone(180,.06,.12,'square')}
 if(v.k==='full'){won('bear');yip()}
 if(v.k==='month'){const i={April:0,May:2,June:4}[v.n];toast(v.n+'!',1.6);note(i);note(i+2,.16,.12);if(v.n!=='April')for(let q=0;q<3;q++)tone(2300+q*230,.07,.05,'sine',.3+q*.11,2900)}
 if(v.k==='paw'){A.puff(S.DEN.x,S.DEN.y+.1,3,.9,{vy:-1.2});A.puff(S.DEN.x,S.DEN.y+.05,9,.8,{dirt:1,vy:-1.2,s:.8});sweep(900,600,300,.12,.25,.7);note(v.n-1,.14)}
 if(v.k==='open'){tada();G.pupN=0}
 if(v.k==='edge')toast(p.y<-25?'The ice ends out there!':'Those mountains are too steep!',1.6)}
const growl=()=>{tone(88,.9,.20,'sawtooth',0,58);sweep(160,220,90,.9,.45,.8)};
let stepD=0,scr=.2;

// ---------- One moment ----------
function tick(dt){const p=G.p,w=G.w,s=G.s;K.aim(dt,p.mode==='walk'?9:11);const g=K.goal();p.save=!!g&&g.id==='bury'&&!w.cache;const x0=p.gone;S.step(p,{x:inp.x,y:inp.y,cam:A.cam.a||0},dt,w);for(const v of p.events.splice(0))happen(v);
 if(!G.done.trot&&p.gone>13)won('trot');
 if(p.mode==='walk'&&(stepD+=p.gone-x0)>.30){stepD=0;const f=S.frozen(p.x,p.y)>.5||w.season>.7?1:0;sweep(f?1500:1000,f?1100:600,f?700:320,.075,.055,.8)}
 // the scratching: louder on the side where it is
 if((p.mode==='listen'||p.mode==='crouch')&&(scr-=dt)<=0){scr=.14+Math.random()*.34;const e=S.ears(p),pan=clamp((e.R-e.L)*1.25,-1,1),v=.12+.32*Math.max(e.L,e.R);for(let i=0;i<2+Math.random()*2;i++)sweep(2300,4300,2900,.05,v,2.2,i*.065,pan||.01);if(Math.random()<.16)tone(3100,.05,.035,'sine',.1,3700)}
 // the storm comes, a night goes by, and spring brings longer days
 if(G.blowIn>0&&p.mode==='walk'&&(G.blowIn-=dt)<=0){w.blow=true;toast('Here comes a storm!',2)}
 if(G.bearIn>0&&(G.bearIn-=dt)<=0){S.comes(w);A.trail()}
 if(w.blow&&p.mode!=='curl')s.t+=(17*3600-s.t)*Math.min(1,dt*.35);
 if(p.mode==='curl'){const n=p.night;s.t=(n<.2?mix(G.t0,22,ss(0,.2,n)):n<.76?mix(22,26,(n-.2)/.56):mix(26,33.6,ss(.76,1,n)))*3600%86400}
 s.lat=63-18*ss(.1,1,w.season);
 const o=w.den.open;if(o>2.6&&!G.done.den){won('den');G.end=10}if(o>0&&G.pupN<S.PUPS&&o>2.2+G.pupN*.62){yip(1.7+G.pupN*.12,0,.07);note(G.pupN,.14);G.pupN++}
 if(G.end>0&&(G.end-=dt)<=0)K.ending('🐾','Welcome home!','You crossed the frozen sea, learned to pounce, and slept through a storm. Now you have a brown summer coat and six hungry pups!','Go for a run with your family!')}

// ---------- Buttons ----------
const ACT={listen:['👂 Listen!',()=>S.startListen(G.p,G.w,K.rnd)],bury:['📦 Bury it!',()=>S.bury(G.p,G.w)],dig:['🐾 Dig!',()=>S.digUp(G.p,G.w)],curl:['💤 Curl up!',()=>S.curl(G.p,G.w)],eat:['🍖 Eat!',()=>S.leftovers(G.p,G.w)],den:['🐾 Dig!',()=>S.digDen(G.p,G.w)]};
function action(){const p=G.p,w=G.w;if(p.mode==='digden')return'den';if(p.mode!=='walk')return'';if(w.blow)return w.storm>.35?'curl':'';if(p.carry)return S.frozen(p.x,p.y)>.3?'':'bury';if(S.byCache(p,w)&&G.done.storm)return'dig';if(w.bear&&w.bear.free&&w.meal>0&&at(S.MEAL,1.7))return'eat';if(w.home&&!(w.den.open>0)&&S.byDen(p))return'den';const g=K.goal();if(g&&['find','bear','den','trot'].includes(g.id)&&g.id!=='trot'||G.blowIn>0||w.den.open>0&&w.den.open<12)return'';return w.storm<.1&&near(S.NEAR)?'listen':''}
function act(){if(G.mode!=='play'||G.paused)return;K.audio();const a=action();if(a){ACT[a][1]();if(a!=='den')K.still();hud(true)}}
function press(on){if(G.mode!=='play'||G.paused&&on)return;K.audio();if(on)S.hold(G.p);else S.release(G.p);hud(true)}
function key(c){const p=G.p;if(c==='Space'||c==='Enter'&&document.activeElement===document.body){if(p.mode==='listen'||p.mode==='crouch')press(true);else act();return true}return false}
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')press(false)});addEventListener('blur',()=>press(false));
const pb=$('pounce');pb.onpointerdown=e=>{e.preventDefault();try{pb.setPointerCapture(e.pointerId)}catch(x){}press(true)};pb.onpointerup=pb.onpointercancel=()=>press(false);pb.oncontextmenu=e=>e.preventDefault();
$('actB').onclick=act;$('backB').onclick=()=>{if(S.quit(G.p))hud(true)};
Object.assign(G,{act,press,action});

// ---------- The dials, the arrow and the map ----------
let hudT=0;const setT=(i,t)=>{if($(i).textContent!==t)$(i).textContent=t},hide=(i,h)=>{const e=$(i);if(h!==e.hasAttribute('hidden'))e.toggleAttribute('hidden',h)},arcs=[...$('ears').querySelectorAll('.s')];
function hud(now){hudT-=1;if(hudT>0&&!now)return;hudT=3;const p=G.p,w=G.w,M=p.mode,a=action(),g=K.goal(),L=M==='listen'||M==='crouch';hide('pounce',!L);hide('ears',!L);hide('stick',!(M==='walk'||M==='listen'||M==='crouch'));hide('backB',!(L||M==='digden'));hide('actB',!a);if(a&&$('actB').textContent!==ACT[a][0])$('actB').textContent=ACT[a][0];$('actB').classList.toggle('glow',!!a);hide('gauge',L);
 if(L){const e=S.ears(p),n=v=>v<.2?0:v<.42?1:v<.68?2:3,l=n(e.L),r=n(e.R);arcs.forEach((q,i)=>{const k=i%6;q.classList.toggle('on',k<3?k<l:k-3<r)});const c=v=>e.match?'#6fdc8c':v>.68?'#ff9f43':v>.42?'#ffd08a':'#e9dfe2';$('eL').setAttribute('fill',c(e.L));$('eR').setAttribute('fill',c(e.R));pb.classList.toggle('ready',M==='listen'&&e.match);pb.classList.toggle('down',M==='crouch');pb.style.setProperty('--p',M==='crouch'?p.power.toFixed(3):0);setT('pT',M==='crouch'?p.free?'TAP!':'LET GO!':'HOLD')}
 $('foodI').style.width=Math.round(p.food*100)+'%';setT('foodN',p.food>=1?'Full!':p.food<.3?'Hungry':'');
 let two='',q=0,t='';if(M==='digden'){two='DEN';q=w.den.dug/S.DIGS}else if(w.home){two='SPRING';q=w.season;t=q<.34?'March':q<.67?'April':q<.97?'May':'June'}else if(M==='curl'){two='NIGHT';q=p.night}for(const e of[$('twoB'),$('twoI').parentNode,$('twoN')])if(e.hidden!==!two)e.hidden=!two;if(two)setT('twoB',two);$('twoI').style.width=Math.round(q*100)+'%';setT('twoN',t);
 const busy=['listen','crouch','leap','stuck','pop'].includes(M)&&!(g&&['listen','pounce','bury'].includes(g.id));K.coach(G.blowIn>0&&G.blowIn<4?'The wind is getting stronger…':busy?hunting(p):g?g.say(p):w.den.open>0&&w.den.open<14?'Look who came out to play!':'You’re an Arctic fox! Run, pounce and play.');map()}
const mapC=document.createElement('canvas');mapC.width=mapC.height=150;const MZ=130;let mapS=-1;
function mapBase(k){const g=mapC.getContext('2d'),im=g.createImageData(150,150);for(let j=0;j<150;j++)for(let i=0;i<150;i++){const x=((i+.5)/150-.5)*MZ,y=(.5-(j+.5)/150)*MZ,f=S.frozen(x,y)>.5,R=Math.hypot(x,y),z=S.ground(x,y),h=S.ground(x-1.5,y+1.5),sh=clamp((z-h)*70,-22,22),b=S.bumps(x*.12,y*.12)<k*1.1-.1,c=R>S.REACH+3&&!f?[168,172,196]:f?[176,216,238]:b?[160,170,96]:[243,248,255];im.data.set([c[0]+sh,c[1]+sh,c[2]+sh*.5,255],(j*150+i)*4)}g.putImageData(im,0,0)}
function map(){const c=$('map');if(!c.offsetWidth)return;const q0=Math.round(G.w.season*5)/5;if(q0!==mapS)mapBase(mapS=q0);const g=c.getContext('2d'),p=G.p,w=G.w,k=300/72,X=(x,y)=>[(x-p.x)*k+150,150-(y-p.y)*k];g.fillStyle='#a8acc4';g.fillRect(0,0,300,300);const q=MZ*k,[x0,y0]=X(-MZ/2,MZ/2);g.drawImage(mapC,x0,y0,q,q);const dot=(o,r,f)=>{const a=X(o.x,o.y),d=Math.hypot(a[0]-150,a[1]-150);if(d>134){a[0]=150+(a[0]-150)/d*134;a[1]=150+(a[1]-150)/d*134}g.beginPath();g.arc(a[0],a[1],r,0,7);g.fillStyle=f;g.fill();g.lineWidth=3;g.strokeStyle='#130d2b';g.stroke()};
 const g0=K.goal();if(!g0||['trot','listen','pounce','bury'].includes(g0.id))for(const l of w.spots)if(l.rest<=0)dot(l,8,'#4aa3ff');if(w.cache&&!w.cache.gone)dot(w.cache,10,'#ff9f43');if(w.bear&&w.bear.st!=='gone')dot(w.bear,12,'#ffffff');if(w.home)dot(S.DEN,11,'#8a6643');g.save();g.translate(150,150);g.rotate(p.h*D);g.beginPath();g.moveTo(0,-19);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.closePath();g.fillStyle='#ffd93d';g.fill();g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#130d2b';g.stroke();g.restore()}
function over(){const p=G.p,w=G.w,W0=innerWidth,h=innerHeight,el=$('arrow'),g=K.goal();let t=null;if(p.mode==='walk'&&g&&!p.carry&&!w.blow&&!(G.blowIn>0)){if(['listen','pounce','bury'].includes(g.id)){const n=near();if(n&&n.d>3.2)t={...n.c,z:.25}}else if(g.id==='find'&&w.cache&&!S.byCache(p,w))t={...w.cache,z:.3};else if(g.id==='bear'&&w.bear){if(w.bear.free){if(!at(S.MEAL,1.6))t={...S.MEAL,z:.35}}else if(!w.bear.wait){const l=S.TRACKS.find(q=>q[1]<p.y-2)||S.TRACKS[4];t={x:l[0],y:l[1],z:.15}}}else if(g.id==='den'&&!S.byDen(p))t={...S.DEN,z:.6}}if(!t){el.hidden=true;return}el.hidden=false;const q=A.project(t.x,t.y,S.ground(t.x,t.y)+t.z),m=70;if(q.on&&q.x>m&&q.x<W0-m&&q.y>m+20&&q.y<h-90){el.style.transform=`translate(${q.x}px,${q.y-26+Math.sin(p.t*5)*6}px) rotate(180deg)`;return}
 const a=S.wrap(Math.atan2(t.x-p.x,t.y-p.y)/D-A.cam.a)*D,c=Math.sin(a),e=-Math.cos(a),r=Math.min((W0/2-m)/Math.max(.001,Math.abs(c)),(h*.5-m-30)/Math.max(.001,Math.abs(e)),Math.min(W0,h)*.34);el.style.transform=`translate(${W0/2+c*r}px,${h*.46+e*r}px) rotate(${a}rad)`}

// ---------- The clock of the game ----------
G.frame=dt=>{if(G.mode!=='play')return;const go=!G.paused;if(go)for(let t=dt;t>1e-4;t-=.02)tick(Math.min(.02,t));K.tidy(dt);A.draw(G.p,G.s,go?dt:0,G.w);over();if(go)hud();K.hum('wind',{type:'bandpass',f:300+260*G.w.storm,q:.6},.05+.5*G.w.storm);K.hum('gust',{type:'bandpass',f:760+260*Math.sin(G.p.t*.9),q:2.4},.16*G.w.storm)};
addEventListener('resize',()=>K.knob());G.hud=hud;K.begin(A,'fox-tests.js');
})();
