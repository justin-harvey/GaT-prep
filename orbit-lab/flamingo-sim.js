// Be the Flamingo: wading, the stomp dance, catching shrimp upside down, copying the flock, and building a mud nest.
// Works in a page (window.FLAMSIM) and in node. x is east, y is north, z is up, in meters. The water is at z = 0. h is the compass heading in degrees.
(function(root){
'use strict';
const D=Math.PI/180,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>((a+180)%360+360)%360-180,norm=a=>(a%360+360)%360,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},bumps=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
// ---------- The lagoon ----------
// a wide, shallow pool behind the beach. Sand dunes stand around it, and the sea is to the west
const REACH=43,NEST={x:15,y:21},FLOCK={x:-15,y:9},FLATS=[{...NEST,r:7.5,h:.10},{x:-26,y:-20,r:8,h:.13},{x:27,y:-15,r:6,h:.09},{x:-4,y:33,r:7,h:.12}];
const west=(x,y)=>ss(.45,.85,-x/(Math.hypot(x,y)||1));
function dune(x,y){const a=bumps(x*.0105+4,y*.0105+9),r=1-Math.abs(2*bumps(x*.019+20+bumps(x*.03,y*.03)*.5,y*.013)-1);return 4+17*a*a+15*Math.pow(r,2.2)*(.35+a)}
function ground(x,y){const R=Math.hypot(x,y);let z=-.31+(bumps(x*.075+3,y*.075)-.5)*.30+(bumps(x*.31,y*.31+7)-.5)*.05;for(const f of FLATS){const k=ss(f.r*1.25,f.r*.55,Math.hypot(x-f.x,y-f.y));z=mix(z,f.h+(bumps(x*.6,y*.6)-.5)*.03,k)}
 const e=ss(43,56,R+(bumps(x*.09,y*.09+3)-.5)*7),w=west(x,y),shore=.55+ss(56,72,R)*.8+dune(x,y)*ss(60,190,R)*(1-w)-w*ss(62,95,R)*7;return mix(z,shore,e)}
// ---------- Patches of mud full of shrimp ----------
const SHRIMP=12,STOMPS=10;
const PATCHES=[[4,9],[15,3],[9,-13],[-7,-10],[-18,-6],[24,8],[-2,22],[20,-26],[-14,-27],[33,-2]];
const patches=()=>PATCHES.map(([x,y],i)=>({x,y,i,rest:0}));
const near=(p,l,max=1e9)=>{let b=null,d=max;for(const c of l){if(c.rest>0)continue;const q=Math.hypot(c.x-p.x,c.y-p.y);if(q<d){d=q;b=c}}return b&&{c:b,d}};
// ---------- The flamingo ----------
// mode: walk, stomp, scoop, dance, build, sit
const make=o=>Object.assign({x:0,y:0,z:0,h:0,v:0,mode:'walk',t:0,gone:0,idle:0,one:false,stood:0,pink:0,meals:0,events:[],lift:{L:0,R:0},look:0,wings:0,reach:0},o);
const say=(p,k,o)=>p.events.push({k,...o});
function step(p,inp,dt,world){p.t+=dt;for(const s of['L','R'])p.lift[s]=Math.max(0,p.lift[s]-dt*(p.mode==='dance'?2.1:4.6));p.look=Math.max(0,p.look-dt*1.15);p.wings=Math.max(0,p.wings-dt*1.05);if(p.reach>0){const a=p.reach;p.reach=Math.max(0,p.reach-dt);if(a>.42&&p.reach<=.42)drop(p,world)}
 for(const c of world.patches)if(c.rest>0)c.rest-=dt;
 if(p.mode==='walk')walk(p,inp,dt);else{p.v+=(0-p.v)*Math.min(1,dt*8);if(p.at){p.x+=(p.at.x-p.x)*Math.min(1,dt*5);p.y+=(p.at.y-p.y)*Math.min(1,dt*5);if(p.at.h!==undefined)p.h=norm(p.h+wrap(p.at.h-p.h)*Math.min(1,dt*5))}
  if(p.mode==='stomp'){p.idle2=(p.idle2||0)+dt;if(p.stir<1&&p.idle2>1.2)p.stir=Math.max(0,p.stir-dt*.05);if(p.full>0&&(p.full-=dt)<=0)scoop(p)}
  if(p.mode==='scoop')sweep(p,inp,dt);if(p.mode==='dance')dancing(p,dt,world);if(p.mode==='sit')sitting(p,dt,world)}
 p.z=ground(p.x,p.y);return p}
// inp: x and y point the way on the screen. inp.cam: the compass heading the camera looks along
function walk(p,inp,dt){const m=Math.min(1,Math.hypot(inp.x,inp.y)),deep=clamp(-ground(p.x,p.y)/.6,0,1);if(m>.08){const to=norm((inp.cam||0)+Math.atan2(inp.x,inp.y)/D),d=wrap(to-p.h);p.h=norm(p.h+clamp(d,-260*dt,260*dt)*(1-Math.exp(-dt*60)*0));const go=m*mix(2.5,1.9,deep)*clamp(1.15-Math.abs(d)/110,.12,1);p.v+=(go-p.v)*Math.min(1,dt*5);p.idle=0;p.one=false;p.stood=0}
 else{p.v+=(0-p.v)*Math.min(1,dt*7);p.idle+=dt;if(p.idle>2.2&&!p.one){p.one=true;say(p,'one')}if(p.one){p.stood+=dt;if(p.stood>2.6&&!p.rested){p.rested=true;say(p,'rested')}}else p.rested=false}
 const o=[p.x,p.y];p.x+=Math.sin(p.h*D)*p.v*dt;p.y+=Math.cos(p.h*D)*p.v*dt;const r=Math.hypot(p.x,p.y);if(r>REACH){p.x*=REACH/r;p.y*=REACH/r;if(!p.edge){p.edge=true;say(p,'edge')}}else if(r<REACH-4)p.edge=false;p.gone+=Math.hypot(p.x-o[0],p.y-o[1])}
const stop=p=>{p.v=0;p.idle=0;p.one=false;p.stood=0};
// ---------- Left foot, right foot ----------
function startStomp(p,world){if(p.mode!=='walk')return false;const n=near(p,world.patches,3.4);if(!n)return false;stop(p);p.mode='stomp';p.patch=n.c;p.at={x:n.c.x,y:n.c.y};p.stir=0;p.last='';p.beat=0;p.full=0;p.idle2=0;p.count=0;say(p,'mud');return true}
function foot(p,side){ // in the stomp dance, feet must take turns
 if(p.mode!=='stomp'||p.full>0)return false;if(p.last===side){say(p,'same',{side});return false}const gap=p.t-p.beat;p.beat=p.t;p.last=side;p.lift[side]=1;p.idle2=0;p.count++;const groove=p.count>2&&gap>.16&&gap<.62;p.stir=Math.min(1,p.stir+1/STOMPS*(groove?1.15:1));say(p,'stomp',{side,n:p.count,groove});if(p.stir>=.999){p.full=.9;say(p,'swirl')}return true}
function quit(p){if(p.mode==='stomp'||p.mode==='dance'||p.mode==='build'){p.mode='walk';p.at=null;p.patch=null;p.dance=null;return true}return false}
// ---------- Upside-down dinner ----------
// shrimp whirl around under his head. swing: where his beak is, from -1 to 1. Moving it sideways catches more
const SWING=.46;
function scoop(p){p.mode='scoop';p.swing=0;p.sv=0;p.eat=0;p.time=9.5;p.shrimp=Array.from({length:SHRIMP},(_,i)=>({a:i/SHRIMP*6.283+hash(i,p.meals)*1.5,r:.14+hash(i+9,p.meals)*.40,z:hash(i,3+p.meals),w:(1.5+hash(i,8)*1.2)*(i%3?1:1),got:0,p:hash(i,5)*6}));say(p,'down')}
function sweep(p,inp,dt){p.time-=dt;const auto=Math.abs(inp.x)<.1?Math.sin(p.time*1.6)*.35:0;p.sv+=((inp.x+auto)*4.2-p.sv)*Math.min(1,dt*7);p.swing=clamp(p.swing+p.sv*dt,-1,1);if(Math.abs(p.swing)>=1)p.sv*=.3;const age=9.5-p.time;
 for(const s of p.shrimp){if(s.got){s.got+=dt;continue}s.a+=s.w*dt;const r=s.r*(1+.22*Math.sin(p.t*1.7+s.p));s.x=Math.cos(s.a)*r;s.y=Math.sin(s.a)*r*.62;if(age>.9&&Math.hypot(s.x-p.swing*SWING,s.y)<.135){s.got=.001;p.eat++;say(p,'shrimp',{n:p.eat})}}
 if(p.eat>=SHRIMP||p.time<=0){const n=p.eat,was=p.pink;p.pink=Math.min(1,p.pink+.10+n*.0155);p.meals++;p.mode='walk';p.at=null;if(p.patch)p.patch.rest=45;p.patch=null;p.shrimp=null;say(p,'fed',{n});if(was<1&&p.pink>=1)say(p,'pink')}}
// ---------- The flock's dance: watch, then copy ----------
const MOVES=['L','R','look','wings'],ROUNDS=[2,3,4],BEAT=.95;
function startDance(p,rnd){if(p.mode!=='walk')return false;stop(p);p.mode='dance';const a=Math.atan2(p.x-FLOCK.x,p.y-FLOCK.y);p.at={x:FLOCK.x+Math.sin(a)*4.6,y:FLOCK.y+Math.cos(a)*4.6,h:norm(a/D+180)};p.dance={round:0,seq:pattern(ROUNDS[0],rnd),phase:'wait',t:1.1,i:0,rnd};say(p,'dance');return true}
function pattern(n,rnd){const l=[];while(l.length<n){const m=MOVES[Math.floor(rnd()*4)];if(m!==l[l.length-1])l.push(m)}return l}
function move(p,m){if(m==='L'||m==='R')p.lift[m]=1;else p[m]=1}
function dancing(p,dt){const d=p.dance;d.t-=dt;if(d.t>0)return;if(d.phase==='wait'){d.phase='watch';d.i=0;d.t=0}
 if(d.phase==='watch'){if(d.i<d.seq.length){say(p,'show',{m:d.seq[d.i]});d.i++;d.t=BEAT}else{d.phase='copy';d.i=0;d.t=0;say(p,'turn')}}
 else if(d.phase==='oops'){d.phase='watch';d.i=0;d.t=.2}
 else if(d.phase==='cheer'){d.round++;if(d.round>=ROUNDS.length){p.mode='walk';p.at=null;p.dance=null;say(p,'danced')}else{d.seq=pattern(ROUNDS[d.round],d.rnd);d.phase='wait';d.t=1;say(p,'round',{n:d.round+1})}}}
function copy(p,m){const d=p.dance;if(p.mode!=='dance'||d.phase!=='copy')return false;move(p,m);if(d.seq[d.i]===m){d.i++;say(p,'right',{m,n:d.i});if(d.i>=d.seq.length){d.phase='cheer';d.t=2.1;say(p,'cheer')}return true}d.phase='oops';d.t=1.3;say(p,'wrong');return false}
// ---------- The nest: a little volcano of mud ----------
const LOADS=10,TALL=.42; // meters: about 16 inches
function startBuild(p,world){if(p.mode!=='walk'||Math.hypot(p.x-NEST.x,p.y-NEST.y)>5)return false;stop(p);const a=Math.atan2(p.x-NEST.x,p.y-NEST.y)||0;p.mode='build';p.at={x:NEST.x+Math.sin(a)*.98,y:NEST.y+Math.cos(a)*.98,h:norm(a/D+180)};say(p,'build');return true}
function mud(p,world){if(p.mode!=='build'||p.reach>0||world.nest.mud>=LOADS)return false;p.reach=.95;say(p,'reach');return true}
function drop(p,world){const n=world.nest;if(p.mode!=='build')return;n.mud++;say(p,'plop',{n:n.mud});if(n.mud>=LOADS){n.egg=-3.4;say(p,'built')}}
const DAYS=28,SITS=12;
function brood(p,world){if(p.mode!=='build'||!(world.nest.egg>0))return false;p.mode='sit';p.day=0;p.at={x:NEST.x,y:NEST.y,h:p.h};say(p,'sit');return true}
function sitting(p,dt,world){const o=Math.floor(p.day);p.day+=dt*DAYS/SITS;if(Math.floor(p.day)!==o&&p.day<=DAYS)say(p,'day',{n:Math.floor(p.day)});if(p.day>=DAYS+1.5){p.mode='walk';const a=(p.h+180)*D;p.at=null;p.x=NEST.x+Math.sin(a)*1.05;p.y=NEST.y+Math.cos(a)*1.05;world.nest.chick=.001;say(p,'hatch')}}
const world=()=>({patches:patches(),nest:{mud:0,egg:0,chick:0}});
// the egg comes a few moments after the nest is finished
function wait(p,w,dt){const n=w.nest;if(n.egg<0){n.egg+=dt;if(n.egg>=0){n.egg=1;say(p,'egg')}}if(n.chick>0)n.chick+=dt}
const api={D,REACH,NEST,FLOCK,FLATS,PATCHES,SHRIMP,STOMPS,SWING,LOADS,TALL,DAYS,SITS,MOVES,ROUNDS,BEAT,make,world,step,wait,near,ground,startStomp,foot,quit,startDance,copy,startBuild,mud,brood,clamp,mix,wrap,norm,ss,bumps,hash};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FLAMSIM=api;
})(typeof window!=='undefined'?window:globalThis);
