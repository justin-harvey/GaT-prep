// Ocean Lab physics: wind, sails, keel, rudder, currents, and the big winds of the real Earth.
// Works in a page (window.SEA) and in node. Angles are compass degrees: 0 north, 90 east. Speeds inside are m/s, shown in knots.
(function(root){
'use strict';
const R=Math.PI/180,KN=.514444,NM=1852,DAY=86400;
const wrap=a=>((a+180)%360+360)%360-180,norm=a=>(a%360+360)%360,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
const REEF=[1,.62,.34];            // how much sail is up: full, first reef, second reef
const AREA=40,MASS=4200,TOP=88,IN=8; // square meters, kg, boom all the way out and all the way in

// ---------- One sail and one hull ----------
// lift and push of a sail that meets the wind at angle a
const lift=a=>a<=0?0:a<18?1.6*Math.sin(a/18*Math.PI/2):1.6*Math.pow(Math.cos((a-18)/72*Math.PI/2),1.25);
const push=a=>a<=0?.05:.07+1.25*Math.sin(a*R)**2;
function air(W,twa,u){const f=W*Math.cos(twa*R)+u,s=W*Math.sin(twa*R);return{f,s,v:Math.hypot(f,s),a:Math.atan2(s,f)/R}}
function force(W,twa,u,sheet,area){ // forward and sideways push of the wind, in newtons
 const w=air(W,twa,u),A=Math.abs(w.a),boom=Math.min(sheet,A),at=Math.min(90,A-boom),q=.6*w.v*w.v*AREA*area,full=clamp((A-19)/13,0,1),l=lift(at)*full*full*(3-2*full),d=push(at)+.12*(1-full);
 return{w,A,boom,at:A<24?Math.min(at,4):at,go:q*(l*Math.sin(A*R)-d*Math.cos(A*R))-.6*w.v*w.v*2.2*Math.cos(A*R),side:q*(l*Math.cos(A*R)+d*Math.sin(A*R))}}
const drag=u=>{const k=Math.abs(u);return 78*u*k*(1+Math.pow(k/3.75,5))+30*u}; // the hull hits a wall of water at about 7 knots
const best=A=>clamp(A-17,IN,TOP);
const heelOf=side=>62*(1-Math.exp(-Math.abs(side)/5200))*Math.sign(side);

// ---------- Making a boat ----------
function make(o={}){return Object.assign({mode:'bay',x:0,y:0,lat:0,lon:0,h:90,u:0,rud:0,sheet:60,up:0,reef:0,anchor:false,crew:false,helm:'hand',want:90,route:[],tack:0,
 t:12*3600,warp:1,wind:{from:0,kn:10},cur:{to:90,kn:0},gust:1,heel:0,lee:0,side:1,log:0,dist:0,events:[],water:40,seen:0,dr:null,wx:null,fog:0,luff:0,tacks:0,jibes:0,over:0},o)}
const copy=s=>JSON.parse(JSON.stringify(s));
const say=(s,k,v)=>s.events.push({k,v});

// ---------- The winds and currents of the Earth ----------
// a simple picture of the real pattern: [latitude, wind comes from, knots]
const BELT=[[90,60,9],[66,70,11],[56,255,18],[48,248,21],[40,245,17],[35,240,11],[31,150,5],[27,48,10],[23,55,15],[15,62,17],[9,62,11],[5,95,4],[1,135,8],[-9,122,15],[-20,115,15],[-28,105,8],[-32,280,6],[-38,285,15],[-48,278,25],[-60,275,22],[-68,100,11],[-90,120,10]].map(([a,f,k])=>[a,-k*Math.sin(f*R),-k*Math.cos(f*R)]);
function belt(lat){let i=0;while(i<BELT.length-2&&BELT[i+1][0]>lat)i++;const a=BELT[i],b=BELT[i+1],t=clamp((a[0]-lat)/(a[0]-b[0]),0,1),k=t*t*(3-2*t);return[mix(a[1],b[1],k),mix(a[2],b[2],k)]}
function windAt(s){
 if(s.mode==='bay'){const w=s.wx?{from:s.wx.from??s.wind.from,kn:s.wx.kn}:s.wind;return{from:norm(w.from+3*Math.sin(s.t/23)),kn:w.kn*(1+.07*Math.sin(s.t/11)+.05*Math.sin(s.t/4.7))}}
 if(s.wx&&s.t>=s.wx.t0&&s.t<s.wx.t1){const k=clamp(Math.min(s.t-s.wx.t0,s.wx.t1-s.t)/10800,0,1),b=belt(s.lat),f=s.wx.from??norm(Math.atan2(-b[0],-b[1])/R);return{from:f,kn:mix(Math.hypot(...b),s.wx.kn,k)}}
 const d=s.t/DAY,p=s.lon/17,b=belt(s.lat),kn=Math.hypot(...b)*(1+.17*Math.sin(d*1.9+p*5)+.1*Math.sin(d*4.3+s.lat/3));
 return{from:norm(Math.atan2(-b[0],-b[1])/R+11*Math.sin(d*1.3+p*3)+6*Math.sin(d*3.1)),kn}}
const GULF=[[24.5,-81,2.2],[28,-79.6,2.6],[32,-78.5,2.6],[35.5,-74.5,2.4],[38,-67,2],[40,-58,1.6],[42,-48,1.2],[45,-38,.9],[49,-24,.7]];
function curAt(s){
 if(s.mode==='bay')return s.cur;let e=0,n=0;const a=s.lat,o=s.lon,g=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
 e-=.7*g(a,14,8)+.7*g(a,-8,8);e+=.45*g(a,46,8)+.6*g(a,-50,9);
 if(o>-32&&o<-5){n-=.5*g(a,28,9)*g(o,-17,8);e-=.2*g(a,24,7)*g(o,-19,8)}
 if(o>-100&&o<-10)for(let i=0;i<GULF.length-1;i++){const p=GULF[i],q=GULF[i+1],c=Math.cos(a*R),dx=(q[1]-p[1])*c,dy=q[0]-p[0],L=Math.hypot(dx,dy),t=clamp(((o-p[1])*c*dx+(a-p[0])*dy)/(L*L),0,1),far=Math.hypot((o-p[1])*c-dx*t,a-p[0]-dy*t);if(i&&t===0)continue;const k=mix(p[2],q[2],t)*Math.exp(-((far/1.3)**2));e+=k*dx/L;n+=k*dy/L}
 return{to:norm(Math.atan2(e,n)/R),kn:Math.hypot(e,n)}}

// ---------- Swell: long, smooth waves that travel far from the storm that made them ----------
// H is meters from the bottom to the top. The open sea remembers the wind: swell grows in a blow and stays after it.
const G9=9.81,chop=(kn,bay)=>(bay?.62:1)*Math.min(1.7,.05+.0105*Math.pow(kn,1.62)); // short waves made by the wind right here
function swellGoal(s,wind){
 if(s.sw)return{H:s.sw.H,from:s.sw.from??wind.from};
 if(s.mode==='bay')return s.open?{H:clamp(5.6*Math.pow(wind.kn/33,2),.3,6.5),from:wind.from}:{H:.2,from:wind.from}; // islands shelter the bay
 const d=s.t/DAY,a=Math.abs(s.lat),base=mix(1.1,2.7,clamp((a-22)/20,0,1)),far=Math.pow(Math.max(0,Math.sin(d*.92+s.lon/30)),6)*2.9; // every week or so, waves arrive from a faraway storm
 const local=wind.kn>24?5.2*Math.pow(wind.kn/33,2):0;return{H:clamp(Math.max(base+far,local),.4,7),from:wind.kn>24?wind.from:s.lat>0?325:215}}
function swell(s,dt,wind){const g=swellGoal(s,wind),w=s.sea||(s.sea={H:g.H,to:norm(g.from+180),L:60}),rise=g.H>w.H;w.H+=(g.H-w.H)*Math.min(1,dt/(s.mode==='bay'||s.sw?(rise?9:70):(rise?9000:50000)));w.to=norm(w.to+wrap(g.from+180-w.to)*Math.min(1,dt/(s.mode==='bay'?20:6000)));w.L=36+w.H*9;s.waves=w.H+chop(wind.kn,s.mode==='bay')*.9;return w}

// ---------- Distances on the round Earth ----------
function gc(a,b){const p=a.lat*R,q=b.lat*R,d=(b.lon-a.lon)*R,c=Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos(d);return{nm:Math.acos(clamp(c,-1,1))/R*60,to:norm(Math.atan2(Math.sin(d)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(d))/R)}}
function rhumb(a,b){const psi=x=>Math.log(Math.tan(Math.PI/4+clamp(x,-85,85)*R/2)),dl=wrap(b.lon-a.lon)*R,dp=psi(b.lat)-psi(a.lat),to=Math.atan2(dl,dp),dy=(b.lat-a.lat)*R,q=Math.abs(dp)>1e-9?dy/dp:Math.cos(a.lat*R);return{nm:Math.hypot(dy,q*dl)/R*60,to:norm(to/R)}}
// bearing in degrees and distance in meters from the boat to a point
const toward=(s,p)=>s.mode==='bay'?{to:norm(Math.atan2(p.x-s.x,p.y-s.y)/R),m:Math.hypot(p.x-s.x,p.y-s.y)}:(r=>({to:r.to,m:r.nm*NM}))(rhumb(s,p));
function shift(s,e,n){if(s.mode==='bay'){s.x+=e;s.y+=n}else{s.lat=clamp(s.lat+n/NM/60,-80,80);s.lon=wrap(s.lon+e/NM/60/Math.cos(s.lat*R))}}

// ---------- How fast she goes at every angle (a polar) ----------
const cache={};
function steady(W,twa,reef,trim=1){let u=1;for(let i=0;i<400;i++){const w=air(W,twa,u),f=force(W,twa,u,trim?best(Math.abs(w.a)):60,REEF[reef]);const over=spill(f.side);u=Math.max(0,u+(f.go*over-drag(u))/MASS*.35)}return u}
const spill=side=>{const h=Math.abs(heelOf(side));return h>30?clamp(1-(h-30)/26,.25,1):1}; // leaning too far spills wind and slows her down
function polar(kn,twa,reef=0){const A=Math.min(180,Math.abs(wrap(twa))),k=clamp(kn,0,48)/4,i=Math.min(11,Math.floor(k)),j=Math.min(35,Math.floor(A/5)),g=(a,b)=>{const c=a*100+b+reef*1e4;return cache[c]??(cache[c]=steady(a*4*KN,b*5,reef))};
 const x=k-i,y=A/5-j;return mix(mix(g(i,j),g(i+1,j),x),mix(g(i,j+1),g(i+1,j+1),x),y)}

// ---------- Helms ----------
const NOGO=43;                      // closer to the wind than this, the sail only flaps
function steer(s,dt,wind){          // sets s.want for the helms that think
 if(s.helm==='wind'){s.want=norm(wind.from-s.angle);return}
 if(s.helm!=='route')return;const p=s.route[0];if(!p){s.helm='course';return}
 const g=toward(s,p),near=p.r||(s.mode==='bay'?22:12*NM);
 if(g.m<near){s.route.shift();say(s,'mark',p.name||'');s.tack=0;if(!s.route.length){s.helm='course';s.want=s.h}return}
 // aim up-stream so the current doesn't push us off the line
 const c=curAt(s),v=Math.max(1.2,s.u),off=clamp(c.kn*KN*Math.sin((c.to-g.to)*R)/v,-.8,.8),aim=norm(g.to-Math.asin(off)/R+(s.lee||0)*0),rel=wrap(wind.from-aim),lim=s.mode==='bay'?48:52;
 if(Math.abs(rel)>=lim||s.motor||s.row){s.tack=0;s.want=aim;return}
 // up-wind: zigzag. Change sides when the mark is well past the side of the boat, or when we've gone wide.
 const wide=s.mode==='bay'?(p.wide||95):90*NM,offLine=g.m*Math.sin(wrap(g.to-wind.from)*R); // + means the mark is to the right of straight up-wind
 if(!s.tack)s.tack=rel>0?1:-1;       // 1: wind on the right side, so we point left of the wind
 const course=norm(wind.from-s.tack*lim),past=wrap(g.to-course)*s.tack;
 if(past>=88||s.tack===1&&offLine>wide||s.tack===-1&&offLine<-wide)s.tack=-s.tack;
 s.want=norm(wind.from-s.tack*lim);
}

// ---------- One step in time ----------
const SLOW=8;                       // up to this time speed every wave and turn is simulated
function tick(s,dt){
 const wind=windAt(s),c=curAt(s),W=wind.kn*KN;s.tw=wind;s.cw=c;const sw=swell(s,dt,wind),kk=2*Math.PI/sw.L,rel=(sw.to-s.h)*R,slope=sw.H/2*kk*Math.cos(s.sp||0);
 const twa=wrap(wind.from-s.h);if(s.helm!=='route')s.motor=0;steer(s,dt,wind);
 if(s.row){ // the small boat: oars, no sail. It goes where you point it, even into the wind.
  const e=wrap(s.want-s.h),k=s.helm==='hand'?s.rud:clamp(e/18,-1,1);s.yaw=(s.yaw||0)+(k*42-(s.yaw||0))*Math.min(1,dt*4);s.h=norm(s.h+s.yaw*dt);s.u+=((s.anchor?0:2.4*(1-Math.abs(k)*.45))-s.u)*Math.min(1,dt*(s.anchor?2.5:.9));const w=air(W,wrap(wind.from-s.h),s.u);
  Object.assign(s,{heel:s.heel*(1-Math.min(1,dt*2)),over:0,luff:0,at:0,awa:w.a,aws:w.v,twa:wrap(wind.from-s.h),lee:0,surf:0,rudNow:0,boomTo:0});s.boom=(s.boom||0)*(1-Math.min(1,dt*2));move(s,s.u*Math.sin(s.h*R),s.u*Math.cos(s.h*R),dt);return}
 // rudder: water flowing past it turns the boat. A paddle helps when she's almost stopped, so nobody gets stuck.
 let rud=s.rud;if(s.helm!=='hand'){const e=wrap(s.want-s.h);rud=clamp(e/22-(s.yaw||0)/26,-1,1)}
 const flow=Math.max(1.05,Math.min(4,s.u))*7.4;s.yaw=(s.yaw||0)+(rud*flow+slope*26*Math.sin(rel)-(s.yaw||0))*Math.min(1,dt*1.9);s.rudNow=rud;
 if(!s.anchor)s.h=norm(s.h+s.yaw*dt);
 const now=wrap(wind.from-s.h);
 if(Math.sign(now)!==Math.sign(twa)&&s.up>.5&&twa){if(Math.abs(now)<90){s.tacks++;say(s,'tack')}else{const hard=Math.abs(s.boom||0)>38&&wind.kn>14;s.jibes++;say(s,'jibe',hard);if(hard)s.u*=.75}}
 const w=air(W,now,s.u);if(s.crew&&s.up>.5)s.sheet+=clamp(best(Math.abs(w.a))-s.sheet,-34*dt,34*dt);
 s.flapT=s.up>.5&&Math.abs(w.a)<36&&Math.abs(now)<NOGO-5?(s.flapT||0)+dt:0; // pointing at the wind for a while: the flapping sail works like a brake
 const f=force(W,now,s.u,s.sheet,REEF[s.reef]*s.up),side=Math.sign(w.a)||1;
 const hv=heelOf(f.side)*(s.anchor?.3:1),sp=spill(f.side);
 s.u=Math.max(s.anchor?0:-.4,s.u+((s.up>.05?f.go*sp:-.6*w.v*w.v*2.5*Math.cos(w.a*R))-drag(s.u)-(s.flapT>3.5?210*s.u:0))/MASS*dt-G9*slope*Math.cos(rel)*.3*dt);if(s.motor){s.u+=Math.max(0,3-s.u)*Math.min(1,dt*.4);s.flapT=0}s.surf=-slope*Math.cos(rel)*sw.H;if(s.anchor)s.u*=Math.exp(-dt*2);
 s.heel+=(-side*hv-s.heel)*Math.min(1,dt*1.6);s.over=Math.abs(s.heel)>31?Math.min(9,s.over+dt):Math.max(0,s.over-dt*2);
 s.side=side;s.boomTo=-side*f.boom;s.boom=(s.boom||0)+clamp(s.boomTo-(s.boom||0),-150*dt,150*dt);
 s.at=f.at;s.awa=w.a;s.aws=w.v;s.twa=now;s.luff=s.up<.5?0:clamp((9-f.at)/9,0,1);
 s.lee=s.anchor?0:clamp(f.side*s.up/(95*(s.u*s.u+1.1)),0,14);
 const cog=(s.h-side*s.lee)*R,e=s.anchor?0:s.u*Math.sin(cog)+c.kn*KN*Math.sin(c.to*R),n=s.anchor?0:s.u*Math.cos(cog)+c.kn*KN*Math.cos(c.to*R);
 move(s,e,n,dt);
}
function move(s,e,n,dt){
 shift(s,e*dt,n*dt);s.ve=e;s.vn=n;s.sog=Math.hypot(e,n);if(s.sea&&dt<.2){const k=2*Math.PI/s.sea.L;s.sp=((s.sp||0)+(k*(e*Math.sin(s.sea.to*R)+n*Math.cos(s.sea.to*R))-Math.sqrt(G9*k))*dt)%(2*Math.PI)}s.cog=s.sog>.05?norm(Math.atan2(e,n)/R):s.h;s.dist+=s.sog*dt;s.log+=Math.max(0,s.u)*dt;s.t+=dt;
 // dead reckoning only knows the compass and the speed. It can't feel the current or the sideways slip.
 if(s.dr){const q={mode:s.mode,x:s.dr.x,y:s.dr.y,lat:s.dr.lat,lon:s.dr.lon};shift(q,s.u*Math.sin(s.h*R)*dt,s.u*Math.cos(s.h*R)*dt);Object.assign(s.dr,{x:q.x,y:q.y,lat:q.lat,lon:q.lon});s.dr.err+=Math.max(0,s.u)*dt*.07/NM}
 if(s.mode==='ocean'&&!s.anchor)s.water-=dt/DAY;
}
function leap(s,dt){                 // fast time: use the polar, no waves
 const wind=windAt(s),c=curAt(s);s.tw=wind;s.cw=c;swell(s,dt,wind);if(s.helm!=='route')s.motor=0;steer(s,dt,wind);const before=wrap(wind.from-s.h);if(s.helm!=='hand')s.h=norm(s.h+clamp(wrap(s.want-s.h),-60,60));const twa=wrap(wind.from-s.h);if(Math.sign(before)!==Math.sign(twa)&&Math.abs(twa)<90)s.tacks++;
 const goal=Math.max(s.up>.5&&!s.anchor?polar(wind.kn,twa,s.reef):0,s.motor&&!s.anchor?3:0),r=Math.min(1,dt/40);s.u+=(goal-s.u)*r;const W=wind.kn*KN,w=air(W,twa,s.u);if(s.crew||true)s.sheet=best(Math.abs(w.a));
 const f=force(W,twa,s.u,s.sheet,REEF[s.reef]*s.up),side=Math.sign(w.a)||1;s.side=side;s.heel=mix(s.heel,-side*heelOf(f.side),r);s.boom=s.boomTo=-side*f.boom;s.at=f.at;s.awa=w.a;s.aws=w.v;s.twa=twa;s.luff=s.up<.5?0:clamp((9-f.at)/9,0,1);s.yaw=0;s.rudNow=0;s.lee=clamp(f.side*s.up/(95*(s.u*s.u+1.1)),0,14);s.over=Math.abs(s.heel)>31?Math.min(9,s.over+.02):0;
 const cog=(s.h-side*s.lee)*R;move(s,s.u*Math.sin(cog)+c.kn*KN*Math.sin(c.to*R),s.u*Math.cos(cog)+c.kn*KN*Math.cos(c.to*R),dt);
}
function step(s,real){               // real seconds on the clock on the wall
 let dt=real*s.warp;if(s.warp<=SLOW){const n=Math.max(1,Math.ceil(dt/.05));for(let i=0;i<n;i++)tick(s,dt/n)}else{const n=Math.max(1,Math.ceil(dt/900));for(let i=0;i<n;i++)leap(s,dt/n)}
 return s}

// ---------- Reading the boat ----------
function trim(s){ // what a good sailor would say about the sail
 if(s.up<.5)return{k:'down',f:0};const A=Math.abs(s.awa||0),o=best(A),d=s.sheet-o;if(Math.abs(s.twa)<NOGO-6)return{k:'nogo',f:0};
 if(s.at<8)return{k:'flap',f:clamp(1-(s.sheet-o)/40,0,.6)};if(d<-13)return{k:'tight',f:clamp(1+(d+13)/60,.2,.8)};return{k:'good',f:clamp(1-Math.abs(d)/40,.75,1)}}
const POINTS=[[NOGO,'nogo','No-go zone'],[62,'close','Close-hauled'],[78,'closer','Close reach'],[108,'beam','Beam reach'],[155,'broad','Broad reach'],[181,'run','Running']];
const point=twa=>POINTS.find(p=>Math.abs(wrap(twa))<p[0]);
const FORCE=[[1,'Calm','Smooth as a mirror'],[3,'Light air','Tiny ripples'],[6,'Light breeze','Small wavelets'],[10,'Gentle breeze','Flags wave'],[16,'Moderate breeze','Some white tops'],[21,'Fresh breeze','Many white tops'],[27,'Strong breeze','Big waves'],[33,'Near gale','Foam blows in streaks'],[40,'Gale','High waves'],[47,'Strong gale','Very high waves'],[55,'Storm','Huge waves'],[63,'Violent storm','Ships get lost between waves'],[999,'Hurricane','The air is full of spray']];
const force12=kn=>{const i=FORCE.findIndex(f=>kn<=f[0]);return{n:i,name:FORCE[i][1],sea:FORCE[i][2]}};
const DIR=['North','Northeast','East','Southeast','South','Southwest','West','Northwest'],dir=a=>DIR[Math.round(norm(a)/45)%8],DS=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'],ds=a=>DS[Math.round(norm(a)/22.5)%16];
const ll=(v,p,n)=>`${Math.abs(v).toFixed(1)}° ${v>=0?p:n}`,where=p=>ll(p.lat,'north','south')+', '+ll(p.lon,'east','west');
const days=s=>(s.t-(s.t0||0))/DAY;
const api={R,KN,NM,DAY,REEF,NOGO,IN,TOP,SLOW,BELT,GULF,wrap,norm,clamp,mix,make,copy,step,tick,force,polar,best,air,windAt,curAt,belt,gc,rhumb,toward,shift,trim,point,POINTS,force12,chop,swell,dir,ds,where,days,heelOf};
if(typeof module!=='undefined')module.exports=api;else root.SEA=api;
})(typeof window!=='undefined'?window:globalThis);
