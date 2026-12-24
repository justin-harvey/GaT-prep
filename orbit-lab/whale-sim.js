// Be the Whale: how a humpback swims, breathes, jumps, gulps krill and blows a net of bubbles.
// Works in a page (window.WHALESIM) and in node. x is east, y is north, z is up, in meters. The top of the sea is z = 0. h is the compass heading in degrees.
(function(root){
'use strict';
const D=Math.PI/180,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>((a+180)%360+360)%360-180,norm=a=>(a%360+360)%360,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// LONG: his length. TOP: how deep his middle is when his back is out of the water. AIR: how many seconds a full breath lasts in the game. It stands for MINUTES whale minutes.
const LONG=15,TOP=-.75,SLOW=1.4,FAST=9.6,STEEP=62*D,TURN=27,LEAP=5.2,GRAVITY=8,AIR=85,MINUTES=10,BREATH=.24,ROOM=2.7;
const make=o=>Object.assign({x:0,y:0,z:-9,h:0,pitch:0,roll:0,v:2.5,thr:.3,vz:0,t:0,air:1,under:0,top:false,fly:null,gulp:null,net:null,rest:0,breath:0,need:false,events:[]},o);
const say=(p,k,o)=>p.events.push({k,...o});
const nose=(p,d)=>[p.x+Math.sin(p.h*D)*Math.cos(p.pitch)*d,p.y+Math.cos(p.h*D)*Math.cos(p.pitch)*d,p.z+Math.sin(p.pitch)*d];

// ---------- The bay ----------
// islands and rocks: {x,y,r}. Big stones on the sea floor: {x,y,r,h}. One stone arch: {x,y,turn,r,t}
const BAY={reach:235,deep:[70,-40,61],land:[{id:'a',x:-70,y:335,r:165},{id:'b',x:-330,y:20,r:130},{id:'c',x:185,y:150,r:19,rock:1},{id:'d',x:214,y:128,r:11,rock:1}],arch:{x:-52,y:-92,turn:35,r:17,t:4.4},anchor:{x:70,y:-40},
 stones:[[20,40,9,7],[-20,-150,11,8],[120,40,12,10],[150,-90,10,9],[-90,70,8,6],[-120,-60,9,8],[40,-120,8,6],[105,-10,6,5],[0,-40,7,5],[60,95,9,7],[-60,20,6,4],[170,20,9,8],[-150,-120,10,8],[90,-150,10,7]].map(([x,y,r,h])=>({x,y,r,h}))};
const hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},bumps=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
// how high the sea floor is (below zero), without the big stones
function ground(x,y){const[a,b,d]=BAY.deep,q=Math.hypot(x-a,y-b),r=ss(14,215,q);let z=-(d-37*Math.pow(r,.8))+(bumps(x*.021+9,y*.021)-.5)*11*r+(bumps(x*.075,y*.075+4)-.5)*2.6*ss(8,40,q);
 for(const l of BAY.land){const e=Math.hypot(x-l.x,y-l.y)-l.r*.95;if(e<160)z=Math.max(z,-(.6+Math.max(0,e)*(l.rock?1.5:.36))+(e<0?-e*.25:0)+(bumps(x*.05,y*.05)-.5)*Math.min(5,Math.max(0,e)*.09))}return Math.min(z,9)}
function floor(x,y){let z=ground(x,y);for(const s of BAY.stones){const q=Math.hypot(x-s.x,y-s.y)/s.r;if(q<1)z=Math.max(z,ground(s.x,s.y)+s.h*Math.sqrt(1-q*q))}return z}
// how close a spot is to the middle of the stone arch: [distance, push]
const archAt=()=>{const A=BAY.arch;return{...A,z:ground(A.x,A.y)-1}};
function arch(x,y,z){const A=archAt(),c=Math.cos(A.turn*D),n=Math.sin(A.turn*D),dx=x-A.x,dy=y-A.y,u=dx*c+dy*n,w=-dx*n+dy*c,v=Math.max(0,z-A.z),q=Math.hypot(u,v)||1,cu=u/q*A.r,cv=v/q*A.r,a=u-cu,b=z-A.z-cv,d=Math.hypot(a,b,w)||.01;return{d:d-A.t,x:(a*c-w*n)/d,y:(a*n+w*c)/d,z:b/d,through:Math.abs(w)<2&&q<A.r-A.t+1}}
const env={mid:[0,0],reach:BAY.reach,floor,arch,wave:()=>0};

// ---------- One moment ----------
// inp: x is turn (right is +), y is climb (up is +), both from -1 to 1. krill: the clouds, so a gulp can aim itself
function step(p,inp,env,dt,krill=[]){
 p.t+=dt;p.rest=Math.max(0,p.rest-dt);if(p.gulp){p.gulp.t+=dt;if(p.gulp.t>3.4)p.gulp=null}
 if(p.fly)return leap(p,inp,env,dt);if(p.net)return circle(p,env,dt);
 let ix=clamp(inp.x,-1,1),iy=clamp(inp.y,-1,1),thr=p.thr;const wave=env.wave(p.x,p.y),top=TOP+wave*.7;
 // air: it runs down under the water. When it's almost gone he heads up by himself, so nothing can go wrong
 if(!p.top){p.under+=dt;p.air=Math.max(0,p.air-dt/AIR);if(!p.need&&p.air*AIR<5-p.z/3.6){p.need=p.hold=true;say(p,'need')}}if(p.need){iy=1;thr=.55}else if(p.hold){iy=Math.max(iy,0);if(p.air>.6)p.hold=false} // the deeper he is, the sooner he starts up. Then he stays for a few good breaths
 const g=p.gulp&&p.gulp.t<1.2?p.gulp:null;
 if(g&&g.c){const c=g.c,[a,b,e]=[c.x-p.x,c.y-p.y,c.z-p.z],q=Math.hypot(a,b);ix=clamp(wrap(Math.atan2(a,b)/D-p.h)/16,-1,1);iy=clamp(Math.atan2(e,Math.max(4,q))/STEEP*1.3,-1,1)}
 // too far from the bay, or into the shallows: turn back
 const[cx,cy]=env.mid,far=Math.hypot(p.x-cx,p.y-cy);if(far>env.reach){const d=wrap(Math.atan2(cx-p.x,cy-p.y)/D-p.h);ix=Math.abs(d)>15?Math.sign(d):d/20;if(!p.away){p.away=true;say(p,'home')}}else if(far<env.reach-25)p.away=false;
 const look=a=>env.floor(p.x+Math.sin((p.h+a)*D)*19,p.y+Math.cos((p.h+a)*D)*19);if(look(0)>-7.5){const l=look(-55),r=look(55);ix=l<r?-1:1;if(!p.shy){p.shy=true;say(p,'shore')}}else if(look(0)<-10)p.shy=false;
 // the tail pushes. Swimming up, his own floating helps, and a gulp is a short sprint
 const goal=SLOW+thr*(FAST-SLOW)+Math.max(0,Math.sin(p.pitch))*2.6*ss(.4,.9,thr)+(g?4.5*ss(1.2,.6,g.t):0);p.v+=(goal-p.v)*(g?2.2:.62)*dt;p.v=Math.max(.6,p.v);
 let want=iy*STEEP;const rush=!p.need&&(p.v*Math.sin(p.pitch)>LEAP-.4||iy>.45&&thr>.62&&p.pitch>24*D);
 if(want>0&&!rush)want=Math.min(want,Math.max(7*D*(p.top?0:1),clamp((top-p.z)/9,0,1)*STEEP)); // slow down gently under the surface
 const f0=env.floor(p.x,p.y),ahead=Math.max(f0,...[6,13,20].map(d=>env.floor(p.x+Math.sin(p.h*D)*d,p.y+Math.cos(p.h*D)*d))),low=ahead+ROOM+1;if(p.z<low+9){const m=clamp((p.z-low)/9,-.5,1);want=Math.max(want,-STEEP*Math.max(0,m)+(m<0?-m*60*D:0))}
 p.pitch+=(want-p.pitch)*(1-Math.exp(-dt*(p.top&&want<0?2.1:1.7)));p.roll+=(ix*30*D-p.roll)*(1-Math.exp(-dt*2));if(Math.abs(p.roll)>Math.PI)p.roll-=Math.sign(p.roll)*2*Math.PI;
 p.turn=(p.turn||0)+(ix-(p.turn||0))*(1-Math.exp(-dt*2.6));p.h=norm(p.h+p.turn*TURN*(.62+.38*clamp(p.v/6,0,1))*(g?1.7:1)*dt);
 const c=Math.cos(p.pitch)*p.v;p.vz=Math.sin(p.pitch)*p.v;const ox=p.x,oy=p.y;p.x+=Math.sin(p.h*D)*c*dt;p.y+=Math.cos(p.h*D)*c*dt;p.z+=p.vz*dt;if(env.floor(p.x,p.y)>-6.5&&env.floor(p.x,p.y)>env.floor(ox,oy)){p.x=ox;p.y=oy;p.v*=1-Math.min(.5,dt*2)}
 // stone
 const f=env.floor(p.x,p.y)+ROOM;if(p.z<f){p.z+=(f-p.z)*Math.min(1,dt*6);if(p.pitch<0)p.pitch*=1-Math.min(1,dt*3);p.z=Math.max(p.z,Math.min(f-1.3,TOP-.3))}if(env.floor(p.x,p.y)>-5.5){let bx=0,by=0,m=9;for(let i=0;i<12;i++){const a=i*30*D,z=env.floor(p.x+Math.sin(a)*8,p.y+Math.cos(a)*8);if(z<m){m=z;bx=Math.sin(a);by=Math.cos(a)}}p.x+=bx*6*dt;p.y+=by*6*dt}
 if(env.arch){const a=env.arch(p.x,p.y,p.z);if(a.d<2.4){const k=(2.4-a.d)*Math.min(1,dt*7);p.x+=a.x*k;p.y+=a.y*k;p.z+=a.z*k}if(a.through&&!p.arched){p.arched=true;say(p,'arch')}else if(!a.through&&a.d>14)p.arched=false}
 // the surface
 if(p.z>=top){if(p.vz>LEAP&&p.pitch>26*D){const k=clamp((p.vz-LEAP)/4.6,0,1);p.fly={t:0,k,vu:mix(7.4,11.8,k),hv:p.v*Math.cos(p.pitch)*.55+1.6,p0:p.pitch,side:inp.x<-.1?-1:1,peak:0};p.fly.T=2*p.fly.vu/GRAVITY;p.top=false;p.need=false;p.air=Math.min(1,p.air+BREATH);say(p,'leap',{k:'leap',size:k});return p}
  if(!p.top){p.top=true;p.breath=.12;p.first=clamp(p.under/28,.25,1);p.calls=0}p.z=top;if(p.pitch>0)p.pitch*=1-Math.min(1,dt*3)}
 else if(p.top){if(want<-6*D&&p.pitch<-3*D||p.z<top-1.1){p.top=false;p.under=0;p.need=false;say(p,'dive')}else p.z+=(top-p.z)*Math.min(1,dt*4)}
 if(p.top){p.need=false;p.breath-=dt;if(p.breath<=0){const big=p.calls===0?p.first:p.air<.99?.55:.3;p.calls++;p.breath=p.air<.99?1.75:5.5;p.air=Math.min(1,p.air+BREATH);say(p,'blow',{big,full:p.air>=.99})}}
 return p}
// out of the water: up like a rocket, a slow roll, and down on his back
function leap(p,inp,env,dt){const F=p.fly;F.t+=dt;const k=clamp(F.t/F.T,0,1.2);p.vz=F.vu-GRAVITY*F.t;p.z+=p.vz*dt;p.x+=Math.sin(p.h*D)*F.hv*dt;p.y+=Math.cos(p.h*D)*F.hv*dt;p.pitch=mix(Math.max(F.p0,58*D),-24*D,ss(.12,1,k));p.roll=F.side*ss(.15,1.05,k)*150*D*(.45+.55*F.k);F.peak=Math.max(F.peak,p.z);
 if(p.vz<0&&p.z<TOP-.2){p.fly=null;p.v=3.6;p.under=0;say(p,'crash',{size:F.k,peak:F.peak})}return p}

// ---------- Krill ----------
// c: {x,y,z,r,n,net}. n: how much is left, from 0 to 1. net: seconds the ring of bubbles still holds them
const FOOD=9,far2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function spot(env,rnd,others,p){for(let i=0;i<80;i++){const a=rnd()*6.283,d=30+Math.sqrt(rnd())*175,x=env.mid[0]+Math.sin(a)*d,y=env.mid[1]+Math.cos(a)*d,f=env.floor(x,y);if(f>-21||others.some(o=>far2(o,{x,y})<46)||p&&far2(p,{x,y})<60||env.arch&&env.arch(x,y,f+12).d<12)continue;return{x,y,z:clamp(-9-rnd()*28,f+8,-9)}}return{x:40,y:20,z:-20}}
function krill(env,rnd=Math.random,near=null){const l=[];if(near)l.push(cloud(near,rnd));while(l.length<FOOD)l.push(cloud(spot(env,rnd,l,near),rnd));return l}
const cloud=(q,rnd)=>({...q,r:5.2+rnd()*1.3,n:1,net:0,gone:0,grow:1,suck:0,s:rnd()*9,ox:q.x,oy:q.y,oz:q.z});
function feed(p,l,env,dt,rnd=Math.random){
 const g=p.gulp,m=nose(p,LONG*.40);for(const c of l){
  if(c.gone>0){c.gone-=dt;if(c.gone<=0){Object.assign(c,cloud(spot(env,rnd,l.filter(o=>o!==c),p),rnd),{grow:0})}continue}c.grow=Math.min(1,c.grow+dt*.5);c.suck=Math.max(0,c.suck-dt*1.6);
  // they drift, and shuffle away from a whale who comes close. Bubbles stop them, and they bunch up
  const t=p.t+c.s*7,q=Math.hypot(c.x-m[0],c.y-m[1],c.z-m[2]);if(c.net>0){c.net-=dt;c.tight=Math.min(1,(c.tight||0)+dt*.5)}else{c.tight=Math.max(0,(c.tight||0)-dt*.25);const flee=ss(17,6,q)*1.5;c.x+=(Math.sin(t*.13)*.5+(c.x-m[0])/(q||1)*flee)*dt;c.y+=(Math.cos(t*.11)*.5+(c.y-m[1])/(q||1)*flee)*dt;c.z+=(Math.sin(t*.21)*.35+(c.z-m[2])/(q||1)*flee*.5)*dt;const e=Math.hypot(c.x-c.ox,c.y-c.oy);if(e>24){c.x+=(c.ox-c.x)/e*dt*2;c.y+=(c.oy-c.y)/e*dt*2}c.z=clamp(c.z,env.floor(c.x,c.y)+6,-6)}
  if(g&&!g.ate&&g.t>.3&&g.t<1.35&&q<size(c)+3.4){const all=c.net>0||c.tight>.6,bite=Math.min(c.n,all?1:.34);c.n-=bite;c.suck=1;g.ate={n:all?3:1,net:all};say(p,'yum',g.ate);if(c.n<.12){c.n=0;c.gone=14;c.net=0;c.tight=0}}}
 if(g&&!g.told&&g.t>1.4){g.told=true;if(!g.ate)say(p,'miss')}}
const size=c=>c.r*(1-.42*(c.tight||0))*(.55+.45*c.n);
const near=(p,l,max=1e9)=>{let b=null,d=max;for(const c of l){if(c.gone>0)continue;const q=Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z);if(q<d){d=q;b=c}}return b&&{c:b,d}};
// a big open-mouthed lunge. It aims itself at krill that are close and in front of him
function gulp(p,l){if(p.gulp||p.fly||p.net)return false;const n=near(p,l,30);let c=null;if(n){const off=Math.abs(wrap(Math.atan2(n.c.x-p.x,n.c.y-p.y)/D-p.h));if(off<75||n.d<11)c=n.c}p.gulp={t:0,c};say(p,'open');return true}
// swims a ring around the nearest krill, rising and blowing bubbles, and ends facing the middle
const LOOP=8.6,REACH=48;
function blowNet(p,l,env){if(p.net||p.fly||p.gulp)return'busy';const n=near(p,l,REACH);if(!n)return'far';if(p.air<.2)return'air';const c=n.c,a=Math.atan2(p.x-c.x,p.y-c.y),side=wrap(p.h-(a/D+90)),dir=Math.abs(side)<90?1:-1;p.net={c,t:0,a,dir,from:[p.x,p.y,p.z],r:15.5,z0:clamp(c.z-9,env.floor(c.x,c.y)+4.5,c.z),h0:p.h,p0:p.pitch};c.net=LOOP+3;say(p,'net');return'ok'}
function circle(p,env,dt){const N=p.net,c=N.c;N.t+=dt;p.air=Math.max(.06,p.air-dt/AIR);p.under+=dt;p.top=false;const k=clamp(N.t/LOOP,0,1),a=N.a+N.dir*(k*k*(3-2*k)*.35+k*.65)*2*Math.PI*1.12,r=N.r,o=[p.x,p.y,p.z];let tx=c.x+Math.sin(a)*r,ty=c.y+Math.cos(a)*r,tz=mix(N.z0,c.z+1.5,k);tz=Math.max(tz,env.floor(tx,ty)+ROOM);tz=Math.min(tz,-3.2);
 const j=ss(0,2.2,N.t);p.x=mix(N.from[0]+0,tx,j);p.y=mix(N.from[1],ty,j);p.z=mix(N.from[2],tz,j);const dx=p.x-o[0],dy=p.y-o[1],v=Math.hypot(dx,dy)/Math.max(dt,1e-4),end=ss(LOOP-1.3,LOOP,N.t);let h=v>1?Math.atan2(dx,dy)/D:p.h;if(end>0)h=norm(h+wrap(Math.atan2(c.x-p.x,c.y-p.y)/D-h)*end);p.h=norm(p.h+wrap(h-p.h)*Math.min(1,dt*(N.t<2?3:7)));p.pitch+=(Math.atan2(p.z-o[2],Math.hypot(dx,dy)+1e-6)*(1-end)-p.pitch)*Math.min(1,dt*3);p.roll+=(N.dir*.42*(1-end)-p.roll)*Math.min(1,dt*2);p.v=clamp(v,2,13);p.turn=0;
 if(N.t>=LOOP){p.net=null;c.net=22;p.v=3;say(p,'netted',{c})}return p}
const api={LONG,TOP,SLOW,FAST,STEEP,LEAP,AIR,MINUTES,LOOP,REACH,D,BAY,make,step,feed,krill,near,gulp,blowNet,size,env,ground,floor,arch,archAt,nose,clamp,mix,wrap,norm,ss,bumps,hash};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WHALESIM=api;
})(typeof window!=='undefined'?window:globalThis);
