// The World Time Machine: what he can do there. He slides from 200 million years ago to today, spins the Earth, and finds Maine.
(()=>{
'use strict';
const X=GLOBE,O=X.place,CARDS=AGESTORY,G=window.__ages={mode:'load',done:{},X},$=i=>document.getElementById(i),A=AGES;
const GOALS=[{id:'ride',icon:'⏳',yes:'You rode through time!',fact:['The land is still moving','It moves about as fast as your fingernails grow. In millions of years, the map will look new again!']},
 {id:'fit',icon:'🧩',yes:'Puzzle master!',fact:['It’s a real puzzle','People saw long ago that the shapes match. The pieces fit best at the edge of the shallow sea, not at the beach!']},
 {id:'who',icon:'🦕',yes:'You know them all!',fact:['They never met!','Stegosaurus was gone about 80 million years before T. rex. T. rex lived closer to you in time!']},
 {id:'find',icon:'🕵️',yes:'Super time detective!',fact:['How do we know?','Rocks remember! They show where land was, how warm it was and who lived there.']},
 {id:'day',icon:'🕰️',yes:'You told Earth’s time!',fact:['And that’s only the end','Earth is 4.5 billion years old. This whole ride is just the last little bit of its story!']}];
const nocam={yaw:0,pitch:0},K=ANIMALKIT(G,{key:'ages',place:'maine',goals:GOALS,cam:nocam,back:WAYBACK.back,keys:[['◀ ▶','Move through time'],['Space','Let time run'],['Drag','Spin the Earth'],['+ −','Zoom'],['1 2 3','Pick a story'],['Esc','Take a rest']],key1:c=>key(c)}),{P,save,tone,sweep,chime,toast,coach,win,speak,TEST,clamp}=K;
P.seen=P.seen||{};P.look=P.look||{};

// ---------- The twelve stops ----------
// a: millions of years ago. i: the picture on the slider. see: what the globe turns to [lon, lat]. say: the story
const STOPS=G.STOPS=[
 {a:200,i:'🌋',n:'One big land',see:[-6,8],say:'All the land is stuck together! Scientists call it Pangaea. Can you find Maine? It’s next to Africa!'},
 {a:150,i:'🦕',n:'Giants',see:[-20,30],say:'The land is splitting apart. A skinny new ocean opens between Maine and Africa. It’s the Atlantic!'},
 {a:95,i:'🌊',n:'Warm seas',see:[-46,22],say:'Earth is so warm that the poles have no big ice. The sea is so high that it cuts North America in two!'},
 {a:66,i:'☄️',n:'The big rock',see:[-64,34],say:'T. rex and Triceratops live here, in North America. But look up! Something is coming from space.'},
 {a:50,i:'🐋',n:'Hot world',see:[66,12],say:'India was an island. Now it bumps into Asia! Whales have legs, and horses are tiny.'},
 {a:34,i:'🧊',n:'Ice comes back',see:[25,-56],say:'Brrr! Earth gets colder. Antarctica freezes and turns white.'},
 {a:3,i:'🦶',n:'On two feet',see:[-20,20],say:'Now the map looks almost like ours. But people like us aren’t here yet!'},
 {a:.02,i:'❄️',n:'Ice Age',see:[-98,38],say:'The Ice Age! Ice more than a mile deep covers all of Maine. The sea is so low that dry land joins Asia and Alaska.'},
 {a:.011,i:'🌾',n:'First farms',see:[-20,42],say:'The big ice is melting, and the sea is rising. Hello again, Maine!'},
 {a:.0055,i:'🏛️',n:'First cities',see:[0,38],say:'People are building some of the first cities. On Earth’s clock, cities are brand new!'},
 {a:.0005,i:'⛵',n:'A world of ships',see:[-84,24],say:'Big sailing ships cross the ocean. The land looks just like today.'},
 {a:0,i:'🏙️',n:'Today',see:[-69,36],say:'This is our world today! And the land is still sliding, very, very slowly.'}],N=STOPS.length-1;
const near=()=>Math.round(G.q);
// between two stops: even steps while it's millions of years, then bigger and smaller ones so people's time has room
const toAge=q=>{const i=clamp(Math.floor(q),0,N-1),t=q-i,a=STOPS[i].a,b=STOPS[i+1].a;return b>=3?a+(b-a)*t:b>0?a*Math.pow(b/a,t):a*(1-t)};G.toAge=toAge;
// the maps of the last Ice Age sit at their own stops, so the ice melts evenly on the way
const mapAge=q=>{const i=clamp(Math.floor(q),0,N-1),t=q-i;if(STOPS[i+1].a>=3)return toAge(q);if(i===6)return 3+(.02-3)*t;if(i===7)return .02+(.011-.02)*t;if(i===8)return .011*(1-t);return 0};
const words=a=>{if(a>=.95){const m=a>=10?Math.round(a):Math.round(a*2)/2;return[m+' million','years ago']}const y=a*1e6;if(y<60)return['Today','right now'];const s=y>=1e5?1e4:y>=1e4?1e3:y>=2000?100:50;return[(Math.round(y/s)*s).toLocaleString('en-US'),'years ago']};G.words=words;

// ---------- The slider ----------
$('tR').max=N;$('tL').innerHTML=STOPS.map((s,i)=>`<button data-i="${i}" style="left:${i/N*100}%" aria-label="${s.n}, ${s.a?words(s.a).join(' '):'today'}">${s.i}</button>`).join('');
for(const e of $('tL').children)e.onclick=()=>{K.audio();free=false;touchTime(+e.dataset.i)};
let free=false,stay=false; // free: he spins it himself. stay: after a story, the globe goes back to how he left it
$('tR').oninput=()=>{K.audio();touchTime(+$('tR').value,true)};$('tR').onchange=()=>{const i=Math.round(G.want);if(Math.abs(G.want-i)<.14)touchTime(i)};
function touchTime(q,own){stay=false;G.want=clamp(q,0,N);G.play=false;G.peek=null;playB();if(!own)$('tR').value=G.want}G.time=q=>{touchTime(q);G.q=G.want};
const HINT=TIMEHINT(G,K,{main:()=>G.at==='globe'&&!G.find,open:()=>G.at==='look',home:()=>shut(),items:'#row .chip',last:N}),playB=()=>HINT.face(G.play);
$('goB').onclick=()=>{if(G.paused)return;K.audio();if(!G.play&&G.want>=N-.02){G.want=G.q=0;$('tR').value=0}G.play=!G.play;free=false;G.rest=0;playB();tone(700,.07,.14,'triangle')};
const eye=$('nowB'),peek=on=>{if(G.paused||G.at!=='globe')return;if(on){if(G.peek==null){G.peek=G.q;sweep(300,1400,700,.5,.2,.8)}}else if(G.peek!=null){sweep(900,500,260,.4,.16,.8);G.q=G.peek;G.peek=null}};eye.onpointerdown=e=>{K.audio();try{eye.setPointerCapture(e.pointerId)}catch(x){}peek(true)};eye.onpointerup=eye.onpointercancel=()=>peek(false);eye.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();if(!e.repeat)peek(true)}};eye.onkeyup=e=>{if(e.code==='Enter'||e.code==='Space')peek(false)};eye.oncontextmenu=e=>e.preventDefault();G.eye=peek;
function key(c){if(/^Digit[1-9]$/.test(c))return press(+c[5]-1);if(G.at!=='globe'){if(c==='Space'||c==='Enter'&&document.activeElement===document.body){press(0);return true}if(c==='ArrowLeft'||c==='ArrowRight'){if(O.on)O.turn(c==='ArrowRight'?.35:-.35);return true}if(O.on&&(c==='ArrowUp'||c==='ArrowDown')){O.tilt(c==='ArrowUp'?.12:-.12);return true}return false}if(c==='ArrowLeft'||c==='ArrowRight'){free=false;touchTime(G.want+(c==='ArrowRight'?.25:-.25));return true}if(c==='Home'||c==='End'){free=false;touchTime(c==='End'?N:0);return true}if(c==='Space'){$('goB').click();return true}if(c==='Equal'||c==='NumpadAdd'){zoom(1.2);return true}if(c==='Minus'||c==='NumpadSubtract'){zoom(1/1.2);return true}return false}

// ---------- Spin and zoom with fingers ----------
const gl=$('gl'),F=new Map();let last=0,gap=0;const zoom=k=>{if(O.on){O.zoom=clamp(O.zoom*k,.7,2.4);return}if(G.at==='globe')X.view.zoom=clamp(X.view.zoom*k,1,3.2)};G.zoom=zoom;
gl.addEventListener('pointerdown',e=>{F.set(e.pointerId,[e.clientX,e.clientY]);X.view.vx=X.view.vy=0;gap=0;last=performance.now()});
gl.addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f||G.paused)return;const dx=e.clientX-f[0],dy=e.clientY-f[1];f[0]=e.clientX;f[1]=e.clientY;if(O.on){if(F.size>1){const[a,b]=[...F.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(g/gap);gap=g;return}X.held=true;O.turn(dx*.007);O.tilt(dy*.0045);const n=performance.now(),dt=Math.max(.008,(n-last)/1000);last=n;O.spin+=(clamp(dx*.4/dt,-260,260)-O.spin)*.4;return}
 if(F.size>1){const[a,b]=[...F.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(g/gap);gap=g;X.turn(dx/2,dy/2)}else{X.turn(dx,dy);const n=performance.now(),dt=Math.max(.008,(n-last)/1000);last=n;X.view.vx+=(clamp(dx/dt,-2500,2500)-X.view.vx)*.4;X.view.vy+=(clamp(dy/dt,-2500,2500)-X.view.vy)*.4}free=true;P.spun=1});
const up=e=>{F.delete(e.pointerId);gap=0;X.held=false;if(performance.now()-last>90){X.view.vx=X.view.vy=0;O.spin=0}};gl.addEventListener('pointerup',up);gl.addEventListener('pointercancel',up);
gl.addEventListener('wheel',e=>{e.preventDefault();if(!G.paused)zoom(Math.exp(-e.deltaY*.0015))},{passive:false});

// ---------- Maine, the names, and the stories he can open ----------
const NAMES=Object.entries(A.names),PIC=c=>c.who?`<img src="icons/ages/${c.who}.webp" alt="">`:`<i>${c.pic}</i>`,seenKey=(i,j)=>i+'.'+j;
const place=c=>c.at==='maine'?X.pin():c.at;let L=[],tags=[],btns=[];
// little round pictures on the globe, one for each story at this stop
function spots(i){const C=i<0?[]:CARDS[i];$('spots').innerHTML='<b class="lb me">Maine</b>'+NAMES.map(n=>`<b class="lb">${n[0]}</b>`).join('')+C.map((c,j)=>c.at==='maine'?'':`<button class="pin ${P.look[seenKey(i,j)]?'ok':''}" data-j="${j}" aria-label="${c.n}">${PIC(c)}</button>`).join('');
 L=[...$('spots').querySelectorAll('.lb')];tags=[...$('spots').querySelectorAll('.pin')].map(e=>{e.onclick=()=>{if(!G.paused){K.audio();look(i,+e.dataset.j)}};return[e,C[+e.dataset.j]]})}
function labels(){if(O.on)return pins();const put=(e,s,dy,x)=>{e.style.visibility=s.on&&x?'':'hidden';e.style.transform=`translate(${s.x.toFixed(1)}px,${(s.y+dy).toFixed(1)}px) translate(-50%,-50%)`},open=G.at==='globe',stage=false,m=X.pin(),a=X.age,s=X.see(...m,1.03),h=X.see(...m,1.16),my=Math.min(h.y,s.y);put(L[0],{x:h.x,y:my,on:s.on},-24,!stage);
 const used=[[h.x,my-24,L[0].offsetWidth/2,16]];for(const[e,c]of tags){const q=X.see(...place(c),1.05);let y=q.y;for(const[x,v,w,t]of used)if(Math.abs(x-q.x)<w+24&&Math.abs(v-y)<t+24)y=v+(y<v?-1:1)*(t+26);used.push([q.x,y,24,24]);put(e,{x:q.x,y,on:q.z>.18},0,open&&!stage)}
 NAMES.forEach((n,i)=>{const e=L[i+1],q=X.see(...X.spot(n[1],a));let ok=G.names&&q.on&&!stage;if(ok){const w=e.offsetWidth/2;for(const[x,y,v,t]of used)if(Math.abs(x-q.x)<w+v+4&&Math.abs(y-q.y)<t+14)ok=false;if(ok)used.push([q.x,q.y,w,14])}put(e,q,0,ok)})}
$('meB').onclick=()=>{if(G.paused||G.at!=='globe')return;K.audio();const m=X.pin();free=true;X.go(m[0],m[1]-6);chime()};
const nameB=()=>{$('naB').classList.toggle('y',!!G.names);$('naB').setAttribute('aria-pressed',!!G.names)};$('naB').onclick=()=>{if(G.paused)return;K.audio();G.names=!G.names;P.names=G.names?1:0;save();tone(G.names?760:520,.08,.14,'triangle');nameB()};
// the buttons: the stories of this stop, or what he can do inside a story
function row(l){btns=l.filter(Boolean);$('row').innerHTML=btns.map((q,i)=>`<button class="btn ${q.chip?'chip':q.sm?'sm':'go'} ${q.c||''}" data-i="${i}"${q.al?` aria-label="${q.al}"`:""}>${q.t}</button>`).join('');for(const e of $('row').children){e.onclick=()=>press(+e.dataset.i);e.onkeydown=v=>{if(v.code==='Space')v.preventDefault()}}box=''}
function press(i){const q=btns[i];if(!q||G.paused)return false;K.audio();q.on();return true}G.press=press;G.btns=()=>btns;
const chips=i=>row(i<0?[]:CARDS[i].map((c,j)=>({chip:1,c:P.look[seenKey(i,j)]?'ok':'',t:`${PIC(c)}<span>${c.n}</span>`,on:()=>look(i,j)})));
// inside a place: a round button for each thing he can look at. One that isn't in the picture waits at the edge
function pins(){const b=O.box;if(!b)return;const used=[];for(const[e,id]of tags){const q=O.see(id);let x=q.x,y=q.y;if(!q.on)x=q.x>b.x+b.w/2?b.x+b.w:b.x;x=clamp(x,b.x+28,b.x+b.w-28);y=clamp(y,b.y+30,b.y+b.h-30);const m=$('mini').getBoundingClientRect();if(m.width&&x>m.left-28&&y<m.bottom+28)y=m.bottom+30;for(const[u,v]of used)if(Math.abs(u-x)<54&&Math.abs(v-y)<54)y=v+56>b.y+b.h-28?v-56:v+56;used.push([x,y]);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`}}
// the words for one spot: a story of this stop, or one that only lives in this place
const wordsAt=(id,s)=>CARDS[G.i].find(c=>c.in&&c.in[0]===id&&c.in[1]===s)||{...AGESPOTS[id][s],who:AGESPOTS[id][s].pic?null:s},pinPic=(id,s)=>{const c=wordsAt(id,s),w=O.here.spots[s].who;return w?`<img src="icons/ages/${w.id}.webp" alt="">`:`<i>${c.pic}</i>`};
function around(id,s){L=[];$('spots').innerHTML=Object.keys(O.here.spots).filter(k=>k!==s).map(k=>`<button class="pin ${P.look[id+'.'+k]?'ok':''}" data-s="${k}" aria-label="${wordsAt(id,k).h}">${pinPic(id,k)}</button>`).join('');tags=[...$('spots').children].map(e=>{e.onclick=()=>{if(G.paused)return;K.audio();tone(700,.07,.14,'triangle');O.look(e.dataset.s);tell(id,e.dataset.s)};return[e,e.dataset.s]})}
function tell(id,s){const c=wordsAt(id,s),a=O.here.spots[s].who;try{speechSynthesis.cancel()}catch(e){}P.look[id+'.'+s]=1;save();G.spot=s;card(c);around(id,s);row([c.go?{t:c.go[0],c:'b',on:()=>{O.act(c.go[1],c.go[1]==='rear'?5:3.4);if(c.go[1]==='yawn')rumble();else if(c.go[1]==='trunk'){tone(330,.9,.25,'sawtooth',.2,620);tone(500,.7,.12,'square',.3,880)}else chime()}}:null,a&&O.SIZE[a.id]?{t:'📏 <span>Size</span>',al:'Show or hide how big he was',sm:true,c:O.size?'y':'',on:()=>{O.setSize(!O.size);P.size=O.size?1:0;save();tone(O.size?760:520,.08,.14,'triangle');$('row').children[btns.findIndex(b=>/Size/.test(b.t))].classList.toggle('y',O.size)}}:null,say(c.h,c.d)])}
G.goTo=s=>{O.look(s);tell(O.id,s)};
const say=(h,d)=>({t:'🔈 <span>Read it</span>',al:'Read it to me',sm:true,on:()=>speak(h+'. '+d)}),rumble=()=>{tone(62,2.2,.5,'sawtooth',0,41);tone(48,2.4,.5,'triangle',.05,36);sweep(90,150,60,2.2,.5,.8)};
function card(c){$('card').innerHTML=`<h3>${c.h}</h3>${c.sz?`<div class="sz">${c.sz}</div>`:''}<p>${c.d}</p>`;$('card').hidden=false;box='';if(P.read)speak(c.h+'. '+c.d)}
let after=null,cur=null;$('mini').onclick=()=>{if(!G.paused)shut()};
function look(i,j){const c=CARDS[i][j];cur=c;G.at='look';G.i=i;G.j=j;G.want=G.q=i;G.play=false;playB();$('tR').value=i;X.show(mapAge(i));const y=words(STOPS[i].a);coach(STOPS[i].a?y.join(' '):'Today');$('play').classList.add('close');$('time').hidden=true;tone(700,.07,.14,'triangle');P.look[seenKey(i,j)]=1;save();was=was||[X.view.lon,X.view.lat,X.view.zoom];
 const p=place(c),ok={t:'OK ▶',c:'g',on:()=>shut()},go=()=>{card(c);row([ok,c.drop?{t:'☄️ Again',c:'b',on:()=>look(i,j)}:null,c.door?{t:c.door[0],c:'b',on:()=>{location.href=c.door[1]}}:null,say(c.h,c.d)])};
 if(c.in){row([]);const[id,s]=c.in,here=()=>G.at==='look'&&cur===c,enter=()=>{if(!here())return;const f=()=>{if(!here())return;const m=$('mini');X.mini(m.firstChild,p[0],p[1]);O.size=P.size!==0;O.zoom=1;let ok=false;try{ok=O.ready(id)&&O.go(id,s)}catch(e){console.error(e);O.close()}$('veil').classList.remove('on');if(ok){m.hidden=false;tell(id,s);if(!P.giz&&O.kid()){P.giz=1;save();if(!TEST)setTimeout(()=>toast('Gizmo came along!',2.2),500)}}else{X.go(p[0],p[1]);G.zoomTo=1.7;go()}};if(TEST)f();else{$('veil').classList.add('on');setTimeout(f,280)}};X.go(p[0],p[1]);if(O.ready(id))enter();else{$('toast').classList.add('on');toast('Here we go…',9);O.load(O.need(id)).then(()=>{$('toast').classList.remove('on');enter()})}}
 else if(c.drop){$('card').hidden=true;row([]);coach('Look up! Here comes a giant rock…');X.go(p[0]+14,p[1]+4);G.zoomTo=.62;X.drop(...p);sweep(120,900,300,3.4,.22,1.2);after=[5.6,()=>{coach(words(STOPS[i].a).join(' '));go()}];G.bang=false}
 else{X.go(p[0],p[1]-3);G.zoomTo=1.75;go()}}G.look=look;
let was=null;
function shut(){after=null;cur=null;O.close();$('mini').hidden=true;$('veil').classList.remove('on');X.calmDown();$('card').hidden=true;$('play').classList.remove('close');$('time').hidden=false;$('toast').classList.remove('on');try{speechSynthesis.cancel()}catch(e){}G.at='globe';if(was){X.go(was[0],was[1]);G.zoomTo=was[2];was=null}lastI=-1;stay=true;row([]);spots(-1)}G.shut=shut;

// ---------- The clock ----------
let lastI=-1,clickAt=0,box='';
function arrive(i){lastI=i;if(G.find)return;coach(STOPS[i].say);spots(i);chips(i);O.load([...new Set(CARDS[i].filter(c=>c.in).flatMap(c=>O.need(c.in[0])))]);if(!free&&!stay)X.go(...STOPS[i].see);if(!P.seen[i]){P.seen[i]=1;save();chime()}if(STOPS.every((_,k)=>P.seen[k]))win('ride')}
function room(){const w=innerWidth,h=innerHeight,q=e=>$(e).getBoundingClientRect(),t=q('time'),r=q('row'),c=q('coach'),d=q('card'),open=G.at!=='globe',wide=w>h*1.15,k=[w,h,t.top|0,r.top|0,c.bottom|0,d.top|0,d.bottom|0,G.at].join();if(k===box)return;box=k;$('row').style.setProperty('--th',wide||open?'0px':$('time').offsetHeight+10+'px');
 // wide screens: the globe fills the height, and the cards sit beside it. Tall screens: it sits between them
 const foot=(r.height?r.top:h)-6;if(!open)X.box=wide?{x:0,y:4,w,h:t.top-8}:{x:0,y:c.bottom+2,w,h:Math.max(120,(r.height?r.top:t.top)-c.bottom-6)};
 else{const has=!$('card').hidden;X.box=O.box=wide?{x:has?d.right+6:0,y:56,w:w-(has?d.right+6:0)-8,h:foot-56}:{x:4,y:c.bottom+4,w:w-8,h:Math.max(120,(has?d.top:foot)-c.bottom-10)}}}
G.start=()=>{G.mode='play';$('play').hidden=false;G.done={...P.done};G.find=null;$('game').hidden=true;$('play').classList.remove('gaming');G.q=G.want=0;G.peek=null;G.play=false;G.names=!!P.names;free=false;lastI=-1;G.at='globe';G.zoomTo=0;after=null;was=null;cur=null;O.close();$('mini').hidden=true;X.calmDown();$('card').hidden=true;$('time').hidden=false;$('play').classList.remove('close');X.view.zoom=1;$('tR').value=0;K.ticks();playB();nameB();spots(-1);row([]);X.show(200);X.go(-70,2,true);box='';room()};
function frame(dt){K.tidy(dt);if(!G.paused){
  if(after&&(after[0]-=dt)<=0){const f=after[1];after=null;f()}if(cur&&cur.drop&&!G.bang&&X.falling()>3.6){G.bang=true;tone(70,2.6,.6,'sawtooth',0,34);sweep(300,90,50,3,.6,.7)}
  if(G.zoomTo){const z=X.view;z.zoom+=(G.zoomTo-z.zoom)*(1-Math.exp(-dt*3.4));if(Math.abs(z.zoom-G.zoomTo)<.004){z.zoom=G.zoomTo;G.zoomTo=0}}
  if(G.at==='globe'){
  if(G.play){if(G.rest>0)G.rest-=dt;else{const was=G.want;G.want=Math.min(N,G.want+dt*(was<6?.13:.2));const i=Math.floor(G.want+1e-6);if(i>Math.floor(was+1e-6)){G.want=i;G.rest=P.read?8:4.5}$('tR').value=G.want;if(G.want>=N){G.play=false;playB()}}}
  const goal=G.peek!=null?N:G.want,k=1-Math.exp(-dt*(G.peek!=null?7:5));G.q+=(goal-G.q)*k;if(Math.abs(goal-G.q)<.003)G.q=goal;
  const i=near(),on=Math.abs(G.q-i)<.05&&G.peek==null&&Math.abs(G.want-G.q)<.05;if(on&&i!==lastI)arrive(i);if(!on&&lastI>=0&&Math.abs(G.q-lastI)>.06){lastI=-1;if(!G.find){spots(-1);row([])}}
  // the globe drifts toward the next place to look, unless he's spinning it himself
  if(!free&&!stay&&!on&&!G.find&&G.peek==null){const a=Math.floor(G.q),t=G.q-a,s=STOPS[a].see,e=STOPS[Math.min(N,a+1)].see,z=t*t*(3-2*t);X.go(s[0]+(((e[0]-s[0]+540)%360)-180)*z,s[1]+(e[1]-s[1])*z)}
  if(lastI<0&&!G.find&&G.peek==null&&!on){const s=G.q<6?'Watch the land move!':G.q<8.9?'Watch the ice and the sea!':'Here come lots of people!';if($('cT').textContent!==s)coach(s)}
  const c=Math.floor(G.q*8);if(c!==clickAt){clickAt=c;tone(420+G.q*36,.03,.05,'square')}
  for(const[j,e]of[...$('tL').children].entries()){const v=(j===i&&on?'on ':'')+(P.seen[j]?'ok':'');if(e.className!==v)e.className=v}}
  const y=words(toAge(G.q));if($('yr').firstChild.textContent!==y[0]){$('yr').innerHTML=`<b>${y[0]}</b><small>${y[1]}</small>`}
  $('realI').style.left=(1-toAge(G.q)/200)*100+'%';X.show(mapAge(G.q))}
 if(!P.all&&!$('fact').hidden)G.told=1;else if(G.told&&$('fact').hidden){G.told=0;party()}K.hum('air',{type:'lowpass',f:260},.035);room();const tk=G.at==='globe'&&$('card').hidden?'':'none';if($('ticks').style.display!==tk)$('ticks').style.display=tk;if(G.at!=='game'||G.still!==innerWidth*innerHeight){G.still=G.at==='game'?innerWidth*innerHeight:0;X.draw(G.paused?.0001:dt)};labels();HINT.frame(dt)}
// all five badges: a little party, and then what to try next
function party(){if(P.all||G.at!=='globe'||G.find||!GOALS.every(g=>G.done[g.id]))return;P.all=1;save();K.ending('🌍','You’re a World Time Master!','You rode through 200 million years and earned all five badges!','',WAYBACK.next(G.saved(),'ages'))}G.party=party;
const GM=window.AGEGAMES(K,G,{row,spots,back:()=>{after=null;cur=null;O.close();$('mini').hidden=true;$('card').hidden=true;X.calmDown()},home:()=>{lastI=-1;box='';stay=true;row([]);spots(-1)}});$('gmB').onclick=()=>{if(G.paused)return;K.audio();GM.menu()};
G.frame=frame;
G.up=()=>{if(G.at==='look'){K.audio();shut();return true}};
// a card on the Explore page opens one time (#stop=3), one story in it (#stop=3.0) or the games (#games)
G.link=h=>{if(/games/.test(h))return GM.menu();const m=/stop=(\d+)(?:\.(\d+))?/.exec(h);if(!m||!STOPS[+m[1]])return;const i=+m[1],j=m[2];G.q=G.want=i;$('tR').value=i;if(j!==undefined&&CARDS[i][+j])look(i,+j)};
K.begin({init:()=>X.init(),load:()=>X.load()},'ages-tests.js');
})();
