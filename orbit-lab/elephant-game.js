// Be the Forest Elephant: the game. A secret part of Ocean Lab. He eats, splashes and plants his way through Loango, then saves a calf and takes the whole family to the beach.
(()=>{
'use strict';
const S=ELEPHANTSIM,W=SEAWORLD,A=W.loango,G=window.__elephant={mode:'load',done:{}},{clamp,D,ss,mix,dist}=S,touch=()=>matchMedia('(pointer:coarse)').matches;
ANIMALPLAY.page({view:'3D view of your forest elephant',knob:'🐘',map:'Map of Loango. The orange dots are fruit trees.',hold:'Hold to use your trunk'});
const GOALS=[
 {id:'stomp',icon:'🐾',yes:'Stomp, stomp!',fact:['Pillow feet','You weigh as much as two cars! But your feet have soft pads like pillows, so your steps are very quiet.'],say:()=>touch()?'You’re a forest elephant! Push the stick to walk down the elephant road.':'You’re a forest elephant! Walk down the elephant road with the arrow keys.'},
 {id:'fruit',icon:'🍊',yes:'Yum, yum!',fact:['Fruit lovers','Forest elephants love fruit. They make paths in the forest that go right to the best trees.'],say:p=>p.mode==='push'?'Shake it!':S.nearFruit(p,G.w)?'Fruit on the ground! Tap GRAB.':S.nearTree(p,G.w)?'This tree is full of fruit. Tap SHAKE!':'Find a fruit tree. Follow the arrow!'},
 {id:'splash',icon:'💦',yes:'Soaked him!',fact:['A nose that does it all','Your trunk has about 40,000 muscles and no bones. It can suck up more than a gallon of water!'],say:p=>{const c=G.w.cousin;return p.doing==='slurp'?'Slurp! Fill up your trunk…':p.doing==='spray'?'Get him!':p.full||p.tank>.4?dist(p,c)<12?'Hold SPRAY and splash your cousin!':'Your trunk is full! Get closer to your cousin.':S.wet(p)?'Hold SLURP to fill your trunk.':'Your cousin wants a water fight! Go to the lake.'}},
 {id:'mud',icon:'🟤',yes:'So muddy!',fact:['Elephant sunscreen','Mud keeps the sun and the bugs off your skin. It keeps you cool, too.'],say:p=>p.mode==='mud'?'Splat!':S.byMud(p)?'Tap THROW MUD until you’re covered!':'Buzz! Bugs are biting you. Find the mud!'},
 {id:'plant',icon:'🌱',yes:'You planted a tree!',fact:['Poop that plants trees','The fruit seeds in your poop grow into new trees. That’s why people call you the gardener of the forest!'],say:p=>p.mode==='plop'?'Uh-oh…':p.mode==='watch'?G.w.grow>.95?'You grew a whole tree!':G.w.grow>0?'The seeds are growing! Months go by…':'Look at that!':S.room(p,G.w)?'All that fruit has to go somewhere. Tap PLOP!':'You need to go! Find a good open spot.'},
 {id:'rumble',icon:'📣',yes:'They heard you!',fact:['Listening feet','Elephants make rumbles so low that people can’t hear them. They can feel them with their feet, from miles away!'],say:p=>p.doing==='rumble'?'Rrrrrumble…':G.w.answer>0?'Shh… can you feel an answer?':'Where is your family? Hold RUMBLE to call them.'},
 {id:'rescue',icon:'🐘',yes:'He’s free!',fact:['Elephants help','When a calf gets stuck, the others work together to get it out. Elephants take care of each other.'],say:p=>p.mode==='tug'?'Pull when he kicks! Watch for green.':p.mode==='free'?'POP!':dist(p,S.STUCK)<6?'A little one is stuck in the mud! Tap HELP.':'Your family needs help! Follow the arrow.'},
 {id:'beach',icon:'🏖️',yes:'Beach day!',fact:['Beach elephants','In Loango, forest elephants really do walk on the beach. It’s one of the only places on Earth where they do.'],say:p=>p.mode!=='walk'?'He did it!':p.x>-30?'Take everyone to the beach! He’s holding on to your tail.':'Go splash in the waves!'}];
const K=ANIMALKIT(G,{key:'elephant',place:'gabon',goals:GOALS,cam:A.cam,keys:[['⬅ ➡ ⬆ ⬇','Walk'],['Hold Space','Slurp, spray or rumble'],['Space','The big yellow button'],['Drag','Look around']],key1:c=>U.press1(c)}),{toast,tone,sweep,chime,tada,win:won}=K,U={press1:()=>false};G.GOALS=GOALS;
G.start=()=>{G.p=S.make({rnd:K.rnd});G.w=S.world();ANIMALPLAY.fresh(G,K,A,{lat:-2.4,lon:9.6,t:10.4*3600});G.flyIn=0;play.hud(true)};
const scale=[0,2,4,7,9,12,14,16,19],note=(i,v=.18,w=0)=>tone(262*Math.pow(2,scale[clamp(i,0,8)]/12),.4,v,'triangle',w);
const toot=(k=1,v=.12,w=0)=>{tone(300*k,.16,v,'sawtooth',w,620*k);tone(620*k,.42,v,'sawtooth',w+.13,470*k);tone(930*k,.38,v*.45,'square',w+.14,700*k);sweep(900*k,2100*k,1100*k,.5,v*.9,1.4,w+.05)};
const purr=(v=.3,w=0,k=1)=>{for(let i=0;i<9;i++){tone(82*k,.13,v,'sawtooth',w+i*.095,70*k);tone(46*k,.16,v,'triangle',w+i*.095,40*k)}};
const foot=k=>{tone(66,.14,.20*k,'triangle',0,38);sweep(260,190,110,.13,.13*k,.7)};
const fart=()=>{for(let i=0;i<7;i++)tone(118-i*6+Math.random()*16,.075,.16,'sawtooth',i*.062,84-i*4);sweep(240,180,120,.45,.22,1.2)};
function happen(v){const p=G.p,w=G.w,g=(x,y)=>S.ground(x,y);
 if(v.k==='bump'){A.burst(v.x,v.y,g(v.x,v.y)+5.5,10,{cs:['#6da544','#8dbb50','#4c9150'],s:.09,g:1.6,air:1.2,L:2.6,v:1.4,up:.4,wide:1.6});foot(1.4);sweep(1800,1200,700,.35,.14,.7)}
 if(v.k==='shake'){foot(1.8);sweep(2200,1500,800,.6,.25,.6);A.burst(v.x,v.y,g(v.x,v.y)+3.7,16,{cs:['#86b83e','#a9cf56','#5f9a35'],s:.08,g:1.5,air:1.2,L:2.4,v:1.2,up:.3,wide:1.3})}
 if(v.k==='thud'){tone(150,.09,.22,'triangle',0,80);A.burst(v.x,v.y,g(v.x,v.y)+.05,5,{c:'#8a6a48',s:.035,v:.7,up:.8,wide:.1,L:.5})}
 if(v.k==='grab')sweep(400,900,600,.14,.12,1.2);
 if(v.k==='eat'){note(Math.min(v.n-1,6));for(let i=0;i<3;i++)sweep(900,500,300,.07,.16,.9,.12+i*.15);if(v.n>=5&&K.goal()&&K.goal().id==='fruit')won('fruit');else if(!G.done.fruit)toast(`${v.n} of 5!`,.9);else toast('Yum!',.9)}
 if(v.k==='start'){K.untell();if(v.what==='slurp')sweep(300,900,1500,1.4,.26,2.2);if(v.what==='rumble')purr(.24)}
 if(v.k==='full'){tone(520,.12,.18,'triangle');tone(780,.2,.16,'triangle',.09);toast('Full!',.9)}
 if(v.k==='hit'){note(v.n+2,.2);note(v.n+4,.2,.1);toot(1.7,.09,.25);const c=w.cousin;A.burst(c.x,c.y,g(c.x,c.y)+1.3,34,{cs:['#ffffff','#cfeeff'],s:.06,v:2.6,up:2.6,wide:.6,dies:1});if(v.n>=3)won('splash');else toast(v.n===1?'Splash! Got him!':'Got him again!',1.2)}
 if(v.k==='back'){toast('He got you back!',1.4);sweep(500,1800,900,.8,.32,.7);toot(1.6,.07,.5)}
 if(v.k==='mud'){tone(110,.16,.3,'triangle',0,60);sweep(500,300,160,.3,.35,.8);const q=S.ahead(p,-.4);A.burst(q.x,q.y,g(p.x,p.y)+2.3,34,{cs:['#5e4028','#74512f','#4a321f'],s:.075,v:1.9,up:1.5,wide:.7});note(v.n-1,.15);if(v.n>=5){won('mud');toot(1,.1,.3)}else toast(['Splat!','Splosh!','Squish!','Splat!'][v.n-1],.8)}
 if(v.k==='plop'){fart();const q=w.dung;for(let i=0;i<3;i++)tone(130-i*12,.10,.3,'triangle',.28+i*.16,64);A.burst(q.x,q.y,g(q.x,q.y)+.15,14,{c:'#8a6a3c',s:.05,v:1,up:1.2,wide:.2});toast('PLOP!',1.6)}
 if(v.k==='sprout'){const i=Math.round(v.k===undefined?0:(w.grow||0)*4);note(i*2);note(i*2+1,.14,.12);A.burst(w.dung.x,w.dung.y,g(w.dung.x,w.dung.y)+.2+w.grow*3,9,{cs:['#c9f07a','#fff3a8'],s:.05,v:1,up:1.4,g:1,air:1,wide:.3+w.grow})}
 if(v.k==='tree'){won('plant')}
 if(v.k==='rumble'){purr(.3)}
 if(v.k==='answer'){purr(.2,0,.86);purr(.16,1,.8);w.answered=5;if(v.first){won('rumble');toast('Rrrrumble! An answer!',1.8)}}
 if(v.k==='tug'){toot(2.1,.07)}
 if(v.k==='heave'){if(v.good){note(Math.min(8,Math.floor(p.pull*8)),.22);purr(.12);toast('Heave!',.6);const c=w.calf;A.burst(c.x,c.y,g(c.x,c.y)+.1,12,{c:'#6b4a2c',s:.06,v:1.4,up:2.2,wide:.5})}else{tone(200,.09,.12,'square',0,160);if(p.pull<.5)toast('Wait for his kick!',.8)}}
 if(v.k==='free'){const c=w.calf;tone(240,.12,.4,'sine',0,900);sweep(300,1500,500,.4,.4,.7);A.burst(c.x,c.y,g(c.x,c.y)+.1,50,{cs:['#6b4a2c','#8a6440','#4a321f'],s:.08,v:2.8,up:4,wide:.6});toast('POP!',1.4);toot(2,.09,.5);toot(1,.1,1);purr(.2,1.4);G.freeT=2.4}
 if(v.k==='surf'){won('beach');toot(1,.12,.1);toot(1.9,.08,.6);toot(1.3,.09,1);w.endT=1;G.end=9}
 if(v.k==='edge')toast(v.deep?'Too deep for you!':'The forest is too thick here.',1.5)}
let stepD=0,birdT=3;
function tick(dt){const p=G.p,w=G.w;K.aim(dt,8);const g=K.goal(),id=g?g.id:'';w.lonely=id==='rumble'||id==='rescue'||!g&&p.tank<=0;w.flies=mix(w.flies,id==='mud'?1:0,Math.min(1,dt*.8));const x0=p.gone;S.step(p,{x:K.inp.x,y:K.inp.y,cam:A.cam.a||0},dt,w);for(const v of p.events.splice(0))happen(v);
 if(!G.done.stomp&&p.gone>12)won('stomp');stepD+=p.gone-x0;if(stepD>1.25){stepD=0;foot(ss(.5,4,p.v)*.6+.4);if(S.ground(p.x,p.y)<-.05){sweep(500,900,500,.22,.16,.8);A.burst(p.x,p.y,0,8,{cs:['#ffffff','#cfeeff'],s:.05,v:1.6,up:1.8,wide:1.1,dies:1})}}
 if(G.freeT>0&&(G.freeT-=dt)<=0)won('rescue');
 if((birdT-=dt)<0){birdT=2.5+Math.random()*5;if(S.woods(p.x,p.y)>.2){const f=1500+Math.random()*1700,k=2+Math.random()*3|0;for(let i=0;i<k;i++)tone(f,.10,.025,'sine',i*.16,f*(1.2-.4*Math.random()))}}
 if(G.end>0&&(G.end-=dt)<=0)K.ending('🐘','What a day!','You shook down fruit, won a water fight, planted a tree, and pulled a little one out of the mud. Now your whole family is at the beach!','The tree you planted could live for hundreds of years.')}
const acts={shake:['🌳 Shake!',()=>S.shake(G.p,G.w)],grab:['🍊 Grab!',()=>S.grab(G.p,G.w)],mud:['🟤 Throw mud!',()=>S.bath(G.p,G.w)],plop:['💩 Plop!',()=>S.plop(G.p,G.w)],help:['🐘 Help!',()=>S.tug(G.p,G.w)],pull:['💪 PULL!',()=>S.pull(G.p,G.w),true,()=>S.good(G.p)]};
function action(){const p=G.p,w=G.w,g=K.goal(),id=g?g.id:'';if(p.mode==='tug')return'pull';if(p.mode==='grab'&&p.s>1.05&&S.nearFruit(p,w))return'grab';if(p.mode!=='walk'||p.doing)return'';if(w.known&&!w.free&&dist(p,S.STUCK)<6)return'help';if(w.mud<.99&&G.done.splash&&S.byMud(p))return'mud';if(id==='plant'&&!w.dung)return S.room(p,w)?'plop':'';if(S.nearFruit(p,w))return'grab';if(S.nearTree(p,w)&&G.done.stomp)return'shake';return''}
const play=ANIMALPLAY.run(G,K,{A,S,acts,action,first:()=>true,tick,
 hold:{show:()=>!!(S.holdKind(G.p,G.w)||G.p.doing)||S.wet(G.p)&&G.p.x>-40&&G.p.mode==='walk',down:on=>S.press(G.p,on),look:()=>{const p=G.p,k=p.doing||S.holdKind(p,G.w);return k==='rumble'?{icon:'📣',text:'RUMBLE',p:p.call/1,ready:K.goal()&&K.goal().id==='rumble'}:k==='spray'?{icon:'💦',text:'SPRAY',p:p.tank,ready:p.full&&dist(p,G.w.cousin)<12&&!G.done.splash}:{icon:'💧',text:'SLURP',p:p.tank,ready:!G.done.splash}}},
 canBack:()=>G.p.mode==='tug',back:()=>S.quit(G.p),nostick:()=>['tug','watch','plop'].includes(G.p.mode),
 say:g=>g?g.say(G.p):'You’re a forest elephant! Eat, splash and explore.',
 gauges(){const p=G.p,w=G.w,g=K.goal(),id=g?g.id:'',l=[];if(p.mode==='tug')l.push(['PULL',p.pull,'','#5cc06f'],['KICK',Math.max(0,Math.sin((p.beat%1-.18)*4.6)),S.good(p)?'NOW!':'',S.good(p)?'#5cc06f':'#ffb35c']);else if(id==='fruit')l.push(['FRUIT',w.ate/5,`${Math.min(5,w.ate)} of 5`,'#ff9f43']);else if(id==='splash')l.push(['SPLASHES',w.cousin.n/3,`${w.cousin.n} of 3`]);else if(id==='mud')l.push(['MUD',w.mud,`${Math.round(w.mud*5)} of 5`,'#94703f']);else if(id==='plant'&&w.dung)l.push(['TREE',w.grow,'','#5cc06f']);return l},
 map:{size:78,wide:170,n:170,out:'#4f7a3c',color(x,y){const z=S.ground(x,y);if(z<0)return x<-40?[70,150,190]:[96,178,196];const[f,s,m]=S.kinds(x,y),h=(S.bumps(x*.4,y*.4)-.5)*14;if(m>.5)return[150+h,108+h,74+h];if(s>.5)return[240,222,178];return f>.5?[72+h,120+h,62+h]:[176+h,184+h,104+h]},
  dots(){const p=G.p,w=G.w,g=K.goal(),id=g?g.id:'',l=[];if(!g||id==='fruit'||id==='stomp')for(const q of w.trees)l.push([q.x,q.y,9,q.left?'#ff9f43':'#b9b08a']);if(!w.done)l.push([w.cousin.x,w.cousin.y,9,'#7fd0ff']);if(id==='mud')l.push([S.WALLOW.x,S.WALLOW.y,11,'#7a5434']);if(w.dung)l.push([w.dung.x,w.dung.y,8,'#5cc06f']);if(w.known)l.push([w.calf.x,w.calf.y,9,'#ff8fb0']);if(id==='beach')l.push([-54,-4,11,'#ffd93d']);return l}},
 arrow(g){const p=G.p,w=G.w;if(!g||p.mode!=='walk'||p.doing)return null;const at=(q,z,r)=>dist(p,q)>r?{x:q.x,y:q.y,z:S.ground(q.x,q.y)+z}:null;
  if(g.id==='stomp'){const q=S.ROAD.at(Math.min(S.ROAD.long,S.ROAD(p.x,p.y).s+16));return{...q,z:S.ground(q.x,q.y)+.6}}if(g.id==='fruit'){if(S.nearFruit(p,w))return null;const q=w.trees.filter(k=>k.left>0).sort((a,b)=>dist(p,a)-dist(p,b))[0];return q&&at(q,5.6,4.4)}if(g.id==='splash')return at(w.cousin,2.6,9);if(g.id==='mud')return at(S.WALLOW,1.4,6);if(g.id==='rescue')return at(S.STUCK,2.2,6);if(g.id==='beach'){const x=S.coast(p.y)-3;return{x,y:p.y*.8-1,z:1.2}}return null},
 noise(){const p=G.p,x=p.x-S.coast(p.y);K.hum('leaves',{type:'bandpass',f:900,q:.5},.05+.05*S.woods(p.x,p.y));K.hum('sea',{type:'lowpass',f:420+120*Math.sin(p.t*.5)},.40*ss(48,0,x)*(.7+.3*Math.sin(p.t*.55)));K.hum('spray',{type:'bandpass',f:p.doing==='slurp'?700:1700,q:.7},p.doing==='spray'?.35:p.doing==='slurp'?.22:0);K.hum('bugs',{type:'bandpass',f:210+30*Math.sin(p.t*9),q:14},.9*clamp(G.w.flies-G.w.mud,0,1))}});
G.play=play;const k0=play;U.press1=c=>keys(c);function keys(c){if(c==='Space'||c==='Enter'&&document.activeElement===document.body){const a=action(),h=S.holdKind(G.p,G.w)||G.p.doing;if(a)G.act();else if(h)G.press(true);return true}return false}
K.begin(A,'elephant-tests.js');
})();
