// The Fort Time Machine: what he can do there. He slides through time, looks closer, puts the fallen stones back, pulls up lobster traps like a fisherman of 1910, and finds moments in time.
// The slider works like the one in harbor-game.js. The world is in shore-world.js.
(()=>{
'use strict';
const X=HARBOR,SH=HARBORSIDE,G=window.__shore={mode:'load',done:{},X,SH},$=i=>document.getElementById(i),BOAT=/#boat/.test(location.hash),TAIL=/#sky/.test(location.hash)?'#sky':BOAT||/#sea/.test(location.hash)?'#sea':'',NOW=Math.max(2026,new Date().getFullYear()),NEED=12;
const GOALS=[
 {id:'ride',icon:'⏳',yes:'You rode through time!',fact:['One fort, so many jobs','Soldiers used Fort Preble for more than 140 years. Then it turned into a school!']},
 {id:'look',icon:'🔍',yes:'What a good explorer!',fact:['You can visit','You can walk on Willard Beach, see the old walls, and follow the stones to the lighthouse.']},
 {id:'wall',icon:'🧱',yes:'You fixed the wall!',fact:['A plan for the stones','In 2023, workers took down six wobbly stones. They wrote down where each one goes, so someday they can go back!']},
 {id:'haul',icon:'🦞',yes:'You pulled every trap!',fact:['Strong arms','Long ago, there were no motors to help. Fishermen rowed out and pulled up every trap by hand.']},
 {id:'find',icon:'🕵️',yes:'Super time detective!',fact:['How do we know?','People saved old maps, photos and stories. You can save stories, too. Ask your family!']}];
const K=ANIMALKIT(G,{key:'shore',place:'maine',goals:GOALS,cam:X.cam,back:BOAT?['⛵ Back to the boat','ocean.html#fort']:['🌉 Portland side','harbor.html'+TAIL],keys:[['◀ ▶','Move through time'],['Space','Let time run'],['1 2 3','Pick a button'],['Drag','Look around'],['Esc','Take a rest']],key1:c=>key(c)}),{P,save,tone,sweep,chime,toast,coach,win,speak,TEST}=K;
P.seen=P.seen||{};P.look=P.look||{};

// ---------- The stops ----------
// y: the year. v: where he looks from [eye] and [look]. say: the story. see: what he can tap
// see: {id, n: name tag, at: [x, y, height], h, d: the card, e: eye, l: look, go: something special to do}
const HILL=PORTLAND.rise(...PORTLAND.E(2503,2421)); // Willard Square is up the hill
const FORT=[[2872,2090,29],[2740,2022,7]],POINT=[[2846,2412,24],[2722,2482,7]],COVE=[[2946,2372,46],[2700,2408,6]];
const STOPS=[
 {y:1600,t:'Long ago',v:[[2812,2372,24],[2648,2316,6]],say:'Wabanaki families have known this shore for thousands of years. Let’s visit a summer camp!',see:[
  {id:'camp',n:'🛖 Summer camp',at:[2630,2318,12],h:'A summer home',d:'Families came here by canoe in the spring and summer. They fished, dug clams, and lived in homes made of birch bark. A home like this is called a wigwam.',e:[2664,2334,8],l:[2636,2318,3]},
  {id:'clams',n:'🐚 Dig clams',at:[2658,2366,8],go:'clams',h:'Clams for supper',d:'People have eaten shellfish from this bay for at least 4,000 years! They left big piles of shells. Today, scientists study the piles to learn how people lived.',e:[2668.5,2361,6.2],l:[2656,2350.5,1.9]},
  {id:'heron',n:'🪶 Place of herons',at:[2675,2290,8],h:'The place of herons',d:'The people of this bay were called the Aucocisco. Many say the name means “place of herons.” Say it like this: uh-KOS-is-co. It may be how Casco Bay got its name!',e:[2688,2309,5],l:[2675,2296.5,1.9]},
  {id:'dawn',sun:6.35,st:[0,.17],n:'🌅 People of the Dawn',at:[2652,2160,9],h:'People of the Dawn',d:'Wabanaki means “People of the Dawn.” The sun comes up here first! Penobscot, Passamaquoddy, Maliseet, Mi’kmaq and Abenaki people are Wabanaki, and they are still here today.',e:[2649.5,2308.5,4.8],l:[2662,2306.5,4.2]}]},
 {y:1735,v:[[2872,2440,26],[2752,2478,6]],say:'Now English and Scottish families live here, too. The Simontons built a big wharf on the point.',see:[
  {id:'wharf',n:'⚓ Simonton’s Wharf',at:[2783,2500,16],h:'Wharf Point',d:'The Simonton family came in 1718. Their ships traded with islands far away. People called this Wharf Point, and the beach is still on Simonton Cove!',e:[2752,2438,19],l:[2781,2494,5]},
  {id:'hard',n:'💙 A sad time',at:[2656,2340,10],h:'A hard, sad time',d:'Ships from Europe brought new sicknesses, and most of the people here died. Then came wars over the land. Families had to leave this shore. But the Wabanaki never disappeared!',sun:17.7,e:[2651,2334,5.4],l:[2690,2325,2.2]}]},
 {y:1812,v:FORT,say:'A fort! It opened in 1808. Soldiers watched for enemy ships.',see:[{id:'star',n:'🏰 Fort Preble',at:[2716,2026,22],h:'The first fort',d:'It was made of brick, stone and grass, with 14 big cannons. It’s named for Edward Preble, a sea captain from Portland.',e:[2782,2074,34],l:[2712,2026,5]}]},
 {y:1863.6,v:FORT,say:'Look at those giant stones! In the Civil War, workers started building huge new walls.',see:[{id:'walls',n:'🧱 Giant walls',at:[2756,2038,13],h:'Walls for a giant',d:'Workers cut big blocks of granite and lifted them with wooden cranes. The war ended before the walls were done, so they never finished!',e:[2826,2070,22],l:[2748,2024,5]},{id:'chase',n:'⛵ The big chase',at:[2850,1960,12],h:'Stop that ship!',d:'In June 1863, Southern sailors snuck in at night and took a ship called the Caleb Cushing. Soldiers and neighbors jumped on steamboats and caught them!',e:[2960,2110,34],l:[2838,2010,3],go:'chase'}]},
 {y:1886.8,v:COVE,say:'So many schooners! Fishermen called this place Gurry Cove. Gurry means fish guts. Pee-yew!',see:[{id:'move',sun:17.6,n:'🏚️ Moving day',at:[2786,2505,13],h:'The shacks that moved',d:'Fishermen kept their gear in little shacks on the beach. In the 1880s, people bought the beach. So the fishermen moved their shacks out here to the point!',e:[2742,2456,17],l:[2783,2504,5]},{id:'cove',n:'⛵ Gurry Cove',at:[2770,2330,24],h:'A cove full of ships',d:'Ten to fifteen fishing schooners stayed in this cove. The crews cleaned their fish right here. That’s how it got its stinky name!',e:[2862,2392,24],l:[2750,2352,7]}]},
 {y:1897.6,v:[[2846,2404,30],[2684,2462,8]],say:'Wow, a palace on the beach! People rode the trolley here to dance and swim.',see:[{id:'casino',n:'🎪 The casino',at:[2648,2462,25],h:'The Willard Beach Casino',d:'It wasn’t for gambling! It had a dance floor, warm salty baths, and a garden on the roof. About 10,000 people came on the first day. It burned down after two years.',e:[2722,2424,24],l:[2650,2461,8]},{id:'light',n:'🗼 New lighthouse',at:[2815,1842,24],pin:'r',h:'All alone in the sea',d:'Spring Point Light was brand new in 1897. There was no path to it! The keeper had to row a boat to get home.',e:[2886,1900,16],l:[2815,1846,8]}]},
 {y:1910,v:POINT,say:'About ten shacks stood on Fisherman’s Point in the early 1900s. Let’s meet a fisherman!',see:[{id:'man',sun:16.6,n:'🧔 The fisherman',at:[2780,2520,8],h:'A fisherman’s day',d:'He keeps his traps, rope and buoys in his shack. He fixes them on days with bad weather. Then he rows out to fish, even when it’s cold!',e:[2771.5,2527.5,5.6],l:[2781.5,2516,4.6]},{id:'haul',sun:17.6,n:'🦞 Pull a trap',at:[2752,2462,9],go:'haul',h:'Heave ho!',d:'A lobster trap is heavy, and it’s full of water. Pull the rope, one hand after the other!',e:[2745,2448.5,6.2],l:[2752.4,2461.5,2.6]},{id:'guns',n:'🙈 Hiding guns',at:[2726,2030,20],pin:'r',go:'guns',h:'Hide-and-seek guns',d:'The army built a new part of the fort in 1906. Its two big guns could pop up over the wall, then sink back down to hide!',e:[2757,2061,20],l:[2722,2033,9]}]},
 {y:1926,v:[[2514,2478,HILL+27],[2504,2418,HILL+1]],say:'Up the hill from the beach is Willard Square. Stores, horses, cars and a trolley all share the street!',see:[
  {id:'square',n:'🏪 Willard Square',at:[2491,2422,HILL+13],h:'It was called Dog Square!',d:'Long ago, this was Point Village, and the square was Dog Square. Later it was named for the Willards, a family of fishermen and sea captains. Today, there’s a bakery here!',e:[2509,2449,HILL+11],l:[2502.5,2419,HILL+3]},
  {id:'trough',n:'🐴 Thirsty horses',at:[2511,2422,HILL+6],go:'bell',h:'A drink for the horses',d:'A big tub of water stood in the middle of the square. Horses stopped here for a drink while the trolley rolled by. Ding, ding!',e:[2499.5,2430.5,HILL+4.6],l:[2509,2421.6,HILL+1.6]}]},
 {y:1943,v:[[2916,2112,31],[2768,2032,6]],say:'It’s World War Two. The fort is busy again! Soldiers and sailors keep the harbor safe.',see:[{id:'net',n:'⚓ The net boat',at:[2822,2082,16],h:'A net for submarines',d:'The navy kept giant steel nets here. Boats stretched them under the water, so enemy submarines couldn’t sneak in. Round floats held them up.',e:[2890,2136,20],l:[2822,2080,5]}]},
 {y:1953.6,v:[[2930,2040,35],[2770,1946,6]],say:'The army left in 1950. Now you can walk all the way to the lighthouse!',see:[{id:'path',n:'🪨 The stone path',at:[2790,1892,8],h:'A path of giant stones',d:'Workers made this path in 1951. It’s 900 feet long, with 50,000 tons of granite. It keeps big waves out, and people love to walk on it.',e:[2862,1950,18],l:[2784,1914,3]},{id:'school',n:'🎒 From fort to school',at:[2660,2080,16],h:'The fort goes to school',d:'In 1952, a school moved into the old army buildings. It’s still a college today. Students learn right next to the old walls!',e:[2766,2110,42],l:[2664,2076,4]}]},
 {y:2023.7,v:POINT,say:'Only three little shacks are left. Storms took the others. Artists love to paint them!',see:[{id:'three',sun:17.6,n:'🎨 The last shacks',at:[2795,2500,13],h:'The last three',d:'A giant storm in 1978 took two shacks and left three. Neighbors fixed them and painted them, again and again, because they loved them.',e:[2768,2474,9],l:[2792,2500.5,4.6]}]},
 {y:NOW+.5,t:'Today',v:[[2862,2088,25],[2744,2022,6]],say:'The sea is pulling the old walls apart. Can you help? Let’s fix them and remember!',see:[{id:'fix',n:'🧱 Fix the wall',at:[2758,2040,13],go:'wall',h:'The falling fort',d:'Big storms knock the stones down. Some weigh 6,000 pounds. That’s as heavy as a big hippo! Can you put them back?',e:[2812,2058,17],l:[2751,2027,4.4]},{id:'gone',sun:17.6,n:'🌊 The empty rocks',at:[2795,2500,12],pin:'l',go:'recall',h:'The shacks are gone',d:'On January 13, 2024, a huge storm washed the last three shacks away. People were very sad. But we can remember them!',e:[2768,2474,9],l:[2792,2500.5,4.6]}]}];
const N=STOPS.length-1,LOOKS=STOPS.flatMap((s,i)=>s.see.map(q=>Object.assign(q,{i})));G.STOPS=STOPS;G.LOOKS=LOOKS;
const BETWEEN=G.BETWEEN=['Ships came from Europe. English families began to take over the land.','More farms, more houses, more ships!','Ships sailed in and out. Fishermen pulled their boats up on the sand.','Nobody finished the big walls. The army put its guns on hills of grass.','A trolley is coming! Get ready for the beach!','The casino is gone. But the fishermen are still here.','Look, cars! But horses still pull lots of wagons.','The trolley stopped rolling. Then came a big war.','The war is over. The soldiers are packing up.','Families come to play in the sand. Storms and waves take the old shacks, one by one.','Crash! Big winter storms hit the shore.'];
const clamp=K.clamp,mix=(a,b,t)=>a+(b-a)*t,far=(e,l,k)=>[l[0]+(e[0]-l[0])*k,l[1]+(e[1]-l[1])*k,e[2]*k];
SH.views=STOPS.map(s=>{const[e,l]=s.v;return{e,l,et:far(e,l,1.42),lt:l}});
const toYear=q=>{const i=Math.min(N-1,Math.floor(q)),t=q-i;return STOPS[i].y+(STOPS[i+1].y-STOPS[i].y)*t},label=(q,y)=>q>=N-.02?'Today':y<1700?'Long ago':String(Math.floor(y)),near=()=>Math.round(G.q),when=i=>i===0?'Long ago':i===N?'Today':`The year ${Math.floor(STOPS[i].y)}`;

// ---------- Buttons, cards and name tags ----------
let btns=[],tags=[];const show=(id,on)=>{$(id).hidden=!on};
function row(l){btns=l.filter(Boolean);$('row').innerHTML=btns.map((q,i)=>`<button class="btn ${q.sm?'sm':'go'} ${q.c||''}" data-i="${i}">${q.t}</button>`).join('');for(const e of $('row').children){e.onclick=()=>press(+e.dataset.i);e.onkeydown=v=>{if(v.code==='Space')v.preventDefault()}}}
function press(i){const q=btns[i];if(!q||G.paused)return false;K.audio();q.on();return true}G.press=press;G.btns=()=>btns;
function spots(l){tags=l;$('spots').innerHTML=l.map((q,i)=>`<button class="btn tag ${q.c||''}" data-i="${i}">${q.t}</button>`).join('');[...$('spots').children].forEach((e,i)=>{e.style.visibility='hidden';e.onclick=()=>{if(!G.paused){K.audio();tags[i].on()}}})}G.tags=()=>tags;
const place=()=>{const low=innerHeight-$('time').offsetHeight-($('row').offsetHeight||0)-46,top=innerWidth<=640?172:innerHeight<=460?100:128,P1=[];tags.forEach((q,i)=>{const e=$('spots').children[i];if(!e)return;const v=X.see(...q.at),w=e.offsetWidth/2+8,out=v.on===false||v.x<0||v.x>innerWidth;let x=clamp(v.x,w,innerWidth-w),y=clamp(v.y,top,Math.max(180,low));if(q.pin&&out){x=q.pin==='l'?w+2:innerWidth-w-2;y=clamp(innerHeight*(innerWidth<=640?.36:.42),top,Math.max(180,low));v.on=true}
 for(const[a,b,c]of P1)if(Math.abs(x-a)<w+c&&Math.abs(y-b)<48)y=b+48<low+4?b+48:b-48;P1.push([x,y,w]);e.style.visibility=v.on===false?'hidden':'';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`})};
const click=()=>tone(700,.07,.14,'triangle'),no=()=>{tone(230,.2,.16,'triangle',0,170)};
function clean(){X.close=false;X.fort.want=0;X.s.t=10.6*3600;$('play').classList.remove('close');show('card',false);$('toast').classList.remove('on');spots([]);row([]);K.untell();G.play=false;playB()}
const back=f=>{G.back=f;$('backB').hidden=!f};$('backB').onclick=()=>{if(!G.paused&&G.back){K.audio();tone(520,.12,.14,'triangle',0,390);G.back()}};
function key(c){if(c==='ArrowLeft'||c==='ArrowRight'){if($('time').hidden)return true;touchTime(G.want+(c==='ArrowRight'?.25:-.25));return true}if(c==='Home'||c==='End'){if(!$('time').hidden)touchTime(c==='End'?N:0);return true}if(c==='Space'){if(!$('time').hidden&&G.at==='bay')$('goB').click();else press(0);return true}if(/^Digit[1-9]$/.test(c))return press(+c[5]-1);if(c==='Enter'&&(document.activeElement===document.body||document.activeElement===$('tR')))return press(0);return false}

// ---------- The slider ----------
$('tR').max=N;$('tL').className='many';$('tL').innerHTML=STOPS.map((s,i)=>`<button data-i="${i}" style="left:${i/N*100}%" aria-label="Go to ${s.t||Math.floor(s.y)}"><span class="L">${i?s.t||Math.floor(s.y):'🌲'}</span><span class="S">${i?s.t?'Now':Math.floor(s.y):'🌲'}</span></button>`).join('');
for(const e of $('tL').children)e.onclick=()=>{K.audio();touchTime(+e.dataset.i)};
$('tR').oninput=()=>{K.audio();touchTime(+$('tR').value,true)};$('tR').onchange=()=>{const i=Math.round(G.want);if(Math.abs(G.want-i)<.13)touchTime(i)};
function touchTime(q,own){G.want=clamp(q,0,N);G.play=false;G.peek=null;playB();if(!own)$('tR').value=G.want}G.time=(q)=>{touchTime(q);G.q=G.want;$('tR').value=G.q};
const playB=()=>{$('goB').textContent=G.play?'⏸':'▶';$('goB').setAttribute('aria-label',G.play?'Stop time':'Let time run')};
$('goB').onclick=()=>{if(G.paused)return;K.audio();if(!G.play&&G.want>=N-.02){G.want=G.q=0;$('tR').value=0}G.play=!G.play;G.rest=0;playB();click()};
const eye=$('nowB');const peek=on=>{if(G.paused||G.at!=='bay'&&G.at!=='find')return;if(on){if(G.peek==null){G.peek=G.q;sweep(300,1400,700,.5,.2,.8)}}else if(G.peek!=null){sweep(900,500,260,.4,.16,.8);G.q=G.peek;G.peek=null}};eye.onpointerdown=e=>{K.audio();try{eye.setPointerCapture(e.pointerId)}catch(x){}peek(true)};eye.onpointerup=eye.onpointercancel=()=>peek(false);eye.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();if(!e.repeat)peek(true)}};eye.onkeyup=e=>{if(e.code==='Enter'||e.code==='Space')peek(false)};eye.oncontextmenu=e=>e.preventDefault();

// ---------- On the water ----------
let lastI=-1;const seenAll=()=>LOOKS.filter(l=>P.look[l.id]).length;
function bay(cut){clean();G.at='bay';lastI=-1;back(null);show('time',true);X.go(X.bay(G.peek!=null?G.peek:G.q),cut);K.ticks();buttons();if(seenAll()>=NEED)win('look')}G.bay=bay;
const buttons=()=>row([{t:'🕵️ Time detective',c:G.done.find?'ok':'b',on:()=>detective()},{t:'🌉 Portland side',on:()=>{location.href='harbor.html'+TAIL}}]);
function arrive(i){lastI=i;const s=STOPS[i];if(G.at!=='bay')return;coach(s.say);if(!P.seen[i]){P.seen[i]=1;save();chime()}spots(s.see.map(l=>({t:l.n,c:P.look[l.id]?'ok':l.go?'y':'',at:l.at,pin:l.pin,on:()=>look(l)})));if(STOPS.every((_,k)=>P.seen[k]))win('ride');check()}
function card(h,d){$('card').innerHTML=`<h3>${h}</h3><p>${d}</p>`;show('card',true);if(P.read)speak(h+'. '+d)}
const say=(h,d)=>({t:'🔈 Read it',sm:true,on:()=>speak(h+'. '+d)}),ok=()=>({t:'OK ▶',c:'g',on:()=>bay()});
function look(l){if(typeof l==='string')l=LOOKS.find(q=>q.id===l);clean();for(const c of X.clams)c.on=0;G.want=G.q=l.i;$('tR').value=l.i;X.year=STOPS[l.i].y;$('play').classList.add('close');X.close=true;G.at='look';G.l=l;show('time',false);back(()=>bay());coach(when(l.i));if(l.sun)X.s.t=l.sun*3600;X.go({eye:l.e,look:l.l,fov:44,shift:[-.10,0],eyeTall:l.et||far(l.e,l.l,1.35),lookTall:l.l,fovTall:56,shiftTall:l.st||[0,-.05]});card(l.h,l.d);click();P.look[l.id]=1;save();
 if(l.go)GO[l.go](l);else row([ok(),say(l.h,l.d)])}G.look=look;
const GO={
 // 1863: the chase sails by
 chase(l){row([{t:'🚢 Chase!',c:'b',on:()=>{if(X.chase.t!=null)return;X.chase.t=0;tone(116,1.2,.28,'sawtooth',0,114);tone(174,1.2,.15,'sawtooth',0,172);tone(130,.9,.25,'sawtooth',1.5,128)}},ok(),say(l.h,l.d)])},
 guns(l){row([{t:X.fort.want?'🙈 Hide!':'👀 Pop up!',c:'b',on:()=>{X.fort.want=X.fort.want?0:1;sweep(120,300,160,1.6,.22,1);tone(X.fort.want?190:260,.8,.1,'triangle',0,X.fort.want?300:150);GO.guns(l)}},ok(),say(l.h,l.d)])},
 // clams, two at a time, for the basket
 clams(l){const n=X.clams.filter(c=>c.on).length;if(n)coach(n<8?`${n} clams! Dig some more.`:'8 clams! That’s a good supper for the family.');row([n<8?{t:'🐚 Dig!',c:'b',on:()=>{sweep(500,900,300,.3,.18,1.4);for(let i=0;i<2;i++){X.clams[n+i].on=1;tone(620+(n+i)*50,.09,.14,'triangle',.12+i*.12)}G.say='';GO.clams(l)}}:null,ok(),say(l.h,l.d)])},
 bell(l){row([{t:'🚋 Ding ding!',c:'b',on:()=>{tone(1480,.5,.18,'sine');tone(1480,.7,.18,'sine',.32);X.callCar()}},ok(),say(l.h,l.d)])},
 recall(l){row([X.recall?null:{t:'✨ Remember',c:'b',on:()=>{X.recall=true;chime();tone(1320,.6,.12,'sine',.25);G.say='';coach('There they are! As long as we remember them, they’re still here.');card('People want them back','The storm was so sad that people sent money to build new ones. Artists helped, too! Luckily, builders had already made careful drawings of every shack.');GO.recall(l)}},ok(),say($('card').querySelector('h3').textContent,$('card').querySelector('p').textContent)])},
 wall(l){const left=X.stones.filter(s=>X.year>=s.fall&&!s.back).length;if(!left&&!G.done.wall)SH.unfix();G.lay=0;stack(l)},
 haul(l){const h=X.haul;h.want=0;h.k=0;h.pulls=0;h.catch=0;G.trap=0;G.lob=0;X.name(P.boat||'');pull(l)}};
// each press puts four stones back
function stack(l){const n=X.stones.filter(s=>X.year>=s.fall&&!s.back).length;if(n)coach(`${n} stones to go!`);else{coach('The wall is whole again. Hooray!')}
 row([n?{t:'🧱 Lift!',c:'b',on:()=>{const q=SH.fix(4);sweep(240,150,90,1,.22,1);for(let i=0;i<4;i++)tone(150-i*8,.16,.3,'square',.85+i*.09,80);G.say='';if(!q){X.act('Jump');chime();G.done.wall?card('Strong again!','This is how the walls looked before the storms. The real ones are still there, and you can go see them!'):(show('card',false),win('wall'))}stack(l)}}:{t:'🌊 Storm!',on:()=>{SH.unfix();sweep(300,700,200,2.4,.4,.6);card(l.h,l.d);stack(l)}},ok(),say(l.h,l.d)])}
// one trap: four big pulls, then see what's inside. There are three traps
const CATCH=[2,0,3];
function pull(l){const h=X.haul,upNow=h.pulls>=4;coach(upNow?h.catch?`${h.catch} lobsters! Nice pulling!`:'Empty! The lobsters got away. That happens a lot.':h.pulls?['','Heave!','Ho!','Almost!'][h.pulls]:`Trap ${G.trap+1} of 3. Ready? Pull!`);
 row([upNow?{t:G.trap<2?'🌊 Next trap':'🏠 Row home',c:'g',on:()=>{if(G.trap<2){G.trap++;h.want=0;h.k=0;h.pulls=0;h.catch=0;sweep(700,300,150,.6,.3,.8);pull(l)}else{card('Good day’s work!',`You caught ${G.lob} lobsters! Tomorrow, he will row out and do it all again.`);if(!G.done.haul){show('card',false);win('haul')}row([{t:'🦞 Fish again',on:()=>GO.haul(l)},ok()])}}}:{t:'💪 Pull!',c:'b',on:()=>{h.pulls++;h.want=[0,.22,.45,.72,1][h.pulls];sweep(260,420,200,.35,.2,1.2);tone(150+h.pulls*30,.14,.2,'triangle');if(h.pulls===4){h.catch=CATCH[G.trap];G.lob+=h.catch;X.act('Jump');h.catch?chime():no()}pull(l)}},{t:P.boat?'✏️ New name':'✏️ Name his boat',sm:true,on:()=>naming(l)},ok()])}
// he can paint a name on the boat. It stays on this device
function naming(l){K.sheet(`<h2>Name the boat</h2><p>Do you know a real fisherman? You can use his name! It’s only saved on this device.</p><input id="bN" class="name" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="The boat’s name"><div class="more"><button class="btn y" id="bY">🎨 Paint it on!</button><button class="btn" id="bX">Never mind</button></div>`);const e=$('bN');e.value=P.boat||'';e.onkeydown=v=>{v.stopPropagation();if(v.code==='Enter')$('bY').click()};e.focus({preventScroll:true});$('bX').onclick=()=>K.shut();$('bY').onclick=()=>{P.boat=e.value.replace(/[<>&]/g,'').trim().slice(0,16);save();X.name(P.boat);K.shut();if(P.boat)chime();pull(l)}}

// ---------- Time detective: slide until you find it ----------
const ASK=G.ASK=[
 {q:'Find the time before English families came!',a:0,b:1630,yes:'Yes! This is Wabanaki homeland, then and now.',hint:'Slide way back!'},
 {q:'Find horses drinking in Willard Square!',a:1911,b:1930.9,yes:'There they are! Slurp, slurp!',hint:'In the 1920s.'},
 {q:'Find the lighthouse when it stood all alone in the water!',a:1897.6,b:1950.9,yes:'There it is! No path yet.',hint:'After 1897, but before the stone path.'},
 {q:'Find the first fort, before the giant stone walls!',a:1808.6,b:1862.9,yes:'Yes! It was made of brick and grass.',hint:'A little after 1808.'},
 {q:'Find the time when the shacks were still on the beach!',a:1868,b:1883,yes:'You got it! Later, they moved to the point.',hint:'Before 1886. Look on the sand.'},
 {q:'Find a time with just three shacks on the point!',a:1978.3,b:2023.9,yes:'Yes! The storm of 1978 left only three.',hint:'After 1978, but before today.'}];
function detective(){clean();G.at='find';G.n=0;back(()=>bay());ask()}G.detective=detective;
function ask(){const q=ASK[G.n];show('time',true);X.go(X.bay(G.q));coach(`${G.n+1} of ${ASK.length}: ${q.q}`);G.miss=0;row([{t:'🔎 Found it!',c:'g',on:check1}]);if(P.read)speak(q.q)}
function check1(){if(G.end>0)return;const q=ASK[G.n],y=toYear(G.want);if(y>=q.a&&y<=q.b){G.q=G.want;chime();toast(q.yes,2.4);X.act('Jump');row([]);G.end=TEST?.01:2.4;G.fin=()=>{G.n++;if(G.n<ASK.length)ask();else{win('find');bay();check()}}}else{no();G.miss++;toast(G.miss>1?q.hint:y<q.a?'Not yet! Go later. ▶':'Too far! Go back. ◀',2)}}G.found=check1;

// ---------- The end, and the clock ----------
function check(){if(!G.over&&GOALS.every(g=>G.done[g.id])){G.over=true;G.end=TEST?.01:3;G.fin=()=>K.ending('🏰','You saved the fort!','The real walls and shacks may wash away. But now you know their story, and you can tell it!','Some things here are good guesses. Do you know someone who remembers Willard Beach long ago? Ask them for a story!')}}
G.start=()=>{G.mode='play';$('play').hidden=false;G.done={...P.done};G.over=GOALS.every(g=>P.done[g.id]);G.q=0;G.want=0;G.peek=null;G.end=0;$('tR').value=0;X.recall=false;SH.unfix();X.year=STOPS[0].y;X.snap();playB();bay(true)};
let clickAt=0;
function frame(dt){K.tidy(dt);if(!G.paused){
  if(G.end>0&&(G.end-=dt)<=0){G.end=0;const f=G.fin;G.fin=null;if(f)f()}
  if(G.at==='bay'||G.at==='find'){
   if(G.play){if(G.rest>0)G.rest-=dt;else{const was=G.want;G.want=Math.min(N,G.want+dt*.24);const i=Math.floor(G.want+1e-6);if(i>Math.floor(was+1e-6)){G.want=i;G.rest=P.read?7:3.6}$('tR').value=G.want;if(G.want>=N){G.play=false;playB()}}}
   const goal=G.peek!=null?N:G.want,k=1-Math.exp(-dt*(G.peek!=null?9:7));G.q+=(goal-G.q)*k;if(Math.abs(goal-G.q)<.004)G.q=goal;
   const i=near(),on=Math.abs(G.q-i)<.09&&G.peek==null&&Math.abs(G.want-G.q)<.05;if(on&&i!==lastI)arrive(i);if(!on&&lastI>=0&&Math.abs(G.q-lastI)>.16){lastI=-1;if(G.at==='bay')spots([])}if(!on&&G.at==='bay'&&G.peek==null&&lastI<0&&Math.abs(G.q-i)>.16){const b=Math.min(N-1,Math.floor(G.q));if($('cT').textContent!==BETWEEN[b])coach(BETWEEN[b])}
   // holding the eye shows the same spot today, so the picture stays where it is
   const c=Math.floor(G.q*8);if(c!==clickAt){clickAt=c;tone(420+G.q*40,.03,.05,'square')}X.go(X.bay(G.peek!=null?G.peek:G.q));
   for(const[j,e]of[...$('tL').children].entries())e.className=(j===i&&on?'on ':'')+(P.seen[j]?'ok':'');if(G.q<N-.3&&G.peek==null){X.recall=false}}
  X.year=G.q>=N-.001?STOPS[N].y:toYear(G.q);const w=label(G.q,X.year);if($('yr').textContent!==w){$('yr').textContent=w;$('yr').classList.toggle('w',w.length>6)}}
 K.hum('sea',{type:'lowpass',f:420},.05);X.draw(G.paused?.0001:dt);const th=$('time').hidden?0:$('time').offsetHeight+10;if(th!==G.th){G.th=th;$('row').style.setProperty('--th',th+'px')}place()}
G.frame=frame;G.toYear=toYear;
addEventListener('resize',()=>X.again());
K.begin({init:()=>X.init(),load:()=>X.load()},'shore-tests.js');
})();
