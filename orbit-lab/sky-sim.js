// Sky Lab flying. The feel comes from Skyward by Arjune Mirchandani (MIT license, see SKYWARD-LICENSE.txt):
// its engine, its trade of speed for height, its banked turns, its takeoff run and its landing score.
// Skyward's islands are 14 km wide and our cities about 2 km, so its speeds are scaled down here, and nothing ever crashes.
// Works in a page (window.SKYSIM) and in node. x is east, y is north, z is up, in meters. h is the compass heading in degrees.
(function(root){
'use strict';
const D=Math.PI/180,K=.22,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>((a+180)%360+360)%360-180,norm=a=>(a%360+360)%360;
const MAX=340*K,CRUISE=60,SLOW=17,LIFT=95*K,GRAVITY=145*K,THRUST=.55,COAST=.2,TURN=1.02,BANK=50*D,CLIMB=34*D,CEIL=430,FLOATS=2.2; // FLOATS: from the middle of the plane down to the water
const make=o=>Object.assign({x:0,y:0,z:FLOATS,h:0,pitch:0,roll:0,v:0,thr:0,vz:0,wet:true,hop:0,trick:null,t:0,air:0,events:[]},o);
const say=(p,k,o)=>p.events.push({k,...o});
const noise=t=>Math.sin(t*1.7)*.5+Math.sin(t*2.9+1.3)*.3+Math.sin(t*5.3+.7)*.2;
const nose=(p,d,s=0)=>[p.x+Math.sin(p.h*D)*d+Math.cos(p.h*D)*s,p.y+Math.cos(p.h*D)*d-Math.sin(p.h*D)*s];

// what is in the way at a spot in the air? env.land gives the height of the ground, or -1 over water
const hit=(env,x,y,z)=>{const g=env.land(x,y);return g>=0&&z<g+2.4||env.solid(x,y,z)};
// looks a little way ahead along the path
function ahead(p,env){const sec=1.5*(CRUISE+Math.max(0,p.v-CRUISE)*.6)/Math.max(CRUISE,p.v),n=Math.max(6,Math.ceil(p.v*sec/15)),vz=Math.sin(p.pitch)*p.v;for(let i=1;i<=n;i++){const d=p.v*sec*i/n,[x,y]=nose(p,d);if(hit(env,x,y,p.z+vz*sec*i/n))return i/n}return 0}

// inp: x is roll (right is +), y is climb (up is +), both from -1 to 1. help: the plane pulls up by itself before it bumps into something
function step(p,inp,env,dt,help=true){const n=p.wet?1:Math.max(1,Math.ceil(p.v*dt/3));for(let i=0;i<n;i++)small(p,inp,env,dt/n,help);return p} // in a fast dive, many small steps, so she can't jump through a wall
function small(p,inp,env,dt,help){
 p.t+=dt;const sea=env.sea?env.sea(p.x,p.y):0;if(p.wet)return onWater(p,inp,env,dt,sea);p.air+=dt;
 let ix=clamp(inp.x,-1,1),iy=clamp(inp.y,-1,1);
 // bumped into something: up and over, like a balloon
 if(p.hop){p.v+=(9-p.v)*Math.min(1,dt*5);p.roll*=Math.exp(-dt*5);p.pitch+=(16*D-p.pitch)*Math.min(1,dt*4);p.z+=30*dt;p.x+=Math.sin(p.h*D)*p.v*dt;p.y+=Math.cos(p.h*D)*p.v*dt;p.hop=Math.max(p.hop,env.top(...nose(p,6))+9);p.vz=30;if(p.z>=p.hop){p.hop=0;p.v=30}return p}
 // tricks fly themselves
 if(p.trick){const T=p.trick,L=T.k==='loop'?4:1.7;T.t+=dt;const k=clamp(T.t/L,0,1);if(T.k==='loop'){p.pitch=k*2*Math.PI;p.roll*=Math.exp(-dt*6);p.v+=(44-p.v)*dt*2}else{p.roll=T.side*k*2*Math.PI;p.pitch*=Math.exp(-dt*4)}if(k>=1){p.trick=null;p.pitch=0;p.roll=0;say(p,'trick',{kind:T.k})}}
 else{
  // too far from the city: turn back
  const [cx,cy]=env.mid,far=Math.hypot(p.x-cx,p.y-cy);if(far>env.reach){const d=wrap(Math.atan2(cx-p.x,cy-p.y)/D-p.h);ix=Math.abs(d)>20?Math.sign(d)*.9:d/25;if(!p.away){p.away=true;say(p,'home')}}else if(far<env.reach-120)p.away=false;
  const near=help&&ahead(p,env);p.warn=near>0;if(near)iy=Math.max(iy,1);
  const auth=clamp(p.v/(130*K),.35,1);let want=iy>=0?iy*CLIMB:iy*CLIMB*.9;
  want=Math.min(want,clamp((p.v-13)/9,.0,1)*CLIMB);if(p.z>CEIL-60)want=Math.min(want,clamp((CEIL-p.z)/60,-.3,1)*CLIMB);
  if(!env.dry(p.x,p.y)&&p.z<sea+Math.max(16,-p.vz)&&want<0)want*=clamp((p.z-sea-FLOATS)/Math.max(14,-p.vz*.8),.16,1); // the air cushion above the water, thicker in a fast dive
  p.roll+=(ix*BANK-p.roll)*(1-Math.exp(-dt*3.4*auth));p.pitch+=(want-p.pitch)*(1-Math.exp(-dt*(near?5:2.6)*auth));
  p.h=norm(p.h+Math.sin(p.roll)*TURN*auth*dt/D);}
 // engine, drag, and trading speed for height
 // There is no top speed: with the lever up, almost nothing holds her back in a dive, so she gets faster all the way down. Only the height of the sky limits it.
 if(!p.trick){const extra=Math.max(0,p.v-CRUISE);let push=(SLOW+p.thr*(CRUISE-SLOW)-p.v+extra)*THRUST-extra*COAST;if(push<0)push*=mix(1,mix(.85,.05,p.thr),clamp((-p.pitch/D-8)/16,0,1));p.v=Math.max(12,p.v+push*dt-Math.sin(p.pitch)*GRAVITY*dt)}
 // with the engine almost off she glides down, softly at the end
 const low=clamp((p.z-sea-FLOATS)/14,0,1),glide=p.trick?0:clamp(1-p.thr/.18,0,1)*mix(1.1,4.2,low),gust=p.trick?0:noise(p.t)*.5*(env.bumpy||0);
 const c=Math.cos(p.pitch)*p.v;p.vz=Math.sin(p.pitch)*p.v-glide+gust;const w=env.wind||[0,0];p.x+=(Math.sin(p.h*D)*c+w[0])*dt;p.y+=(Math.cos(p.h*D)*c+w[1])*dt;p.z+=p.vz*dt;
 // touching something
 const g=env.land(p.x,p.y),r=Math.cos(p.roll)*4.6,l=nose(p,0,-r),q=nose(p,0,r),e=Math.sin(p.roll)*4.6;
 if(g>=0&&p.z<g+2.6||env.solid(p.x,p.y,p.z)||env.solid(...nose(p,3.6),p.z)||env.solid(...l,p.z+e)||env.solid(...q,p.z-e)){p.trick=null;p.hop=Math.max(p.z+14,env.top(p.x,p.y)+9,env.top(...nose(p,8))+9);say(p,'boing',{land:g>=0&&p.z<g+3});return p}
 if(g<0&&p.z<=sea+FLOATS){const down=-p.vz;p.trick=null;if(down>9||p.v>58){p.z=sea+FLOATS+.4;p.pitch=9*D;p.v*=.86;say(p,'skip',{down});return p}
  p.wet=true;p.z=sea+FLOATS;p.pitch=0;say(p,'land',judge(p,env,down));p.air=0}
 return p}

function onWater(p,inp,env,dt,sea){
 // Skyward's takeoff run: she gathers speed slowly, so it takes a good stretch of water
 const drag=(p.thr<.15?14:5)*K+(p.thr<.15&&p.v<9?1.2:0);p.v=Math.max(0,p.v+(p.thr*MAX-p.v)*.085*dt-(p.v>.01||p.thr>.1?drag*dt*(p.thr>.15?.5:1):0));
 const turn=clamp(inp.x,-1,1)*(p.v<1.5?26:mix(40,20,clamp(p.v/LIFT,0,1)));p.h=norm(p.h+turn*dt);p.roll+=(clamp(inp.x,-1,1)*5*D*clamp(p.v/8,0,1)-p.roll)*Math.min(1,dt*4);p.pitch+=((p.v>4?clamp(p.v/LIFT,0,1)*4.5*D:0)-p.pitch)*Math.min(1,dt*3);
 const go=p.v*dt,[x,y]=nose(p,go),[a,b]=nose(p,go+6);
 if(env.land(a,b)>=0||env.solid(a,b,2.5)||env.solid(a,b,5)){if(p.v>3||!p.shore)say(p,'shore');p.shore=true;p.v=0;p.thr=Math.min(p.thr,.0)}else{p.x=x;p.y=y;if(p.v>2)p.shore=false}
 p.z+=(sea+FLOATS-p.z)*Math.min(1,dt*8);p.vz=0;
 if(p.v>LIFT&&(inp.y>.15||p.v>LIFT*1.55)){p.wet=false;p.pitch=8*D;p.z+=.5;p.air=0;say(p,'takeoff')}
 return p}

// ---------- The landing score, from Skyward: how soft, how close to the middle, how straight, and how near the start of the lane ----------
const taper=(v,good,bad)=>clamp(1-(v-good)/(bad-good),0,1);
function judge(p,env,down){const L=env.lane;let u=0,v=1e9,d=180;if(L){const a=L.h*D,dx=p.x-L.x,dy=p.y-L.y;u=dx*Math.sin(a)+dy*Math.cos(a);v=dx*Math.cos(a)-dy*Math.sin(a);const q=Math.abs(wrap(p.h-L.h));d=Math.min(q,180-q);if(q>90)u=-u}
 const inLane=!!L&&Math.abs(u)<L.len/2&&Math.abs(v)<L.wide/2,from=L?u+L.len/2:0,score=Math.round(40*taper(down,1.6,8)+(inLane?20*taper(Math.abs(v),3,L.wide/2)+20*taper(d,4,30)+20*taper(from,L.len*.45,L.len):0));
 return{down,inLane,score:inLane?score:Math.round(score*1.2)}}

// ---------- Rings ----------
// did the plane fly through the ring between the last moment and this one? r: {x,y,z,h,r}. Gives 1 through, -1 past it, 0 not yet
function crossed(a,b,r){const n=[Math.sin(r.h*D),Math.cos(r.h*D)],s=p=>(p.x-r.x)*n[0]+(p.y-r.y)*n[1],p=s(a),q=s(b);if(p>0||q<=0)return 0;const t=p/(p-q),x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),z=mix(a.z,b.z,t),side=(x-r.x)*n[1]-(y-r.y)*n[0],off=Math.hypot(side,z-r.z);return off<=r.r?1:off<220?-1:0}
// steers toward a spot. Used for the helper, for the autopilot, and by the robot that checks every tour
function pilot(p,g,k=1){const n=[Math.sin(g.h*D),Math.cos(g.h*D)],d=Math.hypot(g.x-p.x,g.y-p.y),along=(g.x-p.x)*n[0]+(g.y-p.y)*n[1],lead=g.h===undefined?0:clamp(d*.45,0,130)*(along>0?1:-.6),tx=g.x-n[0]*lead||g.x,ty=g.y-n[1]*lead||g.y,q=Math.hypot(tx-p.x,ty-p.y),to=Math.atan2(tx-p.x,ty-p.y)/D,off=wrap(to-p.h);return{x:clamp(off/28,-1,1)*k,y:clamp(Math.atan2(g.z-p.z,Math.max(18,q*.8+lead*.5))/CLIMB*1.25,-1,1)*k,off,d}}
// the way down: follows the middle line of the landing lane, in whichever direction is closer
function approach(p,L){const f=Math.abs(wrap(p.h-L.h))<90?L.h:norm(L.h+180),a=f*D,dx=p.x-L.x,dy=p.y-L.y,u=dx*Math.sin(a)+dy*Math.cos(a),at=Math.max(u+90,-L.len*.35),far=u>L.len*.45||u<-L.len*2.2;if(far&&u>0){const b=norm(f+180);return{x:L.x,y:L.y,z:30,h:b,far:true}}return{x:L.x+Math.sin(a)*at,y:L.y+Math.cos(a)*at,z:u<-L.len*.5?24:4,h:f}}
const api={make,approach,CRUISE,step,judge,crossed,pilot,hit,nose,clamp,mix,wrap,norm,D,MAX,SLOW,LIFT,CEIL,FLOATS,BANK,CLIMB};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SKYSIM=api;
})(typeof window!=='undefined'?window:globalThis);
