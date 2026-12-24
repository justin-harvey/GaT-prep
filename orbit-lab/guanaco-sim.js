// Be the Guanaco: lunch on a cactus, lookout duty, a laughing alarm, a 35-mph run, the family poop pile, a dust bath, a spitting contest and a brand-new baby.
// Works in a page (window.GUANACOSIM) and in node. x is east, y is north, z is up, in meters. h is the compass heading in degrees.
(function(root){
'use strict';
const R=typeof module!=='undefined'&&module.exports?require('./animal-rules.js'):root.ANIMALRULES,{D,clamp,mix,norm,wrap,ss,hash,bumps,dice,dist,to,ahead,say,roam,face,keep}=R;
// ---------- A windy plain in Patagonia, with a lookout hill on one side and tall cliffs above the sea on the other ----------
const WATER=0,HERD={x:4,y:-6},HILL={x:-34,y:48,r:34,h:15},PILE={x:-26,y:-20},DUST={x:26,y:-34,r:5.5},DUEL={x:-10,y:-46},NEST={x:36,y:24},CLIFF={x:74,y:10},REACH=112;
const shore=y=>84+(bumps(y*.02+3,2)-.5)*16+(bumps(y*.07,7)-.5)*5;
function hills(x,y){const s=shore(y)-x;let z=17+(bumps(x*.013+4,y*.013)-.5)*7+(bumps(x*.05,y*.05+2)-.5)*1.5+(bumps(x*.3,y*.3)-.5)*.10;z+=HILL.h*Math.pow(ss(HILL.r,2.5,Math.hypot(x-HILL.x,(y-HILL.y)*1.12)+(bumps(x*.09,y*.09)-.5)*5),1.15);const w=ss(-1.5,1.5,s+(bumps(x*.25,y*.25)-.5)*2);z=mix(-3.2+ss(-26,-1,s)*3.6,z,w);z-=.34*ss(DUST.r+1.2,DUST.r-2.4,dist({x,y},DUST));return z}
const land=R.terrain(hills,1.5,88),ground=land.ground,far=(x,y)=>{const r=Math.hypot(x,y),s=shore(y)-x;return hills(x,y)+(s>0?ss(170,900,r)*(26*bumps(x*.004,y*.004)+70*ss(700,1700,-x)*bumps(x*.003,y*.003+4)):0)};
const kinds=(x,y)=>{const s=shore(y)-x,sl=Math.hypot(hills(x+1.5,y)-hills(x-1.5,y),hills(x,y+1.5)-hills(x,y-1.5))/3;return[Math.max(ss(.75,1.5,sl)*ss(14,4,Math.abs(s)),0),Math.max(ss(.56,.74,bumps(x*.07+9,y*.07)),ss(DUST.r+1,DUST.r-1.5,dist({x,y},DUST))),ss(1,-2,s),0]};
// ---------- The running track: a big loop around the plain. It isn't drawn, but everyone follows it ----------
const LOOP=(()=>{const k=[[-22,18],[-6,40],[24,52],[52,46],[62,16],[60,-24],[44,-62],[8,-84],[-34,-82],[-72,-58],[-88,-14],[-80,30],[-72,66],[-40,88],[2,86],[36,82],[60,66]],l=[];for(let i=0;i<k.length-1;i++){const a=k[Math.max(0,i-1)],b=k[i],c=k[i+1],d=k[Math.min(k.length-1,i+2)];for(let j=0;j<6;j++){const t=j/6,u=t*t,v=u*t;l.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*u+(3*b[n]-a[n]-3*c[n]+d[n])*v)))}}l.push(k[k.length-1]);return R.path(l)})();
const along=(s,o=0)=>{const a=LOOP.at(clamp(s,0,LOOP.long)),b=LOOP.at(clamp(s+3,0,LOOP.long)),c=LOOP.at(clamp(s-3,0,LOOP.long)),h=norm(Math.atan2(b.x-c.x,b.y-c.y)/D);return{x:a.x+Math.cos(h*D)*o,y:a.y-Math.sin(h*D)*o,h}};
// things to hop over: {s: how far along, o: how far to the side, r, tall, k}
const HOPS=(()=>{const z=dice(12),l=[];for(let s=46;s<LOOP.long-40;s+=17+z()*7){const n=z()<.35?2:1,o0=(z()-.5)*7;for(let i=0;i<n;i++){const o=n>1?(i?3.1:-3.1)+z()*.6:o0,k=z()<.55?'bush':'rock',q=along(s,o);l.push({s,o,r:k==='bush'?1.15:.95,tall:k==='bush'?.80:.62,k,x:q.x,y:q.y,h:z()*360})}}return l})();
const open_=(x,y,r=0)=>dist({x,y},DUST)>DUST.r+1.5+r&&dist({x,y},PILE)>4+r&&dist({x,y},DUEL)>5+r&&dist({x,y},NEST)>3.5+r&&Math.hypot(x-HILL.x,y-HILL.y)>5+r&&shore(y)-x>7+r;
// ---------- Food ----------
const FOOD=[[8,8,'cactus'],[-9,3,'bush'],[15,-14,'bush'],[-4,-19,'cactus'],[20,6,'bush'],[-16,12,'cactus'],[2,18,'bush'],[30,-12,'cactus'],[-20,-6,'bush']].map(([x,y,k],i)=>({x,y,k,i,left:1}));
// ---------- Things to see from the hill ----------
const SIGHTS=[{id:'whale',name:'the whale'},{id:'bird',name:'the big white bird'},{id:'puma',name:'something sneaky'}],WHALE={x:158,y:18},LURK={x:-57,y:-7};
const sight=(i,w)=>i===0?{x:WHALE.x,y:WHALE.y,z:3}:i===1?w.bird:{x:w.puma.x,y:w.puma.y,z:ground(w.puma.x,w.puma.y)+.6};
const world=()=>({food:FOOD.map(q=>({...q})),ate:0,seen:[false,false,false],bird:{x:120,y:0,z:26,h:0,t:0},puma:{x:LURK.x,y:LURK.y,h:to(LURK,HERD),v:0,st:'hide'},calls:0,gap:18,pile:0,friends:[0,1,2,3,4].map(i=>({i,x:HERD.x+Math.cos(i*1.26)*7,y:HERD.y+Math.sin(i*1.26)*6,h:i*83,v:0,st:'graze',t:i*2,run:0,air:0})),st:'graze',dust:0,rival:null,hits:0,splat:0,mud:0,baby:null,mom:0,eve:0,ran:0});
const make=o=>({x:-1,y:-11,z:0,h:20,v:0,mode:'walk',t:0,s:0,gone:0,air:0,va:0,idle:0,on:false,look:{x:0,y:-8},zoom:0,aim:0,near:null,load:0,roll:0,trip:0,events:[],...o});
const begin=(p,m)=>{p.mode=m;p.s=0;p.did=false};
function step(p,inp,dt,w){p.t+=dt;p.s+=dt;ACT[p.mode](p,inp,dt,w);const b=w.bird;b.t+=dt;b.x=126+Math.sin(b.t*.11)*22;b.y=6+Math.cos(b.t*.11)*46;b.h=norm(b.t*.11/D+90);b.z=27+Math.sin(b.t*.4)*3;friends(p,dt,w);puma(p,dt,w);rival(p,dt,w);baby(p,dt,w);w.splat=Math.max(0,w.splat-dt*.22);return p}
const SOLID=[{...PILE,r:1.5}];
const ACT={
 walk(p,inp,dt,w){R.walk(p,inp,dt,{slow:1.7,fast:5.4,turn:170,quick:3});const x=p.x,y=p.y;p.x+=Math.sin(p.h*D)*p.v*dt;p.y+=Math.cos(p.h*D)*p.v*dt;p.gone+=p.v*dt;keep(p,SOLID,.5);keep(p,w.friends.map(f=>({x:f.x,y:f.y,r:.55})),.5);if(w.rival&&w.rival.st!=='gone')keep(p,[{...w.rival,r:1.5}],.6);if(w.baby)keep(p,[{x:w.baby.x,y:w.baby.y,r:.3}],.45);
  const r=Math.hypot(p.x,p.y);if(shore(p.y)-p.x<4.2||r>REACH){p.x=x;p.y=y;const a=to(p,r>REACH?{x:0,y:0}:{x:p.x-9,y:p.y})*D;p.x+=Math.sin(a)*.8*dt;p.y+=Math.cos(a)*.8*dt;p.v*=.9;if(!p.edge){p.edge=true;say(p,'edge',{cliff:r<=REACH})}}else if(shore(p.y)-p.x>8&&r<REACH-6)p.edge=false;if(p.on&&canLook(p,w))startLook(p)},
 eat(p,inp,dt,w){p.v*=.8;const f=p.food;face(p,f.x,f.y,dt,4);if(p.s>1.0&&!p.did){p.did=true;f.left=0;w.ate++;say(p,'munch',{n:w.ate,b:f.k,x:f.x,y:f.y})}if(p.s>2.1)begin(p,'walk')},
 look(p,inp,dt,w){p.v=0;p.zoom=Math.min(1,p.zoom+dt*2);const k=p.near!==null?.45:1;p.look.x=wrap(p.look.x+inp.x*46*k*dt);p.look.y=clamp(p.look.y+inp.y*22*k*dt,-34,8);let near=null;const e=eye(p);SIGHTS.forEach((s,i)=>{if(!w.seen[i]&&(i<2||w.seen[0]&&w.seen[1])&&off(p,sight(i,w)).d<2.3)near=i});if(near!==p.near)p.aim=0;p.near=near;if(near!==null&&(p.aim+=dt/.8)>=1){w.seen[near]=true;p.aim=0;say(p,'spot',{i:near,n:w.seen.filter(Boolean).length});if(near===2){w.puma.st='sneak'}}if(!p.on)stopLook(p)},
 call(p,inp,dt,w){p.v=0;face(p,HERD.x,HERD.y,dt,4);if(p.s>.75)begin(p,'walk')},
 // running: he follows the track by himself. The stick moves him from side to side, and he can hop
 run(p,inp,dt,w){const top=15.7;p.trip=Math.max(0,p.trip-dt);p.v+=((p.trip>0?7.5:top)-p.v)*Math.min(1,dt*(p.v<top?1.1:2));const q0=p.at;p.at+=p.v*dt;p.gone+=p.v*dt;p.side+=(clamp(inp.x,-1,1)*7.4-p.side)*Math.min(1,dt*5);p.o=clamp(p.o+p.side*dt,-5.6,5.6);if(p.air>0||p.va>0){p.va-=19*dt;p.air=Math.max(0,p.air+p.va*dt);if(p.air<=0){p.va=0;say(p,'land')}}
  const q=along(p.at,p.o);p.x=q.x;p.y=q.y;p.h=norm(q.h+p.side*2.2);for(const b of HOPS)if(b.s>q0&&b.s<=p.at){const near=Math.abs(b.o-p.o)<b.r+.35;if(near&&p.air<b.tall*.72){p.trip=.8;w.gap=Math.max(5,w.gap-5);say(p,'bump',{b:b.k,x:b.x,y:b.y})}else if(near)say(p,'hop',{n:p.hops=(p.hops||0)+1})}
  const vp=p.s<16?15.3:mix(15.3,6,ss(16,24,p.s));w.gap=clamp(w.gap+(p.v-vp)*dt,5,90);w.ran=p.at;if(w.gap>44||p.at>LOOP.long-14){w.puma.st='gone';begin(p,'walk');p.v=6;p.air=0;say(p,'away')}},
 poop(p,inp,dt,w){p.v=0;const q=ahead(PILE,0);p.h=norm(p.h+wrap(to(p,PILE)+180-p.h)*Math.min(1,dt*4));if(p.s>2.1&&!p.did){p.did=true;w.pile=1;w.st='line';say(p,'plop')}if(p.s>3.2)begin(p,'walk')},
 dust(p,inp,dt,w){p.v=0;p.roll+=(1-p.roll)*Math.min(1,dt*3);if(p.on){w.dust=Math.min(1,w.dust+dt/4.6);p.wig=(p.wig||0)+dt}if(w.dust>=1&&!p.did){p.did=true;say(p,'dusty')}if(w.dust>=1||!p.on&&p.s>.6&&(p.rest=(p.rest||0)+dt)>1.6){begin(p,'up');p.rest=0}else if(p.on)p.rest=0;p.x+=(DUST.x-p.x)*Math.min(1,dt*2);p.y+=(DUST.y-p.y)*Math.min(1,dt*2)},
 up(p,inp,dt,w){p.v=0;p.roll*=1-Math.min(1,dt*3.4);if(p.s>1.2){p.roll=0;begin(p,'walk');say(p,'shake')}},
 // the spitting contest: hold to fill up, let go to spit
 spit(p,inp,dt,w){p.v=0;const r=w.rival;face(p,r.x,r.y,dt,5);if(p.on&&!p.shot){p.load+=dt*.85*(p.dir||1);if(p.load>=1){p.load=1;p.dir=-1}if(p.load<=.12&&p.dir<0)p.dir=1}if(p.shot){p.shot.t+=dt;if(p.shot.t>=p.shot.T){const good=p.shot.good;p.shot=null;p.load=0;if(good){w.hits++;r.wet=1;r.ouch=1;say(p,'splat',{n:w.hits,x:r.x,y:r.y});if(w.hits>=3){r.st='leave';begin(p,'walk');say(p,'won')}}else say(p,'short')}}},
 greet(p,inp,dt,w){p.v*=.85;face(p,w.baby.x,w.baby.y,dt,4);if(p.s>.55&&!p.did){p.did=true;nudged(p,w)}if(p.s>1.2)begin(p,'walk')}};
// ---------- Doing things ----------
const press=(p,on)=>{const was=p.on;p.on=on;if(was&&!on&&p.mode==='spit')shoot(p)};
const nearFood=(p,w)=>{let b=null,m=2.4;for(const f of w.food)if(f.left){const d=dist(p,f);if(d<m){m=d;b=f}}return b};
function eat(p,w){const f=nearFood(p,w);if(p.mode!=='walk'||!f)return false;begin(p,'eat');p.food=f;say(p,'eat');return true}
const onHill=p=>Math.hypot(p.x-HILL.x,p.y-HILL.y)<7.5,canLook=(p,w)=>p.mode==='walk'&&onHill(p)&&w.st==='graze'&&!w.seen[2];
function startLook(p){begin(p,'look');p.zoom=0;p.aim=0;p.near=null;p.look={x:wrap(to(p,WHALE)-p.h)-30,y:-5};say(p,'look')}
function stopLook(p){if(p.mode==='look')begin(p,'walk');p.zoom=0;p.near=null}
const eye=p=>({x:p.x,y:p.y,z:ground(p.x,p.y)+1.62});
function off(p,q){const e=eye(p),d=Math.hypot(q.x-e.x,q.y-e.y),a=wrap(Math.atan2(q.x-e.x,q.y-e.y)/D-p.h-p.look.x),b=Math.atan2(q.z-e.z,d)/D-p.look.y;return{a,b,d:Math.hypot(a*Math.cos(p.look.y*D),b)}}
function call(p,w){if(p.mode!=='walk'&&!(p.mode==='call'&&p.s>.3)||w.calls>=3||!w.seen[2])return false;begin(p,'call');w.calls++;say(p,'laugh',{n:w.calls});if(w.calls>=3){w.st='alert';w.puma.st='rush'}return true}
function run(p,w){if(w.st!=='alert'||!['walk','call'].includes(p.mode))return false;w.st='run';w.gap=18;w.puma.st='chase';Object.assign(p,{at:2,o:0,side:0,air:0,va:0,trip:0,hops:0,v:5});const q=along(2);p.x=q.x;p.y=q.y;p.h=q.h;begin(p,'run');say(p,'run');return true}
function hop(p){if(p.mode!=='run'||p.air>0||p.trip>.5)return false;p.va=6.4;p.air=.01;say(p,'jump');return true}
const byPile=p=>p.mode==='walk'&&dist(p,PILE)<4.6;
function poop(p,w){if(!byPile(p)||w.pile)return false;begin(p,'poop');say(p,'poop');return true}
const byDust=(p,w)=>dist(p,DUST)<DUST.r+.8&&(p.mode==='walk'&&p.v<3||p.mode==='dust');
function rollOver(p,w){if(p.mode!=='walk'||!byDust(p,w)||w.dust>=1)return false;begin(p,'dust');say(p,'roll');return true}
const visit=(p,w)=>{w.rival={x:DUEL.x-34,y:DUEL.y-22,h:60,v:0,st:'come',t:0,ouch:0,wet:0,d:2.2,ph:0};say(p,'rival')};
const byRival=(p,w)=>w.rival&&w.rival.st==='wait'&&p.mode==='walk'&&dist(p,w.rival)<7;
function duel(p,w){if(!byRival(p,w))return false;const r=w.rival,a=to(r,p)*D;begin(p,'spit');r.st='duel';r.t=0;r.a=a;p.load=0;p.dir=1;p.shot=null;p.x=r.x+Math.sin(a)*2.3;p.y=r.y+Math.cos(a)*2.3;say(p,'duel');return true}
// how full his mouth has to be: it changes when the other one steps closer or farther
const zone=w=>{const c=.62+.24*Math.sin(w.rival.ph);return[c-.13,c+.13]},inZone=(p,w)=>{const[a,b]=zone(w);return p.load>=a&&p.load<=b};
function shoot(p){if(p.mode!=='spit'||p.shot||p.load<.14)return false;p.shot={t:0,T:.34,good:p.good,load:p.load};say(p,'spit',{good:p.good});return true}
function rival(p,dt,w){const r=w.rival;if(!r)return;r.t+=dt;r.ouch=Math.max(0,r.ouch-dt*1.1);if(r.st==='come'){if(roam(r,DUEL.x,DUEL.y,3.4,dt,.6,150)<.9){r.st='wait';say(p,'here')}}else if(r.st==='wait'){r.v*=.9;face(r,p.x,p.y,dt,2.5)}else if(r.st==='duel'){r.v*=.8;face(r,p.x,p.y,dt,4);if(p.mode!=='spit'){r.st='wait';return}if(!p.shot)r.ph+=dt*(.75+.22*w.hits);r.d=1.9+.5*Math.sin(r.ph);const a=r.a;r.x=p.x-Math.sin(a)*r.d;r.y=p.y-Math.cos(a)*r.d;p.good=inZone(p,w);if(r.t>7.5+w.hits&&r.ouch<=0&&!p.shot&&!p.on){r.t=0;r.spat=.5;w.splat=1;say(p,'gotme')}r.spat=Math.max(0,(r.spat||0)-dt)}else if(r.st==='leave'){if(roam(r,DUEL.x-70,DUEL.y-40,9,dt,1,260)<2||r.t>60)r.st='gone'}}
// ---------- The puma ----------
function puma(p,dt,w){const c=w.puma;if(c.st==='sneak'){const d=dist(c,HERD);if(d>24)roam(c,HERD.x,HERD.y,.9,dt,.5,60);else c.v*=.9}else if(c.st==='rush'){if(dist(c,HERD)>11)roam(c,HERD.x,HERD.y,1.6,dt,.5,90);else c.v*=.9}else if(c.st==='chase'){const q=along(p.at-w.gap,p.o*.5);c.v=p.v;c.x=q.x;c.y=q.y;c.h=q.h}}
// ---------- The family ----------
function friends(p,dt,w){for(const f of w.friends){f.t-=dt;if(w.st==='run'&&p.mode==='run'){const o=[-4.6,4.4,-2.3,2.6,.4][f.i]+Math.sin(p.t*.7+f.i)*.5,s=p.at+[7.5,9.5,14,12,18][f.i]+Math.sin(p.t*.5+f.i*2)*1.6;let air=0;for(const b of HOPS){const d=s-b.s;if(Math.abs(d)<3.4&&Math.abs(b.o-o)<2.4)air=Math.max(air,1.15*(1-(d/3.4)**2))}const q=along(s,o);f.x=q.x;f.y=q.y;f.h=q.h;f.v=p.v;f.air=air;f.st='run';continue}
  f.air=0;if(w.st==='alert'){f.v*=.9;f.st='alert';face(f,w.puma.x,w.puma.y,dt,3);continue}
  if(w.st==='line'&&f.i<2&&!f.done){const q={x:PILE.x+(f.i?1.9:-1.7),y:PILE.y+(f.i?1.3:2.0)};if(roam(f,q.x,q.y,2.8,dt,.5,150)<.8){f.sit=(f.sit||0)+dt;f.h=norm(f.h+wrap(to(f,PILE)+180-f.h)*Math.min(1,dt*3));f.st='poop';if(f.sit>2.4+f.i*.7){f.done=true;w.pile++;say(p,'plop2',{x:f.x,y:f.y})}}else f.st='walk';continue}
  const show=w.st==='sunset',home=show?{x:CLIFF.x-2.5-(f.i%2)*2.6,y:CLIFF.y-7+f.i*3.6}:{x:HERD.x+Math.cos(f.i*1.26+Math.floor(p.t/16+f.i*.3)*.9)*8,y:HERD.y+Math.sin(f.i*1.26+Math.floor(p.t/16+f.i*.3)*.9)*7};if(roam(f,home.x,home.y,show?3.6:1.1,dt,.7,120)<.9){f.st=show?'look':f.t>0?'graze':'idle';if(f.t<-3)f.t=5+hash(f.i,p.t)*7;if(show)face(f,WHALE.x,WHALE.y,dt,2)}else f.st='walk'}
 if(w.st==='run'&&p.mode!=='run')w.st='graze'}
// ---------- The baby: a chulengo ----------
const born=(p,w)=>{w.baby={x:NEST.x,y:NEST.y,h:230,v:0,st:'lie',tries:0,up:0,wob:0,air:0,t:0,gone:0};w.friends[4].x=NEST.x+1.6;w.friends[4].y=NEST.y+1.2;say(p,'born')};
const byBaby=(p,w)=>p.mode==='walk'&&w.baby&&w.baby.st==='lie'&&dist(p,w.baby)<2.6;
function nudge(p,w){if(!byBaby(p,w))return false;begin(p,'greet');say(p,'nose');return true}
function nudged(p,w){const b=w.baby;b.tries++;b.st=b.tries>=3?'stand':'try';b.t=0;say(p,'try',{n:b.tries})}
function baby(p,dt,w){const b=w.baby;if(!b)return;b.t+=dt;b.wob=Math.max(0,b.wob-dt*.1);if(b.st==='lie')b.up+=(0-b.up)*Math.min(1,dt*3);else if(b.st==='try'){b.up+=((b.t<.9?.75:0)-b.up)*Math.min(1,dt*3.4);b.wob=1;if(b.t>1.7){b.st='lie';say(p,'flop')}}else if(b.st==='stand'){b.up+=(1-b.up)*Math.min(1,dt*2.4);b.wob=1;if(b.t>1.8){b.st='follow';b.up=1;b.far=0;say(p,'stands')}}else if(b.st==='follow'||b.st==='zoom'){const q=ahead(p,b.st==='zoom'?5:-1.7,1.1),x=b.x,y=b.y;roam(b,q.x,q.y,Math.min(8.4,Math.max(1.6,p.v*1.25+dist(b,q)*.5)),dt,.5,240);b.gone+=Math.hypot(b.x-x,b.y-y);b.wob=Math.max(0,1-b.gone/16);b.zoom=(b.zoom||0)+dt;const k=dist(b,p)<9&&p.v>3.6;if(k)b.far+=p.v*dt;if(b.far>42&&!b.ran){b.ran=true;say(p,'zoom')}}}
const atCliff=p=>dist(p,CLIFF)<8;
const mph=p=>Math.round(p.v*2.237);
const api={D,WATER,HERD,HILL,PILE,DUST,DUEL,NEST,CLIFF,REACH,LOOP,HOPS,FOOD,SIGHTS,WHALE,LURK,shore,land,ground,far,kinds,open:open_,along,sight,world,make,step,press,nearFood,eat,onHill,canLook,startLook,stopLook,eye,off,call,run,hop,byPile,poop,byDust,rollOver,visit,byRival,duel,zone,inZone,shoot,born,byBaby,nudge,atCliff,mph,clamp,mix,norm,wrap,ss,dist,to,ahead,bumps,hash,dice};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GUANACOSIM=api;
})(typeof window!=='undefined'?window:globalThis);
