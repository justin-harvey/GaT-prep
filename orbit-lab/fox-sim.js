// Be the Arctic Fox: trotting over the snow, listening for lemmings, pouncing nose first, burying a snack, sleeping through a storm,
// following a polar bear, and going home to the den while the winter melts away.
// Works in a page (window.FOXSIM) and in node. x is east, y is north, z is up, in meters. h is the compass heading in degrees.
(function(root){
'use strict';
const D=Math.PI/180,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>((a+180)%360+360)%360-180,norm=a=>(a%360+360)%360,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},bumps=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
// ---------- The valley ----------
// soft snow hills with mountains all around. To the south is a fjord, frozen flat
const REACH=46,DEN={x:-19,y:27},MEAL={x:13,y:-38},ICE=-1.1;
const frozen=(x,y)=>ss(-23,-31,y+(bumps(x*.07+5,2)-.5)*9);
function hills(x,y){let z=(bumps(x*.042+7,y*.042+3)-.5)*3.4+(bumps(x*.115+1,y*.115+8)-.5)*.75+(bumps(x*.33,y*.33+4)-.5)*.10;const d=Math.hypot(x-DEN.x,(y-DEN.y-1.6)*1.1);z+=.95*ss(9,2,d)+1.25*ss(3.0,.9,d);return mix(z,ICE,frozen(x,y))}
// near him the ground is a net of small triangles, and his feet stand on exactly the triangles that are drawn
const CELL=.8,HALF=66,NN=HALF*2+1;let net=null;
const make_net=()=>{net=new Float32Array(NN*NN);for(let j=0;j<NN;j++)for(let i=0;i<NN;i++)net[j*NN+i]=hills((i-HALF)*CELL,(j-HALF)*CELL)};
function ground(x,y){if(!net)make_net();const u=x/CELL+HALF,v=y/CELL+HALF;if(u<0||v<0||u>=NN-1||v>=NN-1)return hills(x,y);const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=net,k=j*NN+i,z00=q[k],z10=q[k+1],z01=q[k+NN],z11=q[k+NN+1];return a+b<1?z00+(z10-z00)*a+(z01-z00)*b:z11+(z01-z11)*(1-a)+(z10-z11)*(1-b)}
const tilt=(x,y,h,e=.22)=>{const c=Math.sin(h*D)*e,s=Math.cos(h*D)*e;return Math.atan2(ground(x+c,y+s)-ground(x-c,y-s),2*e)};
// ---------- Lemmings under the snow ----------
const SPOTS=[[5,8],[-10,3],[17,2],[-3,20],[24,15],[-25,8],[12,27],[-14,-13],[27,-10],[4,-14]],NEAR=5;
const near=(p,l,max=1e9)=>{let b=null,d=max;for(const c of l){if(c.rest>0)continue;const q=Math.hypot(c.x-p.x,c.y-p.y);if(q<d){d=q;b=c}}return b&&{c:b,d}};
const world=()=>({spots:SPOTS.map(([x,y],i)=>({x,y,i,rest:0})),cache:null,storm:0,blow:false,bear:null,meal:0,season:0,home:false,den:{dug:0,open:0}});
// ---------- The fox ----------
// mode: walk, listen, crouch, leap, stuck, pop, dig, curl, eat, scoot, digden
const make=o=>Object.assign({x:0,y:0,z:0,h:0,v:0,mode:'walk',t:0,gone:0,idle:0,food:.25,caught:0,carry:false,save:false,air:0,pitch:0,power:0,misses:0,paw:0,events:[]},o);
const say=(p,k,o)=>p.events.push({k,...o});
const stop=p=>{p.v=0;p.idle=0};
// inp: x and y point the way on the screen. inp.cam: the compass heading the camera looks along
function step(p,inp,dt,w){p.t+=dt;p.paw=Math.max(0,p.paw-dt*5);for(const c of w.spots)if(c.rest>0)c.rest-=dt;const M=p.mode;
 if(M==='walk')walk(p,inp,dt,w);else{p.v+=(0-p.v)*Math.min(1,dt*9);ACT[M](p,inp,dt,w)}
 p.z=ground(p.x,p.y);bear(p,dt,w);if(w.blow)w.storm=Math.min(1,w.storm+dt*.22);else w.storm=Math.max(0,w.storm-dt*.35);if(w.den.open>0)w.den.open+=dt;return p}
function walk(p,inp,dt,w){const m=Math.min(1,Math.hypot(inp.x,inp.y)),slow=mix(1,.45,w.storm)*(p.carry?.85:1);if(m>.08){const to=norm((inp.cam||0)+Math.atan2(inp.x,inp.y)/D),d=wrap(to-p.h);p.h=norm(p.h+clamp(d,-330*dt,330*dt));const go=(m<.6?m*1.9:mix(1.14,4,(m-.6)/.4))*slow*clamp(1.15-Math.abs(d)/110,.15,1);p.v+=(go-p.v)*Math.min(1,dt*4);p.idle=0}else{p.v+=(0-p.v)*Math.min(1,dt*7);p.idle+=dt}move(p,p.v*dt,w)}
function move(p,d,w){const o=[p.x,p.y];p.x+=Math.sin(p.h*D)*d;p.y+=Math.cos(p.h*D)*d;const r=Math.hypot(p.x,p.y);if(r>REACH){p.x*=REACH/r;p.y*=REACH/r;if(!p.edge){p.edge=true;say(p,'edge')}}else if(r<REACH-4)p.edge=false;
 const g=Math.hypot(p.x-o[0],p.y-o[1]);p.gone+=g;if(w.home){const s=w.season;w.season=Math.min(1,s+g/34);for(const[k,n]of[[.34,'April'],[.67,'May'],[.97,'June']])if(s<k&&w.season>=k)say(p,'month',{n})}}
// ---------- Listen: which ear is it louder in? ----------
function hide(p,rnd,wide){const a=p.h+(rnd()<.5?-1:1)*mix(...wide,rnd()),d=mix(1.5,3.1,rnd());return{x:p.x+Math.sin(a*D)*d,y:p.y+Math.cos(a*D)*d,t:0}}
function startListen(p,w,rnd){if(p.mode!=='walk'||p.carry||w.storm>.1)return false;const n=near(p,w.spots,NEAR);if(!n)return false;stop(p);p.mode='listen';p.spot=n.c;p.prey=hide(p,rnd,[55,150]);p.rnd=rnd;p.match=0;p.told=false;p.misses=0;say(p,'listen');return true}
// off: how far he must turn, in degrees. L and R: how loud the scratching is in each ear
function ears(p){if(!p.prey)return{off:0,L:0,R:0,d:0,match:false};const dx=p.prey.x-p.x,dy=p.prey.y-p.y,off=wrap(Math.atan2(dx,dy)/D-p.h),s=Math.sin(clamp(off,-90,90)*D),b=.20+.62*(1+Math.cos(off*D))/2;return{off,L:clamp(b*(1-s*.95),0,1),R:clamp(b*(1+s*.95),0,1),d:Math.hypot(dx,dy),match:Math.abs(off)<9}}
function turn(p,x,dt,k=1){const e=ears(p);if(Math.abs(x)>.12)p.h=norm(p.h+x*105*k*dt*(Math.abs(e.off)<16?.5:1));else if(Math.abs(e.off)<13)p.h=norm(p.h+e.off*Math.min(1,dt*5))}
// ---------- Pounce: hold to crouch, let go to leap ----------
const FAR=[1.0,3.7],CATCH=.45,range=p=>mix(...FAR,p.power);
function hold(p){if(p.mode==='crouch'&&p.free){release(p,true);return true}if(p.mode!=='listen')return false;p.mode='crouch';p.power=0;p.up=1;p.held=0;p.free=false;say(p,'crouch');return true}
// a quick tap works too: the first tap crouches, the next one leaps
function release(p,now){if(p.mode!=='crouch')return false;if(p.held<.22&&!now){p.free=true;return false}const a=p.h*D,d=range(p),e=ears(p);p.mode='leap';p.u=0;p.from=[p.x,p.y];p.far=d;p.to=[p.x+Math.sin(a)*d,p.y+Math.cos(a)*d];p.T=.60+.07*d;p.hit=Math.hypot(p.to[0]-p.prey.x,p.to[1]-p.prey.y)<CATCH+.13*p.misses;if(p.hit)p.to=[mix(p.to[0],p.prey.x,.7),mix(p.to[1],p.prey.y,.7)];say(p,'leap',{far:d});return true}
const NOSE=.17; // how far his middle stays behind the spot where his nose goes in
const ACT={
 listen(p,inp,dt){turn(p,inp.x,dt);const e=ears(p),q=p.prey;q.t+=dt;p.match=e.match?p.match+dt:0;if(p.match>.3&&!p.told){p.told=true;say(p,'match')}if(q.t>7&&!e.match&&p.caught>1){q.t=0;Object.assign(q,hide(p,p.rnd,[30,120]));p.told=false;say(p,'scurry')}},
 crouch(p,inp,dt){p.held+=dt;turn(p,inp.x,dt,.5);p.power+=p.up*dt/1.45;if(p.power>=1){p.power=1;p.up=-1}if(p.power<=0){p.power=0;p.up=1}},
 // up in a curve, over, and down nose first
 leap(p,inp,dt){p.u=Math.min(1,p.u+dt/p.T);const u=p.u,a=p.h*D,b=mix(0,1,u),x=mix(p.from[0],p.to[0]-Math.sin(a)*NOSE,b),y=mix(p.from[1],p.to[1]-Math.cos(a)*NOSE,b);p.x=x;p.y=y;p.air=4*u*(1-u)*(.62+.10*p.far)-u*u*.12;p.pitch=u<.45?mix(0,.62,ss(0,.18,u))*ss(.55,.25,u):-1.38*ss(.45,.95,u);if(u>=1){p.mode='stuck';p.s=0;p.gone+=p.far;say(p,p.hit?'catch':'miss',{far:p.far})}},
 stuck(p,inp,dt){p.s+=dt;p.pitch=-1.38;p.air=-.12;if(p.s>1.35){p.mode='pop';p.s=0;say(p,'pop',{hit:p.hit})}},
 pop(p,inp,dt,w){p.s+=dt;const k=ss(0,.34,p.s);p.pitch=mix(-1.38,0,k);p.air=-.12*(1-k)+.14*Math.sin(Math.PI*clamp(p.s/.4,0,1));if(p.s<1.25)return;p.pitch=p.air=0;
  if(p.hit){p.caught++;p.spot.rest=50;p.prey=null;p.mode='walk';p.idle=0;if(p.save){p.carry=true;p.save=false;say(p,'carry')}else{p.food=Math.min(1,p.food+.25);say(p,'gulp',{n:p.caught})}}
  else{p.misses++;p.prey=hide(p,p.rnd,[25,80]);p.told=false;p.match=0;p.mode='listen';say(p,'again',{n:p.misses})}},
 dig(p,inp,dt,w){p.s+=dt;if(p.s-(p.puff||0)>.16){p.puff=p.s;say(p,'fling')}if(p.s>1.9){p.mode='walk';p.idle=0;if(p.up2){w.cache.gone=true;p.food=Math.min(1,p.food+.35);say(p,'found')}else{p.carry=false;w.cache={x:p.x+Math.sin(p.h*D)*.34,y:p.y+Math.cos(p.h*D)*.34};say(p,'buried')}}},
 curl(p,inp,dt,w){p.s+=dt;if(p.s<1.3)p.h=norm(p.h+(p.s0+(p.s1-p.s0)*ss(0,1.25,p.s))-p.sp),p.sp=p.s0+(p.s1-p.s0)*ss(0,1.25,p.s);p.night=clamp((p.s-1.5)/SLEEP,0,1);if(p.s>1.5&&w.blow){w.blow=false;say(p,'calm')}if(p.night>=1){p.mode='walk';p.idle=0;p.food=Math.min(p.food,.2);p.night=0;say(p,'morning')}},
 eat(p,inp,dt,w){p.s+=dt;if(p.s-(p.puff||0)>.5){p.puff=p.s;say(p,'bite')}w.meal=Math.max(0,1-p.s/2.4);if(p.s>2.4){w.meal=-1;p.mode='walk';p.idle=0;p.food=1;w.home=true;say(p,'full')}},
 // too close to a bear: four quick hops back
 scoot(p,inp,dt,w){p.s+=dt;const a=Math.atan2(p.x-w.bear.x,p.y-w.bear.y);p.h=norm(a/D);p.v=4;p.x+=Math.sin(a)*4.4*dt;p.y+=Math.cos(a)*4.4*dt;if(p.s>.9){p.mode='walk';p.idle=0}},
 digden(p,inp,dt,w){const o=w.den.open;if(o>.5){ // he backs out of the way and turns to see who is coming
   const x=DEN.x+1.0,y=DEN.y-.75,d=Math.hypot(x-p.x,y-p.y),q=Math.min(d,1.1*dt);if(d>.02){p.x+=(x-p.x)/d*q;p.y+=(y-p.y)/d*q}p.h=norm(p.h+wrap(238-p.h)*Math.min(1,dt*2.6));if(o>2.1){p.mode='walk';p.idle=0}}
  else{const a=wrap(Math.atan2(DEN.x-p.x,DEN.y-p.y)/D-p.h);p.h=norm(p.h+a*Math.min(1,dt*6));const d=Math.hypot(DEN.x-p.x,DEN.y-p.y),q=(d-.46)*Math.min(1,dt*5);p.x+=(DEN.x-p.x)/d*q;p.y+=(DEN.y-p.y)/d*q}}};
// ---------- A snack for later ----------
function bury(p,w){if(p.mode!=='walk'||!p.carry||frozen(p.x,p.y)>.3)return false;stop(p);p.mode='dig';p.s=0;p.puff=0;p.up2=false;say(p,'dig');return true}
const byCache=(p,w)=>!!w.cache&&!w.cache.gone&&Math.hypot(p.x-w.cache.x,p.y-w.cache.y)<1.5;
function digUp(p,w){if(p.mode!=='walk'||!byCache(p,w)||w.storm>.1)return false;stop(p);const a=Math.atan2(w.cache.x-p.x,w.cache.y-p.y);p.h=norm(a/D);p.x=w.cache.x-Math.sin(a)*.34;p.y=w.cache.y-Math.cos(a)*.34;p.mode='dig';p.s=0;p.puff=0;p.up2=true;say(p,'dig');return true}
// ---------- The storm ----------
const SLEEP=11;
function curl(p,w){if(p.mode!=='walk'||!w.blow)return false;stop(p);p.mode='curl';p.s=0;p.night=0;p.s0=p.sp=0;p.s1=wrap(305-p.h);if(p.s1<0)p.s1+=360;say(p,'curl');return true}
// ---------- The polar bear ----------
// he eats by the ice. The fox waits a little way off. Then the bear wanders away and the leftovers are his
const TRACKS=[[1,-12],[5,-19],[6,-26],[10,-32],[13,-36]],CLOSE=4.6,WATCH=17;
function comes(w){w.bear={x:MEAL.x+.2,y:MEAL.y-1.45,h:0,v:0,st:'eat',wait:0,look:0};w.meal=.999}
function bear(p,dt,w){const b=w.bear;if(!b)return;const d=Math.hypot(p.x-b.x,p.y-b.y);b.look=Math.max(0,b.look-dt);
 if(b.st==='eat'){if(d<CLOSE&&p.mode!=='scoot'){b.look=2.4;p.mode='scoot';p.s=0;say(p,'close')}else if(d<WATCH&&p.mode==='walk'){if(!b.wait)say(p,'wait');b.wait+=dt;if(b.wait>4.5){b.st='leave';say(p,'leaves')}}}
 else if(b.st==='leave'){const to=168,off=wrap(to-b.h);b.h=norm(b.h+clamp(off,-42*dt,42*dt));b.v+=((Math.abs(off)>50?.25:1.45)-b.v)*Math.min(1,dt*1.5);b.x+=Math.sin(b.h*D)*b.v*dt;b.y+=Math.cos(b.h*D)*b.v*dt;if(d<CLOSE&&p.mode==='walk'){b.look=1.5;p.mode='scoot';p.s=0;say(p,'close')}if(!b.free&&Math.hypot(b.x-MEAL.x,b.y-MEAL.y)>6.5){b.free=true;say(p,'free')}if(b.y<-190)b.st='gone'}}
function leftovers(p,w){if(p.mode!=='walk'||!w.bear||!w.bear.free||w.meal<=0||Math.hypot(p.x-MEAL.x,p.y-MEAL.y)>1.7)return false;stop(p);const a=Math.atan2(MEAL.x-p.x,MEAL.y-p.y);p.h=norm(a/D);p.x=MEAL.x-Math.sin(a)*.42;p.y=MEAL.y-Math.cos(a)*.42;p.mode='eat';p.s=0;p.puff=0;say(p,'eat');return true}
// ---------- Home ----------
const DIGS=8,PUPS=6;
const byDen=p=>Math.hypot(p.x-DEN.x,p.y-DEN.y)<3.2;
function digDen(p,w){const d=w.den;if(!w.home||d.open>0||!byDen(p))return false;if(p.mode==='walk'){stop(p);p.mode='digden'}if(p.mode!=='digden')return false;p.paw=1;d.dug++;w.season=Math.min(1,Math.max(w.season,.5+d.dug*.07));say(p,'paw',{n:d.dug});if(d.dug>=DIGS){d.open=.001;w.season=1;say(p,'open')}return true}
function quit(p){if(p.mode==='listen'||p.mode==='crouch'||p.mode==='digden'){p.mode='walk';p.prey=null;p.idle=0;return true}return false}
const api={D,REACH,DEN,MEAL,ICE,CELL,HALF,NN,SPOTS,NEAR,FAR,CATCH,SLEEP,TRACKS,CLOSE,WATCH,DIGS,PUPS,NOSE,frozen,hills,ground,tilt,world,make,step,near,startListen,ears,hold,release,range,bury,digUp,byCache,curl,comes,leftovers,byDen,digDen,quit,clamp,mix,wrap,norm,ss,bumps,hash,net:()=>{if(!net)make_net();return net}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FOXSIM=api;
})(typeof window!=='undefined'?window:globalThis);
