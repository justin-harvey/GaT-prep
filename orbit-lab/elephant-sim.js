// Be the Forest Elephant: shaking down fruit, a water fight, a mud bath, planting a tree, calling with rumbles, and pulling a calf out of the mud.
// Works in a page (window.ELEPHANTSIM) and in node. x is east, y is north, z is up, in meters. h is the compass heading in degrees.
(function(root){
'use strict';
const R=typeof module!=='undefined'&&module.exports?require('./animal-rules.js'):root.ANIMALRULES,{D,clamp,mix,norm,wrap,ss,hash,bumps,dice,dist,to,ahead,say}=R;
// ---------- Loango: forest in the east, a lake, grassland, and the ocean in the west ----------
const WATER=0,LAKE={x:-2,y:28,r:14},WALLOW={x:-15,y:-15,r:5},STUCK={x:31,y:41,r:3.2},MID={x:-2,y:2},REACH=63;
const ROAD=R.path([[60,-9],[44,-5],[30,-2],[14,3],[-4,1],[-22,-3],[-50,-4]]);
const coast=y=>-50+(bumps(y*.03+4,7)-.5)*9;
function hills(x,y){let z=1.05+(bumps(x*.03+3,y*.03+9)-.5)*2.3+(bumps(x*.11,y*.11+5)-.5)*.5+(bumps(x*.4,y*.4)-.5)*.07+.9*ss(10,55,x);if(z<.55)z=.55-(.55-z)*.2;const r=ROAD(x,y).d;z-=.13*ss(2.6,.8,r);
 const s=x-coast(y);z=mix(s>0?Math.min(s*.05,1)+.02:Math.max(s*.062,-5),z,ss(9,24,s));
 let d=Math.hypot(x-LAKE.x,y-LAKE.y)+(bumps(x*.16,y*.16)-.5)*2.4,k=d/LAKE.r;z=mix(k<1?-1.45*(1-k*k):(d-LAKE.r)*.12,z,ss(LAKE.r+.5,LAKE.r+8,d));
 d=Math.hypot(x-WALLOW.x,y-WALLOW.y);z=mix(.42-.28*Math.max(0,1-(d/WALLOW.r)**2)+.04*bumps(x*2,y*2),z,ss(WALLOW.r,WALLOW.r+4,d));
 d=Math.hypot(x-STUCK.x,y-STUCK.y);z=mix(1.55-.45*Math.max(0,1-(d/STUCK.r)**2),z,ss(STUCK.r,STUCK.r+3.5,d));return z}
// far away, the ground turns into the bumpy tops of the forest
const far=(x,y)=>{const s=x-coast(y),q=Math.hypot(x-MID.x,y-MID.y);return hills(x,y)+ss(76,92,q)*ss(24,44,s)*(7.5+5.5*bumps(x*.10,y*.10)+16*ss(100,900,q)*bumps(x*.008,y*.008))};
const land=R.terrain(hills,1.1,70),ground=land.ground;
// how thick the forest is, 0 to 1
const woods=(x,y)=>{const n=(bumps(x*.045+20,y*.045)-.5)*22,s=x-coast(y);return Math.max(ss(6,17,x+n),ss(47,58,y+n*.6),ss(-34,-46,y-n*.6))*ss(16,26,s)*ss(LAKE.r+3,LAKE.r+8,Math.hypot(x-LAKE.x,y-LAKE.y))*ss(3,8,Math.hypot(x-STUCK.x,y-STUCK.y))};
// what the ground is made of: grass, or [fallen leaves, sand, bare earth], and how shady it is
function kinds(x,y){const s=x-coast(y),f=woods(x,y),lake=Math.hypot(x-LAKE.x,y-LAKE.y)-LAKE.r,mud=Math.max(ss(WALLOW.r+2.2,WALLOW.r-.4,Math.hypot(x-WALLOW.x,y-WALLOW.y)),ss(STUCK.r+2.4,STUCK.r-.2,Math.hypot(x-STUCK.x,y-STUCK.y)));return[f,Math.max(ss(17,11,s),ss(2.4,-.6,lake)*.95),Math.max(mud,ss(2.7,1.2,ROAD(x,y).d)*.92*ss(12,20,s)),f*.62]}
// ---------- Trees ----------
const FRUIT=[{x:33,y:5},{x:24,y:-10},{x:19,y:10}],TREES=[];
{const z=dice(41),free=(x,y,g)=>ROAD(x,y).d>4.2&&FRUIT.every(q=>dist(q,{x,y})>6.2)&&Math.hypot(x-STUCK.x,y-STUCK.y)>7.5&&Math.hypot(x-WALLOW.x,y-WALLOW.y)>10&&TREES.every(q=>dist(q,{x,y})>g);
 for(let i=0;i<5200&&TREES.length<330;i++){const x=mix(-44,118,z()),y=mix(-105,118,z()),out=Math.hypot(x-MID.x,y-MID.y)>REACH+4;if(woods(x,y)<.45||!free(x,y,out?6.6:5.2))continue;TREES.push({x,y,h:z()*360,s:mix(.78,1.35,z()*z()),k:Math.floor(z()*3),out})}
 for(const[x,y]of[[-24,16],[-30,-20],[-19,37],[-6,-26],[-33,8],[-27,-34],[4,-19]])if(free(x,y,5))TREES.push({x,y,h:z()*360,s:mix(.85,1.1,z()),k:1,lone:true});
 for(const[x,y]of[[-37,20],[-40,-17],[-36,31],[-38,-30],[15,37],[-20,24],[-39,9]])TREES.push({x,y,h:z()*360,s:mix(.85,1.15,z()),palm:true})}
const TRUNK=.55,SPLASH=[[-7,15.5],[9.5,19],[12,31],[-14.5,31],[1,13.8]];
const world=()=>({solids:[...TREES.filter(q=>!q.out).map(q=>({x:q.x,y:q.y,r:(q.palm?.3:TRUNK)*q.s})),...FRUIT.map(q=>({...q,r:.42}))],trees:FRUIT.map((q,i)=>({...q,i,left:6,sway:0,sv:0,grow:0})),fruit:[],ate:0,mud:0,flies:0,dung:null,grow:0,cousin:{x:9.5,y:19,h:200,v:0,st:'wait',t:0,wet:0,n:0,spot:1},calls:0,known:false,free:false,answer:0,mom:{x:STUCK.x+4.4,y:STUCK.y+1.6,h:250,v:0},aunt:{x:STUCK.x-1.2,y:STUCK.y+4.9,h:165,v:0},calf:{x:STUCK.x,y:STUCK.y,h:215,v:0,st:'stuck',t:0,up:0},trail:[],eve:0,surf:false});
// ---------- The elephant ----------
// mode: walk, push, grab, mud, plop, watch, tug, free. tank: how full his trunk is. on: the round button is held down
const make=o=>({x:50,y:-6.5,z:0,h:282,v:0,mode:'walk',t:0,s:0,gone:0,idle:0,tank:0,full:false,on:false,doing:'',call:0,events:[],...o});
const stop=p=>{p.v=0;p.idle=0},begin=(p,m)=>{stop(p);p.mode=m;p.s=0;p.did=false};
const wet=p=>{const q=ahead(p,2.3);return ground(q.x,q.y)<-.08||ground(p.x,p.y)<-.08};
// what the round button does right now
function holdKind(p,w){if(p.mode!=='walk')return'';if(wet(p)&&!p.full&&p.tank<1&&!(p.on&&p.doing==='spray')&&p.x>-40)return'slurp';if(p.tank>0&&!w.lonely)return'spray';return w.lonely?'rumble':''}
function step(p,inp,dt,w){p.t+=dt;p.s+=dt;const M=p.mode;if(M==='walk'){hold(p,dt,w);R.walk(p,p.doing==='slurp'||p.doing==='rumble'?{x:0,y:0}:inp,dt,{slow:1.5*(p.doing==='spray'?.5:1),fast:5.2*(p.doing==='spray'?.3:1),turn:115,quick:2.2});if(p.doing==='slurp'&&Math.abs(inp.x)>.3)p.h=norm(p.h+inp.x*40*dt);move(p,p.v*dt,w)}else{p.v+=(0-p.v)*Math.min(1,dt*6);p.doing='';ACT[M](p,inp,dt,w)}
 p.z=ground(p.x,p.y);fruits(p,dt,w);cousin(p,dt,w);family(p,dt,w);if(w.free){w.eve=Math.max(w.eve,ss(0,-46,p.x));if(!w.surf&&p.x<-44&&ground(p.x,p.y)<-.12){w.surf=true;say(p,'surf')}}
 const l=w.trail,q=l[l.length-1];if(!q||dist(p,q)>.45){l.push({x:p.x,y:p.y});if(l.length>90)l.shift()}return p}
function move(p,d,w){const x=p.x,y=p.y;p.x+=Math.sin(p.h*D)*d;p.y+=Math.cos(p.h*D)*d;const b=R.keep(p,w.solids,.95);if(b&&p.v>2.2&&!p.bumped){p.bumped=1;say(p,'bump',{x:b.x,y:b.y})}if(!b)p.bumped=0;for(const f of friends(w))R.keep(p,[{x:f.x,y:f.y,r:f===w.calf?.5:1.0}],.9);
 if(!w.free)R.keep(p,[{x:STUCK.x,y:STUCK.y,r:1.5}],.9);const r=dist(p,MID),deep=ground(p.x,p.y)<-1.2;if(r>REACH||deep){p.x=x;p.y=y;const a=deep?null:to(p,MID);if(a!==null){p.x+=Math.sin(a*D)*.02;p.y+=Math.cos(a*D)*.02}p.v*=.5;if(!p.edge){p.edge=true;say(p,'edge',{deep})}}else if(r<REACH-3&&ground(p.x,p.y)>-1)p.edge=false;p.gone+=Math.hypot(p.x-x,p.y-y)}
const friends=w=>[w.cousin,w.mom,w.aunt,...(w.free?[w.calf]:[])];
// ---------- The trunk: slurp, spray and rumble ----------
const FILL=1.5,SPRAY=1.9;
function hold(p,dt,w){const k=p.on?(p.doing&&p.doing!=='rumble'&&holdKind(p,w)!==p.doing?'':holdKind(p,w)):'';if(!p.on){p.doing='';p.call=0;return}if(!p.doing&&k){if(p.used)return;p.doing=k;say(p,'start',{what:k})}if(p.doing&&k!==p.doing){p.doing='';p.used=true;return}
 if(k==='slurp'){p.tank=Math.min(1,p.tank+dt/FILL);if(p.tank>=1){p.full=true;p.doing='';p.used=true;say(p,'full')}}
 if(k==='spray'){p.tank=Math.max(0,p.tank-dt/SPRAY);const c=w.cousin,d=dist(p,c),off=wrap(to(p,c)-p.h);p.far=7;if(!w.done&&d<13&&Math.abs(off)<50){p.h=norm(p.h+clamp(off,-90*dt,90*dt));p.far=clamp(d,3,11);if(Math.abs(off)<13&&d<11.5&&(c.st==='wait'||c.st==='run')){c.wet+=dt;if(c.wet>.55){c.wet=0;c.n++;c.st='shake';c.t=0;say(p,'hit',{n:c.n})}}}if(p.tank<=0){p.full=false;p.doing='';p.used=true;say(p,'empty')}}
 if(k==='rumble'){p.call+=dt;if(p.call>1){p.used=true;p.doing='';w.calls++;w.answer=1.7;say(p,'rumble')}}}
const press=(p,on)=>{p.on=on;if(on)p.used=false};
// ---------- Fruit ----------
const nearTree=(p,w)=>w.trees.filter(q=>q.left>0&&dist(p,q)<4.4).sort((a,b)=>dist(p,a)-dist(p,b))[0]||null;
const nearFruit=(p,w)=>w.fruit.filter(q=>q.st==='down'&&dist(p,q)<4.6).sort((a,b)=>dist(p,a)-dist(p,b))[0]||null;
function shake(p,w){const q=nearTree(p,w);if(p.mode!=='walk'||!q)return false;begin(p,'push');p.tree=q;return true}
function grab(p,w){const q=nearFruit(p,w);if(p.mode!=='walk'&&!(p.mode==='grab'&&p.s>1.05)||!q)return false;begin(p,'grab');p.prize=q;q.st='wanted';return true}
function drop(q,p,w,rnd){for(let i=0;i<2&&q.left>0;i++){q.left--;const a=to(q,p)+mix(35,115,rnd())*(i?1:-1),d=mix(1.7,2.7,rnd());w.fruit.push({x:q.x+Math.sin(a*D)*1.1,y:q.y+Math.cos(a*D)*1.1,z:ground(q.x,q.y)+3.6+rnd()*.6,vz:0,vx:Math.sin(a*D)*d*.7,vy:Math.cos(a*D)*d*.7,st:'fall',c:Math.floor(rnd()*3)})}}
function fruits(p,dt,w){for(const q of w.trees){q.sv+=(-q.sway*60-q.sv*3.2)*dt;q.sway+=q.sv*dt;if(q.left<6&&(q.grow+=dt)>14){q.grow=0;q.left++}}
 for(const f of w.fruit)if(f.st==='fall'){f.vz-=9.8*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;const g=ground(f.x,f.y)+.11;if(f.z<g){f.z=g;if(f.vz<-2){f.vz*=-.32;f.vx*=.5;f.vy*=.5;say(p,'thud',{x:f.x,y:f.y})}else f.st='down'}}w.fruit=w.fruit.filter(f=>f.st!=='gone')}
// slides him to a good spot in front of something, facing it
function line(p,q,far,dt,k=5){const d=dist(p,q)||1,a=to(p,q);p.h=norm(p.h+wrap(a-p.h)*Math.min(1,dt*k));const m=clamp(d-far,-2.2*dt,2.2*dt)*(Math.abs(wrap(a-p.h))<60?1:.3);p.x+=(q.x-p.x)/d*m;p.y+=(q.y-p.y)/d*m}
const REST=2.15; // how far in front of him his trunk likes to pick things up
const ACT={
 push(p,inp,dt,w){line(p,p.tree,2.25,dt);if(!p.did&&p.s>.75){p.did=true;p.tree.sv+=5.5;drop(p.tree,p,w,p.rnd||Math.random);say(p,'shake',{x:p.tree.x,y:p.tree.y})}if(p.s>1.25)p.mode='walk'},
 grab(p,inp,dt,w){const f=p.prize;if(!p.did)line(p,f,REST,dt,7);if(!p.did&&p.s>.62){p.did=true;f.st='held';say(p,'grab')}if(p.s>1.2&&f.st==='held'){f.st='gone';w.ate++;say(p,'eat',{n:w.ate,x:p.x,y:p.y})}if(p.s>1.55)p.mode='walk'},
 mud(p,inp,dt,w){if(!p.did&&p.s>.95){p.did=true;w.mud=Math.min(1,w.mud+.2);say(p,'mud',{n:Math.round(w.mud*5)})}if(p.s>1.5)p.mode='walk'},
 // plop! Then he walks a few steps, turns around, and watches a tree come up
 plop(p,inp,dt,w){if(!p.did&&p.s>.9){p.did=true;const q=ahead(p,-1.55);w.dung={x:q.x,y:q.y};say(p,'plop')}if(p.s>2){p.mode='watch';p.s=0;p.goal=ahead(p,4.6)}},
 watch(p,inp,dt,w){if(p.s<3.4){const d=R.roam(p,p.goal.x,p.goal.y,1.7,dt,.4,90);R.keep(p,w.solids,.95);if(d<.6)p.s=3.4}else R.face(p,w.dung.x,w.dung.y,dt,1.8);const was=w.grow;w.grow=clamp((p.s-4.2)/6,0,1);for(const k of[.02,.25,.5,.75])if(was<k&&w.grow>=k)say(p,'sprout',{k});if(w.grow>=1&&was<1){w.solids.push({x:w.dung.x,y:w.dung.y,r:.4});say(p,'tree')}if(p.s>11.2)p.mode='walk'},
 // heave-ho: the calf kicks on a steady beat, and pulling at the same time works best
 tug(p,inp,dt,w){const c=w.calf;line(p,c,2.75,dt,4);p.beat+=dt/BEAT;p.jerk=Math.max(0,p.jerk-dt*2.6);p.wait=Math.max(0,p.wait-dt);p.pull=Math.max(0,p.pull-dt*.012);c.up=p.pull;if(p.pull>=1){p.mode='free';p.s=0;c.st='pop';c.t=0;w.free=true;say(p,'free')}},
 free(p,inp,dt,w){const c=w.calf;if(p.s<.9){const a=to(p,c)*D,q=2.2*dt;p.x-=Math.sin(a)*q*.8;p.y-=Math.cos(a)*q*.8;c.x-=Math.sin(a)*q*1.25;c.y-=Math.cos(a)*q*1.25;c.up=1+Math.sin(p.s/.9*Math.PI)*.35}else c.up=1;if(p.s>2.2)p.mode='walk'}};
const BEAT=1.35,good=p=>{const b=p.beat%1;return b>.30&&b<.72};
function tug(p,w){if(p.mode!=='walk'||w.free||!w.known||dist(p,STUCK)>6)return false;begin(p,'tug');p.pull=0;p.last=-1;p.beat=0;p.jerk=0;p.wait=0;say(p,'tug');return true}
function pull(p,w){if(p.mode!=='tug'||p.wait>0)return false;const b=Math.floor(p.beat),g=good(p)&&p.last!==b;if(g)p.last=b;p.wait=.42;p.jerk=1;p.pull+=g?.215:.045;say(p,'heave',{good:g});return true}
const byMud=p=>dist(p,WALLOW)<WALLOW.r+2.4;
function bath(p,w){if(p.mode!=='walk'||!byMud(p)||w.mud>.99)return false;begin(p,'mud');return true}
const room=(p,w)=>{const q=ahead(p,-1.55);return p.mode==='walk'&&ground(q.x,q.y)>.25&&ROAD(q.x,q.y).d>2.6&&dist(q,WALLOW)>8&&q.x-coast(q.y)>18&&w.solids.every(s=>dist(q,s)>3.2)&&dist(p,MID)<REACH-8&&friends(w).every(f=>dist(f,q)>2)};
function plop(p,w){if(w.dung||!room(p,w))return false;begin(p,'plop');return true}
const quit=p=>{if(p.mode==='tug'){p.mode='walk';p.idle=0;return true}return false};
// ---------- Friends ----------
// his cousin plays at the lake, sprays back, and then tags along
function cousin(p,dt,w){const c=w.cousin;c.t+=dt;if(w.done){follow(c,p,w,w.free?15:7,dt);return}const S=SPLASH[c.spot],d=dist(p,c);
 if(c.st==='wait'){c.v*=.9;R.face(c,p.x,p.y,dt,2);if(d<2.6){c.st='run';c.t=0;c.spot=(c.spot+1)%SPLASH.length}}
 else if(c.st==='shake'){c.v*=.9;if(c.t>1.2){c.st='back';c.t=0}}
 else if(c.st==='back'){R.face(c,p.x,p.y,dt,5);if(!c.shot&&c.t>.9){c.shot=true;if(d<16)say(p,'back')}if(c.t>2){c.shot=false;if(c.n>=3)w.done=true;c.st='run';c.t=0;c.spot=(c.spot+1)%SPLASH.length}}
 else{const g=R.roam(c,S[0],S[1],4.4,dt,.5,200);R.keep(c,[{x:p.x,y:p.y,r:1}],1);if(g<.8||c.t>9){c.st='wait';c.t=0}}}
// walking in a line, each one in the footsteps of the one in front
function follow(a,p,w,back,dt){let l=w.trail,s=dist(p,l[l.length-1]||p),i=l.length-1;while(i>0&&s<back){s+=dist(l[i],l[i-1]);i--}const q=l[Math.max(0,i)]||p,d=dist(a,p);if(d>back*.75||d>14){const g=dist(a,q);R.roam(a,q.x,q.y,clamp(g*.9,1.2,6),dt,.35,140)}else{a.v+=(0-a.v)*Math.min(1,dt*4);if(a.v<.02)a.v=0;a.x+=Math.sin(a.h*D)*a.v*dt;a.y+=Math.cos(a.h*D)*a.v*dt;if(p.v<.1)R.face(a,p.x,p.y,dt,.8)}R.keep(a,w.solids,.7);for(const b of friends(w))if(b!==a)R.keep(a,[{x:b.x,y:b.y,r:b===w.calf?.5:.95}],a===w.calf?.4:.95);if(ground(a.x,a.y)<-.7&&a!==w.calf){a.x+=.6*dt}}
function family(p,dt,w){const c=w.calf;c.t+=dt;if(w.answer>0&&(w.answer-=dt)<=0){const first=!w.known;w.known=true;say(p,'answer',{h:to(p,STUCK),d:dist(p,STUCK),first})}
 if(!w.free){for(const a of[w.mom,w.aunt])R.face(a,c.x,c.y,dt,1);return}
 if(p.mode==='free'){return}if(c.st==='pop'){if(c.t>3){c.st='walk'}return}
 follow(w.mom,p,w,7.2,dt);follow(w.aunt,p,w,11.4,dt);
 // the calf runs behind him and holds on to his tail
 const q=ahead(p,-2.42),d=dist(c,q);if(d>3.2){const l=w.trail,k=l[Math.max(0,l.length-7)]||q;R.roam(c,k.x,k.y,6,dt,.2,260)}else{const v=clamp(d*3.2,0,6);if(d>.05){c.x+=(q.x-c.x)/d*Math.min(d,v*dt);c.y+=(q.y-c.y)/d*Math.min(d,v*dt)}c.v+=(Math.min(v,Math.abs(p.v)+v*.4)-c.v)*Math.min(1,dt*6);if(p.v>.15||d>.3)c.h=norm(c.h+wrap(to(c,p)-c.h)*Math.min(1,dt*6))}c.hold=d<.9;c.up=1}
const api={D,WATER,LAKE,WALLOW,STUCK,MID,REACH,ROAD,FRUIT,TREES,SPLASH,TRUNK,BEAT,FILL,SPRAY,REST,land,ground,far,coast,woods,kinds,world,make,step,press,holdKind,wet,shake,grab,nearTree,nearFruit,byMud,bath,room,plop,tug,pull,good,quit,friends,clamp,mix,norm,wrap,ss,dist,to,ahead,bumps,hash};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ELEPHANTSIM=api;
})(typeof window!=='undefined'?window:globalThis);
