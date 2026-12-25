// The Harbor Time Machine: what he can do there. He slides through time, looks closer, meets the fishing boat of every age, finds moments in time, and puts boats in order.
(()=>{
'use strict';
const X=HARBOR,G=window.__harbor={mode:'load',done:{},X},$=i=>document.getElementById(i),SKY=/#sky/.test(location.hash),SEA=/#sea/.test(location.hash),NOW=Math.max(2026,new Date().getFullYear());
const GOALS=[
 {id:'ride',icon:'⏳',yes:'You rode through time!',fact:['The street that used to be sea','Commercial Street was built on top of old wharves. Under the street, there used to be water!']},
 {id:'boats',icon:'🎣',yes:'You met every boat!',fact:['Fishing never left','The boats changed. The fish changed. But people never stopped fishing here!']},
 {id:'look',icon:'🔍',yes:'You saw it all!',fact:['Look for clues','Next time you visit Commercial Street, look for old brick buildings. You know how they got there!']},
 {id:'find',icon:'🕵️',yes:'Super time detective!',fact:['How do we know?','People saved old maps, drawings and photos. They are clues from long ago!']},
 {id:'line',icon:'🧩',yes:'All in order!',fact:['Old to new','First paddles, then sails, then engines. What do you think comes next?']}];
const K=ANIMALKIT(G,{key:'harbor',place:'maine',goals:GOALS,cam:X.cam,back:SKY||!SEA?['🐟 Back to the Fish Pier',SKY?'pier.html#sky':'pier.html']:['⛵ Back to the boat','ocean.html#pier'],keys:[['◀ ▶','Move through time'],['Space','Let time run'],['1 2 3','Pick a button'],['Drag','Look around'],['Esc','Take a rest']],key1:c=>key(c)}),{P,save,tone,sweep,chime,tada,toast,coach,win,speak,TEST}=K;
P.seen=P.seen||{};P.boats=P.boats||{};P.look=P.look||{};

// ---------- The nine stops ----------
// y: the year. pan: how far along the shore the camera looks. say: the story. see: what he can look at up close [name, x, y, height, card title, card words, camera [eye from the spot: right, back, up], fov]
const at=X.spotAt,STOPS=[
 {y:1600,t:'Long ago',pan:50,say:'Long, long ago, there was no city. Wabanaki families camped, fished and dug clams here.',see:{n:'🔥 The camp',at:[1586,1384,9],h:'A summer camp by the sea',d:'Wabanaki people have fished and dug clams in this bay for thousands of years. One old name for this land means “great neck.” Wabanaki people still live in Maine today!',e:[1642,1440,17],l:[1584,1384,5]}},
 {y:1826,pan:0,say:'A town grew up! Big wooden wharves reached out from Fore Street. Can you see Commercial Street? Not yet!',see:{n:'🏚️ Fore Street',at:[1478,1560,16],h:'Fore Street touched the sea',d:'The water came right up to Fore Street. Ships tied up almost at the front door of the stores!',e:[1548,1652,34],l:[1476,1562,4]}},
 {y:1853.9,pan:10,say:'Look! Workers filled in the water and made Commercial Street. A train runs down the middle!',see:{n:'🚂 The new street',at:[1447,1622,14],h:'A brand-new street',d:'Commercial Street was finished in 1853. It is about a mile long. Before that, there was only water and old wharves here! Trains brought things right to the ships.',e:[1474,1650,15],l:[1424,1628,4]}},
 {y:1866.6,pan:95,say:'On the Fourth of July in 1866, a big fire burned a lot of the city. People helped each other and started over.',see:{n:'⛺ The tents',at:[1700,1130,24],h:'Tents on the hill',d:'Many families lost their homes, so they slept in tents while they built new ones. The new stores were made of brick, because brick doesn’t burn.',e:[1730,1212,46],l:[1700,1128,14]}},
 {y:1883,pan:0,say:'So many masts! In 1883, Portland had 113 big fishing schooners. It was one of the top fishing ports in the country.',see:{n:'🛢️ Barrels of fish',at:[1500,1712,12],h:'Salty fish',d:'No freezers yet! Crews packed mackerel in barrels with lots of salt. The salt kept the fish good for a long, long time.',e:[1586,1790,22],l:[1494,1708,4]}},
 {y:1916,pan:205,say:'What are those giant boxes? Grain elevators! They filled big ships with wheat for people across the ocean.',see:{n:'🌾 Grain elevators',at:[1796,1296,62],h:'Giants full of wheat',d:'Trains brought wheat from Canada. The biggest elevator was as tall as a 17-story building! In 1916, they loaded 37 million bushels.',e:[1930,1470,44],l:[1766,1330,24],et:[1960,1490,62],lt:[1782,1312,22]}},
 {y:1956,pan:-120,say:'The harbor got quiet. The big grain ships stopped coming, and some old wharves fell apart. The fishing boats kept going!',see:{n:'🐟 Sardine factory',at:[1375,1846,24],h:'Tiny fish in tiny cans',d:'Boats brought in little herring. Workers packed them into cans and called them sardines. This factory stood where the Fish Pier is now!',e:[1470,1910,34],l:[1372,1842,6]}},
 {y:1987.3,pan:-190,say:'Hooray for the Fish Pier! People in Portland voted to save room on the water for fishing boats.',see:{n:'🏗️ The Fish Pier',at:[1424,1880,16],h:'Room for fishing boats',d:'The new pier opened in 1983. Then people wanted to build homes and hotels on the wharves. In 1987 the city voted: save the water’s edge for boats and fishing!',e:[1546,1900,40],l:[1406,1846,3]}},
 {y:NOW+.5,t:'Today',pan:-30,say:'Today! Shops, ferries, sailboats and lobster boats all share the harbor. People still fish here every day.',see:{n:'🦞 Lobster traps',at:[1622,1606,12],h:'Traps, traps, traps',d:'See the yellow and green boxes? Those are lobster traps, waiting to go back in the sea. Today, lobster earns more money than any other catch in Maine.',e:[1690,1688,18],l:[1614,1600,4]}}];
const BOATS=[
 {t:'Birchbark canoe',f:'🦪 🐟',d:'Wabanaki people made canoes from birch bark. They are light, strong and fast. People still build them this way today!'},
 {t:'Pinky',f:'🐟 cod and mackerel',d:'A pinky is pointy at both ends! A small crew caught cod and mackerel with hooks. They put salt on the fish to keep it good.'},
 {t:'Schooner with dories',f:'🐟 cod and haddock',d:'See the little yellow boats in a stack? They are dories. Two people rowed each one and fished with long lines.'},
 {t:'Lobster smack',f:'🦞 lobster',d:'She had holes in her on purpose! Sea water filled one special room, so the lobsters stayed alive all the way to the store.'},
 {t:'Mackerel schooner',f:'🐟 mackerel',d:'The crew rowed a giant net in a circle around the fish. Then they pulled it shut at the bottom, like a purse!'},
 {t:'Sardine carrier',f:'🐟 herring',d:'Listen, an engine! She carried little herring to the factories. There they turned into cans of sardines.'},
 {t:'Dragger',f:'🐟 haddock and redfish',d:'A dragger pulls a big net along the bottom of the sea. Around 1956, two or three dozen draggers worked from Portland.'},
 {t:'Steel dragger',f:'🐟 flounder and cod',d:'Strong steel boats like the Blueberry sold their fish at the new Fish Pier. In 1987, Portland had 92 fishing boats.'},
 {t:'Lobster boat',f:'🦞 lobster',d:'Just one or two people work each boat. As many as 250 lobster boats fish from Portland in a busy season!'}];
// a short line for the time between two stops
const BETWEEN=G.BETWEEN=['People cut down trees and built a little town by the water.','More ships, more wharves, more stores!','Trains and ships kept the new street very busy.','Bang, bang, bang! Everybody was building with brick.','Here come the steamships! They have engines, so they don’t need wind.','Cars drove down the street, and fishing boats got engines, too.','The giant grain elevators came down. Many wharves were old and quiet.','People fixed up the old brick buildings. New shops moved in!'];
// the bridges to South Portland: [from this stop on, tag, title, words]
const SPANS=G.SPANS=[[1,'🌉 Toll bridge','You had to pay to cross!','People built this flat wooden bridge in 1823. It cost two cents to walk across, and six cents for a horse. Back then, South Portland was called Cape Elizabeth.'],
 [2,'🌉 Old bridge','Free at last','In 1851, people stopped paying to cross. Wagons rolled over this wooden bridge all day long.'],
 [4,'🌉 Swing bridge','The bridge that turned','The middle was made of iron. It could swing to the side like a gate, so tall ships could sail by. Try it!'],
 [5,'🌉 New bridge!','The Million Dollar Bridge','It opened in 1916 and cost about a million dollars! White arches held up the road, and streetcars rode across. The middle lifts up for ships!'],
 [6,'🌉 Drawbridge','The Million Dollar Bridge','This bridge stood for more than 80 years. When a ship came, the middle lifted up, and all the cars had to wait.'],
 [8,'🌉 Casco Bay Bridge','The Casco Bay Bridge','This one opened in 1997. It is much higher than the old bridge, but the middle still lifts up for big ships!']];
const spanAt=i=>SPANS.filter(q=>q[0]<=i).pop();
G.STOPS=STOPS;G.BOATS=BOATS;const N=STOPS.length-1;
// the slider: every stop is the same distance from the next one
X.pans=STOPS.map(s=>s.pan);const toYear=q=>{const i=Math.min(N-1,Math.floor(q)),t=q-i;return STOPS[i].y+(STOPS[i+1].y-STOPS[i].y)*t},label=(q,y)=>q>=N-.02?'Today':y<1700?'Long ago':String(Math.floor(y));
const clamp=K.clamp,mix=(a,b,t)=>a+(b-a)*t,near=()=>Math.round(G.q);

// ---------- Buttons, cards and name tags ----------
let btns=[],tags=[],pics=null;const show=(id,on)=>{$(id).hidden=!on};
function row(l){btns=l.filter(Boolean);$('row').innerHTML=btns.map((q,i)=>q.pic?`<button class="btn pic ${q.c||''}" data-i="${i}"><img src="${q.pic}" alt=""><span>${q.t}</span></button>`:`<button class="btn ${q.sm?'sm':'go'} ${q.c||''}" data-i="${i}">${q.t}</button>`).join('');for(const e of $('row').children){e.onclick=()=>press(+e.dataset.i);e.onkeydown=v=>{if(v.code==='Space')v.preventDefault()}}}
function press(i){const q=btns[i];if(!q||G.paused)return false;K.audio();q.on();return true}G.press=press;G.btns=()=>btns;
function spots(l){tags=l;$('spots').innerHTML=l.map((q,i)=>`<button class="btn tag ${q.c||''}" data-i="${i}">${q.t}</button>`).join('');[...$('spots').children].forEach((e,i)=>{e.style.visibility='hidden';e.onclick=()=>{if(!G.paused){K.audio();tags[i].on()}}})}G.tags=()=>tags;
const place=()=>{const low=innerHeight-$('time').offsetHeight-($('row').offsetHeight||0)-46,top=innerWidth<=640?172:innerHeight<=460?100:128,P1=[];tags.forEach((q,i)=>{const e=$('spots').children[i];if(!e)return;const v=X.see(...q.at),w=e.offsetWidth/2+8;let x=clamp(v.x,w,innerWidth-w),y=clamp(v.y,top,Math.max(180,low));if(q.pin&&(v.on===false||v.x<w)){x=w+2;y=clamp(innerHeight*(innerWidth<=640?.36:.47),top,Math.max(180,low));v.on=true}
 for(const[a,b,c]of P1)if(Math.abs(x-a)<w+c&&Math.abs(y-b)<48)y=b+48<low+20?b+48:b-48;P1.push([x,y,w]);e.style.visibility=v.on===false?'hidden':'';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`})};
const click=()=>tone(700,.07,.14,'triangle'),no=()=>{tone(230,.2,.16,'triangle',0,170)};
function clean(){X.close=false;if(G.at==='port')X.portOpen(false);G.crate=null;X.s.t=10.6*3600;$('play').classList.remove('close');show('card',false);$('toast').classList.remove('on');spots([]);row([]);K.untell();G.play=false;playB()}
const back=f=>{G.back=f;$('backB').hidden=!f};$('backB').onclick=()=>{if(!G.paused&&G.back){K.audio();tone(520,.12,.14,'triangle',0,390);G.back()}};
function key(c){if(c==='ArrowLeft'||c==='ArrowRight'){if($('time').hidden)return true;touchTime(G.want+(c==='ArrowRight'?.25:-.25));return true}if(c==='Home'||c==='End'){if(!$('time').hidden)touchTime(c==='End'?N:0);return true}if(c==='Space'){if(!$('time').hidden&&G.at==='bay')$('goB').click();else press(0);return true}if(/^Digit[1-9]$/.test(c))return press(+c[5]-1);if(c==='Enter'&&(document.activeElement===document.body||document.activeElement===$('tR')))return press(0);return false}

// ---------- The slider ----------
$('tR').max=N;$('tL').innerHTML=STOPS.map((s,i)=>`<button data-i="${i}" style="left:${i/N*100}%" aria-label="Go to ${s.t||Math.floor(s.y)}"><span class="L">${i?s.t||Math.floor(s.y):'🌲'}</span><span class="S">${i?s.t?'Now':Math.floor(s.y):'🌲'}</span></button>`).join('');
for(const e of $('tL').children)e.onclick=()=>{K.audio();touchTime(+e.dataset.i)};
$('tR').oninput=()=>{K.audio();touchTime(+$('tR').value,true)};$('tR').onchange=()=>{const i=Math.round(G.want);if(Math.abs(G.want-i)<.13)touchTime(i)};
function touchTime(q,own){G.want=clamp(q,0,N);G.play=false;G.peek=null;playB();if(!own)$('tR').value=G.want}G.time=(q)=>{touchTime(q);G.q=G.want;$('tR').value=G.q};
const playB=()=>{$('goB').textContent=G.play?'⏸':'▶';$('goB').setAttribute('aria-label',G.play?'Stop time':'Let time run')};
$('goB').onclick=()=>{if(G.paused)return;K.audio();if(!G.play&&G.want>=N-.02){G.want=G.q=0;$('tR').value=0}G.play=!G.play;G.rest=0;playB();click()};
// hold to see today, let go to come back
const eye=$('nowB');const peek=on=>{if(G.paused||G.at!=='bay'&&G.at!=='find')return;if(on){if(G.peek===null||G.peek===undefined){G.peek=G.q;sweep(300,1400,700,.5,.2,.8)}}else if(G.peek!=null){sweep(900,500,260,.4,.16,.8);G.q=G.peek;G.peek=null}};eye.onpointerdown=e=>{K.audio();try{eye.setPointerCapture(e.pointerId)}catch(x){}peek(true)};eye.onpointerup=eye.onpointercancel=()=>peek(false);eye.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();if(!e.repeat)peek(true)}};eye.onkeyup=e=>{if(e.code==='Enter'||e.code==='Space')peek(false)};eye.oncontextmenu=e=>e.preventDefault();

// ---------- In the bay ----------
let lastI=-1,lastTick=0;
function bay(cut){clean();G.at='bay';lastI=-1;back(null);show('time',true);X.go(X.bay(panAt(G.q)),cut);K.ticks();buttons();if(STOPS.every((_,k)=>P.look[k]))win('look');if(BOATS.every((_,k)=>P.boats[k]))win('boats');if(!P.said){P.said=1;save()}}
G.bay=bay;const panAt=q=>{const i=Math.min(N-1,Math.floor(q)),t=q-i,e=t*t*(3-2*t);return mix(STOPS[i].pan,STOPS[i+1].pan,e)};
const buttons=()=>row([{t:'🕵️ Time detective',c:G.done.find?'ok':'b',on:()=>detective()},{t:'🧩 Line them up',c:G.done.line?'ok':'',on:()=>line()},{t:'🏰 The old fort',on:()=>{location.href='shore.html'+(SKY?'#sky':SEA?'#sea':'')}}]);
function arrive(i){lastI=i;const s=STOPS[i],b=X.berth(i);if(G.at!=='bay')return;coach(s.say);if(!P.seen[i]){P.seen[i]=1;save();chime()}
 const L=s.see;spots([{t:L.n,c:P.look[i]?'ok':'',at:L.at,on:()=>look(i)},{t:'🎣 '+BOATS[i].t,c:P.boats[i]?'ok':'y',at:[b[0],b[1],Math.min(24,X.length()*.9+3)],on:()=>boat(i)},i?{t:spanAt(i)[1],c:P.span&&P.span[i]?'ok':'',at:[1290,2300,14],pin:true,on:()=>bridge(i)}:null,i===N?{t:'🚢 Container ship',c:P.port?'ok':'',at:[1243,2165,30],pin:true,on:()=>port()}:null].filter(Boolean));if(STOPS.every((_,k)=>P.seen[k]))win('ride');check()}
function card(h,sub,d,read){$('card').innerHTML=`<h3>${h}</h3>${sub?`<div class="sz">${sub}</div>`:''}<p>${d}</p>`;show('card',true);if(P.read)speak(h+'. '+d)}
const say=(h,d)=>({t:'🔈 Read it',sm:true,on:()=>speak(h+'. '+d)});
function look(i){clean();G.want=G.q=i;$('tR').value=i;$('play').classList.add('close');X.close=true;if(i===2)X.callTrain(...STOPS[2].see.l);G.at='look';G.i=i;const s=STOPS[i],L=s.see;show('time',false);back(()=>bay());coach(s.t&&i?'Today':s.t||`The year ${Math.floor(s.y)}`);const f=L.e,dx=f[0]-L.l[0],dy=f[1]-L.l[1];X.go({eye:f,look:L.l,fov:44,shift:[-.10,0],eyeTall:L.et||[L.l[0]+dx*1.35,L.l[1]+dy*1.35,f[2]*1.35],lookTall:L.lt,fovTall:56,shiftTall:[0,-.02]});card(L.h,'',L.d);click();P.look[i]=1;save();
 row([{t:'OK ▶',c:'g',on:()=>bay()},say(L.h,L.d),i===N?{t:'🐟 Fish Pier',sm:true,on:()=>K.leave()}:null]);}
function boat(i){clean();G.want=G.q=i;$('tR').value=i;$('play').classList.add('close');X.close=true;G.at='boat';G.i=i;const b=BOATS[i],q=X.berth(i),z=X.length();show('time',false);back(()=>bay());coach(`The fishing boat of ${i===0?'long ago':i===N?'today':Math.floor(STOPS[i].y)}`);const d=z*1.55+9,h=z*.42+3,c=z*.26+.6;X.go({eye:[q[0]+.90*d,q[1]+.40*d,h],look:[q[0],q[1],c],fov:42,shift:[-.10,0],eyeTall:[q[0]+.90*d*1.35,q[1]+.40*d*1.35,h*1.35],fovTall:52,shiftTall:[0,-.04]});card(b.t,`Catch: ${b.f}`,b.d);tone(196,.7,.14,'sawtooth',0,190);P.boats[i]=1;save();
 row([{t:'OK ▶',c:'g',on:()=>bay()},say(b.t,b.d)]);}
function bridge(i){clean();G.want=G.q=i;$('tR').value=i;$('play').classList.add('close');X.close=true;G.at='bridge';G.i=i;const b=spanAt(i),now=i===N;show('time',false);back(()=>bay());coach(now?'Today':`The year ${Math.floor(STOPS[i].y)}`);const eye=now?[1440,2208,44]:i<4?[1322,2098,20]:[1408,2226,24],lk=now?[1236,2284,13]:i<4?[1216,2142,5]:[1286,2294,6];X.go({eye,look:lk,fov:46,shift:[-.10,-.04],eyeTall:[lk[0]+(eye[0]-lk[0])*1.5,lk[1]+(eye[1]-lk[1])*1.5,eye[2]*1.5],lookTall:lk,fovTall:56,shiftTall:[0,-.05]});X.s.t=8.7*3600;card(b[2],'',b[3]);click();(P.span=P.span||{})[i]=1;save();
 row([STOPS[i].y>=1880?{t:i<5?'⛵ Swing it open!':'🚢 Open it up!',c:'b',on:()=>{if(X.ship==null){X.openUp();for(let k=0;k<5;k++)tone(k%2?660:880,.18,.16,'square',k*.22);sweep(200,320,180,3,.2,.6,1.1)}}}:null,{t:'OK ▶',c:'g',on:()=>bay()},say(b[2],b[3])])}
// the container port: bring in the ship, then unload her
const PORT=G.PORT=[['A ship from Iceland!','In March 2013, the Reykjafoss sailed in. No ship had linked Maine straight to Europe for over 30 years! Her company is called Eimskip.'],
 ['Two giant cranes','These cranes drive around on dozens of wheels! Each one can lift 124 tons. That’s as heavy as about 20 elephants!'],
 ['What’s inside?','Lots of these boxes are giant refrigerators full of fish! This big ship is part of the fishing story, too.']];
const horn=()=>{tone(116,1.5,.3,'sawtooth',0,114);tone(174,1.5,.16,'sawtooth',0,172)};
function port(){clean();G.want=G.q=N;$('tR').value=N;$('play').classList.add('close');X.close=true;G.at='port';show('time',false);back(()=>bay());X.portOpen(true);X.s.t=9*3600;const s=X.quay;X.go({eye:[...s(52,172),44],look:[...s(74,-8),13],fov:46,shift:[-.11,0],eyeTall:[...s(66,250),62],lookTall:[...s(64,0),12],fovTall:58,shiftTall:[0,-.06]});click();step(0)}G.port=port;
// from up high he can see where each box lands
const above=()=>{const s=X.quay;X.go({eye:[...s(50,104),94],look:[...s(66,-14),6],fov:46,shift:[-.11,0],eyeTall:[...s(60,150),140],lookTall:[...s(60,-10),6],fovTall:54,shiftTall:[0,-.06]})};
function step(k){G.crate=k;const p=PORT[k];card(p[0],'',p[1]);coach(['Here’s Portland’s container port. The cranes are ready!','She’s here! Can you unload her?','Great unloading! Trucks and trains take the boxes from here.'][k]);if(k===2){P.port=1;save();chime();X.act('Jump')}
 row([k===0?{t:'🚢 Bring in the ship!',c:'b',on:()=>{if(X.port.phase!=='away')return;X.shipIn();horn();row([say(...p)])}}:k===1?{t:X.port.moved?'🏗️ Two more!':'🏗️ Unload!',c:'b',on:()=>{if(X.unload()){above();for(let i=0;i<6;i++)tone(880,.09,.1,'square',i*.4);sweep(160,240,160,6,.16,.8);row([say(...p)])}}}:null,k?{t:'OK ▶',c:'g',on:()=>bay()}:null,say(...p)])}
G.look=look;G.boat=boat;G.bridge=bridge;

// ---------- Time detective: slide until you find it ----------
const ASK=G.ASK=[
 {q:'Find a time with no city at all. Just trees!',a:0,b:1700,yes:'Yes! Only trees and canoes.',hint:'Slide way back!'},
 {q:'Find two giant grain elevators by the water!',a:1902.5,b:1942.9,yes:'There they are! Huge!',hint:'Look for big boxes on the right.'},
 {q:'Find Commercial Street when it was brand new!',a:1851.5,b:1865,yes:'Yes! It opened in 1853.',hint:'Look for the first train.'},
 {q:'Find a time when Fore Street was right by the water!',a:1780,b:1850.5,yes:'Yes! No Commercial Street yet.',hint:'Before the new street.'},
 {q:'Find the Fish Pier when it was brand new!',a:1983,b:1996,yes:'You found it! It opened in 1983.',hint:'Watch the left side of the harbor.'},
 {q:'Find the very first brick stores after the big fire!',a:1867.6,b:1880,yes:'Yes! The city came back fast.',hint:'A little after 1866.'}];
function detective(){clean();G.at='find';G.n=0;back(()=>bay());ask()}G.detective=detective;
function ask(){const q=ASK[G.n];show('time',true);X.go(X.bay(panAt(G.q)));coach(`${G.n+1} of ${ASK.length}: ${q.q}`);G.miss=0;row([{t:'🔎 Found it!',c:'g',on:check1}]);if(P.read)speak(q.q)}
function check1(){if(G.end>0)return;const q=ASK[G.n],y=toYear(G.want);if(y>=q.a&&y<=q.b){G.q=G.want;chime();toast(q.yes,2.4);X.act('Jump');row([]);G.end=TEST?.01:2.4;G.fin=()=>{G.n++;if(G.n<ASK.length)ask();else{win('find');bay();check()}}}else{no();G.miss++;toast(G.miss>1?q.hint:y<q.a?'Not yet! Go later. ▶':'Too far! Go back. ◀',2)}}G.found=check1;

// ---------- Line them up: old to new ----------
const KINDS=['canoe','pinky','dories','smack','seiner','carrier','dragger','steel','lobster'],ROUNDS=[[0,2,6,8],[1,4,5,8],[0,1,3,7]];
function line(){clean();G.at='line';G.n=0;back(()=>bay());show('time',false);if(!pics)pics=X.pictures(KINDS);X.go(X.bay(0));round()}G.line=line;
function round(){const r=ROUNDS[G.n];G.next=0;G.order=r.map((b,i)=>({b,k:(i*3+G.n+1)%4+(i*.1)})).sort((a,b)=>a.k-b.k).map(q=>q.b);coach(`Round ${G.n+1} of ${ROUNDS.length}: which fishing boat is the oldest? Tap it!`);deal()}
function deal(){const r=ROUNDS[G.n];row(G.order.map(b=>{const p=r.indexOf(b),ok=p<G.next;return{t:ok?`${p+1}. ${b===0?'Long ago':b===N?'Today':Math.floor(STOPS[b].y)}`:BOATS[b].t,pic:pics[KINDS[b]],c:ok?'ok':'',b,on:()=>pickOne(b)}}))}
function pickOne(b){if(G.end>0)return;const r=ROUNDS[G.n],p=r.indexOf(b);if(p<G.next)return;if(p===G.next){G.next++;tone(520+G.next*110,.2,.2,'triangle');deal();if(G.next<4)coach('Yes! Which one came next?');else{chime();toast(['Great!','You’ve got it!','Wow, perfect!'][G.n],1.8);G.end=TEST?.01:2;G.fin=()=>{G.n++;if(G.n<ROUNDS.length)round();else{win('line');bay();check()}}}}else{no();toast(b<4?'That one is older, but not the next one.'.replace('older, but not the next one','not next. Look again'):'Newer! Look for paddles, then sails, then engines.',2.2)}}G.pickBoat=pickOne;

// ---------- The end, and the clock ----------
function check(){if(!G.over&&GOALS.every(g=>G.done[g.id])){G.over=true;G.end=TEST?.01:3;G.fin=()=>K.ending('⏳','You’re a Time Captain!','You watched Portland grow up. The boats changed, the fish changed, and the fishing never left!','Every building here is a good guess from old maps, drawings and stories. Can you find an old picture of a place you know?')}}
G.start=()=>{G.mode='play';$('play').hidden=false;G.done={...P.done};G.over=GOALS.every(g=>P.done[g.id]);G.q=0;G.want=0;G.peek=null;G.end=0;$('tR').value=0;X.year=STOPS[0].y;X.snap();playB();bay(true)};
let clickAt=0;
function frame(dt){K.tidy(dt);if(!G.paused){
  if(G.end>0&&(G.end-=dt)<=0){G.end=0;const f=G.fin;G.fin=null;if(f)f()}
  if(G.at==='port'&&G.btns().length===1&&!X.portBusy()){if(G.crate===0&&X.port.phase==='docked')step(1);else if(G.crate===1&&X.port.moved)step(X.port.moved>=6?2:1)}
  if(G.at==='bay'||G.at==='find'){
   if(G.play){if(G.rest>0)G.rest-=dt;else{const was=G.want;G.want=Math.min(N,G.want+dt*.24);const i=Math.floor(G.want+1e-6);if(i>Math.floor(was+1e-6)){G.want=i;G.rest=P.read?7:3.4}$('tR').value=G.want;if(G.want>=N){G.play=false;playB()}}}
   const goal=G.peek!=null?N:G.want,k=1-Math.exp(-dt*(G.peek!=null?9:7));G.q+=(goal-G.q)*k;if(Math.abs(goal-G.q)<.004)G.q=goal;
   const i=near(),on=Math.abs(G.q-i)<.09&&G.peek==null&&Math.abs(G.want-G.q)<.05;if(on&&i!==lastI)arrive(i);if(!on&&lastI>=0&&(Math.abs(G.q-lastI)>.16)){lastI=-1;if(G.at==='bay')spots([])}if(!on&&G.at==='bay'&&G.peek==null&&lastI<0&&Math.abs(G.q-i)>.16){const b=Math.min(N-1,Math.floor(G.q));if($('cT').textContent!==BETWEEN[b])coach(BETWEEN[b])}
   const c=Math.floor(G.q*8);if(c!==clickAt){clickAt=c;tone(420+G.q*40,.03,.05,'square')}X.go(X.bay(panAt(G.q)));
   for(const[j,e]of[...$('tL').children].entries())e.className=(j===i&&on?'on ':'')+(P.seen[j]?'ok':'')}
  X.year=G.q>=N-.001?STOPS[N].y:toYear(G.q);const w=label(G.q,X.year);if($('yr').textContent!==w){$('yr').textContent=w;$('yr').classList.toggle('w',w.length>6)}}
 G.audio&&0;K.hum('sea',{type:'lowpass',f:420},.05);X.draw(G.paused?.0001:dt);const th=$('time').hidden?0:$('time').offsetHeight+10;if(th!==G.th){G.th=th;$('row').style.setProperty('--th',th+'px')}place()}
G.frame=frame;G.toYear=toYear;
addEventListener('resize',()=>X.again());
K.begin({init:()=>X.init(),load:()=>X.load()},'harbor-tests.js');
})();
