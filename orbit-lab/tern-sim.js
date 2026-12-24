// Be the Arctic Tern: hovering, diving for little fish, a fish for a gift, chasing off a fox, and then the longest trip in the world, all the way to Antarctica and back.
// Works in a page (window.TERNSIM) and in node. x is east, y is north, z is up, in meters. h is the compass heading in degrees.
(function(root){
'use strict';
const R=typeof module!=='undefined'&&module.exports?require('./animal-rules.js'):root.ANIMALRULES,{D,clamp,mix,norm,wrap,ss,hash,bumps,dice,dist,to,ahead,say}=R;
// ---------- Home: a black beach in Iceland, a meadow full of nests, and tall cliffs behind ----------
const WATER=0,MID={x:-14,y:0},REACH=104,MATE={x:27,y:3},STACKS=[{x:-46,y:48,r:7,h:24},{x:-60,y:36,r:4.5,h:15},{x:-38,y:-58,r:6,h:19}];
const coast=y=>(bumps(y*.022+5,8)-.5)*22+(bumps(y*.09,3)-.5)*4;
function hills(x,y){if(x<-1000)return -6;const s=x-coast(y);let z=s<0?Math.max(-6,s*.11):Math.min(s*.085,1.5)+ss(10,30,s)*(1.2+bumps(x*.07,y*.07)*1.3);const c=56+(bumps(y*.03+2,5)-.5)*20;z+=ss(c-7,c+4,s)*(27+12*bumps(x*.03,y*.03+4))+ss(c+5,c+90,s)*(8+16*bumps(x*.02,y*.02));z+=(bumps(x*.4,y*.4)-.5)*.10*ss(2,8,s);for(const q of STACKS){const d=Math.hypot(x-q.x,y-q.y)+(bumps(x*.5,y*.5)-.5)*2;z=mix(z,q.h*(.86+.14*bumps(x*.3,y*.3)),ss(q.r,q.r-1.6,d))}return z}
const land=R.terrain(hills,1.5,84),ground=land.ground,far=(x,y)=>hills(x,y)+ss(150,700,x)*(150*bumps(x*.004,y*.004+3)+50*bumps(x*.012,y*.012));
const kinds=(x,y)=>{const s=x-coast(y),e=2,sl=Math.hypot(hills(x+e,y)-hills(x-e,y),hills(x,y+e)-hills(x,y-e))/(2*e);return[ss(.75,1.5,sl),ss(12,7,s+(bumps(x*.2,y*.2)-.5)*6),0,0]};
const floor=(x,y)=>Math.max(0,ground(x,y))+0;
// ---------- The long trip: far out at sea, flying south ----------
// how far along he is (in meters here) stands for thousands of real miles
const FAR=-4000,TRIP={leave:230,isle:330,night:560,wind:[420,1000],ice:1080,end:1420},ICEX=FAR+26,river=s=>FAR+24*Math.sin((s-420)*.0165);
const BERGS=[[1090,-46,9],[1130,40,7],[1180,-70,14],[1215,62,12],[1260,-34,6],[1300,-88,20],[1330,78,18],[1395,-52,11],[1440,34,16],[1470,-20,22]].map(([s,x,r],i)=>({x:FAR+x,y:-s,r,i})),FLOE={x:ICEX,y:-1360,r:11};
const world=()=>({schools:[[-22,8],[-34,-22],[-18,32],[-50,4],[-30,-44]].map(([x,y],i)=>({x,y,i,h:i*70,t:i,rest:0,gx:x,gy:y})),krill:[[-20,-1300],[4,-1336],[-34,-1350],[-6,-1385]].map(([x,y],i)=>({x:FAR+x,y,i,h:i*70,t:i,rest:0,gx:FAR+x,gy:y,krill:true})),caught:0,ate:0,given:false,eggs:0,fox:null,bombs:0,trip:false,ride:0,flock:[],back:false});
// ---------- The tern ----------
// mode: ground, up, fly, hover, dive, rise, land, give, bomb
const HOME={cruise:10.5,turn:88,up:34,down:44,slow:5.5,fast:19,trade:13,low:.9,floor},AWAY={cruise:14.5,turn:62,up:28,down:32,slow:9,fast:27,trade:13,low:1.3,floor:(x,y)=>Math.max(0,...BERGS.map(b=>ss(b.r+3,b.r-1,Math.hypot(x-b.x,y-b.y))*(b.r*.75+3)))};
const make=o=>({x:-4,y:-12,z:9,h:300,v:9,pitch:0,bank:0,flap:0,mode:'fly',t:0,s:0,gone:0,lift:0,push:0,carry:false,on:false,hov:0,events:[],...o});
const begin=(p,m)=>{p.mode=m;p.s=0;p.did=false},vel=p=>[Math.sin(p.h*D)*Math.cos(p.pitch*D)*p.v,Math.cos(p.h*D)*Math.cos(p.pitch*D)*p.v,Math.sin(p.pitch*D)*p.v];
function step(p,inp,dt,w){p.t+=dt;p.s+=dt;ACT[p.mode](p,inp,dt,w);fishes(w.trip?w.krill:w.schools,dt,w,p);fox(p,dt,w);flock(p,dt,w);return p}
function along(p,c,dt){const h=norm(Math.atan2(c.vx,c.vy)/D),f=Math.hypot(c.vx,c.vy),b=clamp(wrap(h-p.h)/Math.max(dt,.004)/80,-1,1);p.bank+=(b-p.bank)*Math.min(1,dt*5);if(f>.5)p.h=h;p.pitch=clamp(Math.atan2(c.vz,Math.max(f,.5))/D,-70,50);p.v=Math.hypot(f,c.vz);p.x=c.x;p.y=c.y;p.z=c.z}
const overSea=p=>ground(p.x,p.y)<-.35,HIGH=4.6;
const ACT={
 ground(p){p.v=0;p.pitch*=.9;p.bank*=.9;p.flap*=.9;p.z=ground(p.x,p.y)},
 up(p,inp,dt,w){const u=clamp(p.s/1.0,0,1);p.flap=1;p.h=norm(p.h+inp.x*60*dt);p.v=mix(1.5,9,u);p.pitch=mix(35,8,u);p.x+=Math.sin(p.h*D)*p.v*dt;p.y+=Math.cos(p.h*D)*p.v*dt;p.z+=mix(4.4,1.4,u)*dt;p.gone+=p.v*dt;if(u>=1)p.mode='fly'},
 fly(p,inp,dt,w){let I=inp;const o=w.trip?AWAY:HOME;p.push=0;if(w.trip){const s=-p.y;if(Math.abs(p.x-FAR)>70)I={x:clamp(wrap((p.x>FAR?215:145)-p.h)/40,-1,1),y:inp.y};else if(Math.abs(wrap(p.h-180))>62&&s<TRIP.ice)I={x:clamp(wrap(180-p.h)/40,-1,1),y:inp.y};else if(s>TRIP.end||s>TRIP.ice&&s<TRIP.ice+140&&Math.abs(wrap(p.h-180))>80&&!w.south)I={x:clamp(wrap((s>TRIP.end?0:180)-p.h)/40,-1,1),y:inp.y};
   // a river of wind carries him along
   const d=Math.hypot(p.x-river(s),(p.z-11)*.8);p.inwind=s>TRIP.wind[0]&&s<TRIP.wind[1]&&d<8.5;if(p.inwind){p.push=9;const was=w.ride;w.ride+=dt;p.x+=(river(s+8)-p.x)*dt*.55;if(was===0)say(p,'wind')}if(p.z>34)p.z+=(34-p.z)*Math.min(1,dt*2)}
  else{const r=dist(p,MID);p.inwind=false;if(r>REACH){I={x:clamp(wrap(to(p,MID)-p.h)/40,-1,1),y:inp.y};if(!p.edge){p.edge=true;say(p,'edge')}}else if(r<REACH-14)p.edge=false;if(p.z>62)p.z+=(62-p.z)*Math.min(1,dt*2)}
  R.fly(p,I,dt,o);p.z=Math.max(p.z,o.floor(p.x,p.y)+.4);if(p.on&&overSea(p)&&!p.carry)hover(p)},
 // hanging in the wind over one spot, while his wings beat fast
 hover(p,inp,dt,w){p.flap+=(1-p.flap)*Math.min(1,dt*6);p.hov=Math.min(1,(p.hov||0)+dt*2);const face=w.trip?180:0;p.h=norm(p.h+wrap(face-p.h)*Math.min(1,dt*3.2));p.pitch+=(12-p.pitch)*Math.min(1,dt*4);p.bank+=(inp.x*.5-p.bank)*Math.min(1,dt*4);const c=Math.sin(p.h*D),n=Math.cos(p.h*D),s=3.1,vx=c*inp.y*s+n*inp.x*s,vy=n*inp.y*s-c*inp.x*s;p.hx=(p.hx||0)+(vx-(p.hx||0))*Math.min(1,dt*3.5);p.hy=(p.hy||0)+(vy-(p.hy||0))*Math.min(1,dt*3.5);p.x+=p.hx*dt;p.y+=p.hy*dt;p.v=Math.hypot(p.hx,p.hy);p.z+=(HIGH-p.z)*Math.min(1,dt*1.5);p.hung=(p.hung||0)+dt;if(!p.on||!overSea(p)){p.mode='fly';p.v=6;p.pitch=4}},
 dive(p,inp,dt,w){p.flap=0;p.vz=(p.vz||0)-26*dt;p.z+=p.vz*dt;p.pitch+=(-84-p.pitch)*Math.min(1,dt*11);p.bank*=.9;if(p.z<-.15&&!p.did){p.did=true;const f=under(p,w);p.hit=!!f&&f.d<REACHF;if(p.hit){p.carry=true;f.f.rest=9;f.f.wait=true;w[f.f.krill?'ate':'caught']++}say(p,'splash',{hit:p.hit,krill:!!(f&&f.f.krill),n:f&&f.f.krill?w.ate:w.caught})}if(p.z<-.75){begin(p,'rise');p.vz=0}},
 rise(p,inp,dt,w){const u=clamp(p.s/1.25,0,1);p.flap=u>.25?1:.3;p.pitch=mix(-30,30,ss(0,.35,u))*ss(1.1,.8,u);p.z+=mix(2.0,4.6,ss(.1,.5,u))*dt;p.v=mix(1,7,u);p.x+=Math.sin(p.h*D)*p.v*dt;p.y+=Math.cos(p.h*D)*p.v*dt;if(u>=1){p.mode='fly'}},
 land(p,inp,dt,w){const u=p.s/p.T;p.flap+=((u>.5?1:.2)-p.flap)*Math.min(1,dt*4);if(u<1){const c=R.curve(p.from,p.va,p.end,p.vb,p.T,u);c.z=Math.max(c.z,ground(c.x,c.y)+.03);along(p,c,dt)}else{p.x=p.end[0];p.y=p.end[1];p.z=p.end[2];p.v=0;begin(p,'ground');p.h=norm(to(p,MATE));say(p,'landed')}},
 give(p,inp,dt,w){p.v=0;p.pitch*=.9;p.flap=.0;p.h=norm(p.h+wrap(to(p,MATE)-p.h)*Math.min(1,dt*4));if(!p.did&&p.s>1.5){p.did=true;p.carry=false;w.given=true;say(p,'gift')}if(p.s>3.4)begin(p,'ground')},
 bomb(p,inp,dt,w){const u=p.s/p.T,f=w.fox;p.flap=u<.7?0:1;if(u<1){p.end=[f.x,f.y,ground(f.x,f.y)+.72];along(p,R.curve(p.from,p.va,p.end,p.vb,p.T,u),dt)}else{if(!p.did){p.did=true;w.bombs++;f.st=w.bombs>=3?'leave':'duck';f.t=0;say(p,'peck',{n:w.bombs,x:f.x,y:f.y})}const k=clamp((p.s-p.T)/1.1,0,1);p.pitch=mix(6,32,ss(0,.4,k));p.v=11;p.x+=Math.sin(p.h*D)*10*dt;p.y+=Math.cos(p.h*D)*10*dt;p.z+=mix(2,7,k)*dt;p.z=Math.max(p.z,floor(p.x,p.y)+.8);if(k>=1)p.mode='fly'}}};
const REACHF=1.15;
// ---------- Hover and dive ----------
function hover(p){begin(p,'hover');p.hx=Math.sin(p.h*D)*3;p.hy=Math.cos(p.h*D)*3;p.hov=0;say(p,'hover')}
const press=(p,on)=>{p.on=on};
const under=(p,w)=>{let b=null,m=1e9;for(const f of w.trip?w.krill:w.schools)if(f.rest<=0){const d=dist(p,f);if(d<m){m=d;b=f}}return b&&{f:b,d:m}};
function dive(p,w){if(p.mode!=='hover'||p.s<.3)return false;begin(p,'dive');p.vz=2.2;say(p,'dive');return true}
function fishes(l,dt,w,p){for(const f of l){f.t-=dt;if(f.rest>0){f.rest-=dt;continue}const near=p.mode==='hover'&&dist(p,f)<6;if(f.t<0){f.t=5+hash(f.i,f.t)*6;const a=hash(f.i+2,f.t)*6.283,x=f.x+Math.cos(a)*9,y=f.y+Math.sin(a)*9;if(ground(x,y)<-1.1&&(f.krill?Math.hypot(x-FLOE.x,y-FLOE.y)>FLOE.r+4&&Math.abs(x-FAR)<48&&y<-1285&&y>-1410:x>-68&&Math.abs(y)<62&&STACKS.every(q=>Math.hypot(x-q.x,y-q.y)>q.r+4))){f.gx=x;f.gy=y}}const d=Math.hypot(f.gx-f.x,f.gy-f.y);if(d>.3){const v=(near?.35:.8)*Math.min(1,d);f.x+=(f.gx-f.x)/d*v*dt;f.y+=(f.gy-f.y)/d*v*dt}}}
// ---------- Landing, giving, chasing the fox ----------
const nearHome=p=>p.mode==='fly'&&dist(p,MATE)<38;
function landAt(p){if(!nearHome(p))return false;const a=to(MATE,p)*D,x=MATE.x+Math.sin(a)*.62,y=MATE.y+Math.cos(a)*.62;begin(p,'land');p.from=[p.x,p.y,p.z];p.va=vel(p);p.end=[x,y,ground(x,y)];p.vb=[-Math.sin(a)*1.2,-Math.cos(a)*1.2,-.4];p.T=clamp((dist(p,MATE)+p.z*.8)/9,1.6,4);say(p,'land');return true}
function give(p,w){if(p.mode!=='ground'||!p.carry||w.given)return false;begin(p,'give');say(p,'bow');return true}
function takeOff(p){if(p.mode!=='ground')return false;p.h=285;begin(p,'up');say(p,'up');return true}
const sneaks=w=>{w.fox={x:52,y:26,h:240,v:0,st:'sneak',t:0};w.fox.x=coast(26)+50};
function fox(p,dt,w){const f=w.fox;if(!f||f.st==='gone')return;f.t+=dt;if(f.st==='sneak'){const d=R.roam(f,MATE.x+3.4,MATE.y+2,1.0,dt,.4,120);if(d<.6)f.st='stare'}else if(f.st==='stare'){f.v*=.9;R.face(f,MATE.x,MATE.y,dt,3)}else if(f.st==='duck'){f.v*=.8;if(f.t>.8){const a=to(MATE,f)*D;R.roam(f,f.x+Math.sin(a)*4,f.y+Math.cos(a)*4,3.2,dt,.2,300);if(f.t>2.4){f.st='sneak';f.t=0}}}else{const d=R.roam(f,coast(34)+54,34,5.5,dt,1,320);if(d<1.6||f.t>14)f.st='gone'}}
const foxNear=(p,w)=>p.mode==='fly'&&w.fox&&(w.fox.st==='sneak'||w.fox.st==='stare')&&dist(p,w.fox)<26&&dist(p,w.fox)>4&&Math.abs(wrap(to(p,w.fox)-p.h))<70&&p.z>ground(w.fox.x,w.fox.y)+1.5;
function bomb(p,w){if(!foxNear(p,w))return false;const f=w.fox,a=to(p,f)*D;begin(p,'bomb');p.from=[p.x,p.y,p.z];p.va=vel(p);p.end=[f.x,f.y,ground(f.x,f.y)+.72];p.vb=[Math.sin(a)*11,Math.cos(a)*11,0];p.T=clamp(dist(p,f)/13,.9,2.2);say(p,'bomb');return true}
// ---------- The trip south with his friends ----------
function leave(p,w){w.trip=true;w.ride=0;w.south=false;Object.assign(p,{x:FAR,y:-4,z:10,h:180,v:13,pitch:0,bank:0,mode:'fly',carry:false,on:false});w.flock=Array.from({length:9},(_,i)=>({i,x:FAR+(i%2?1:-1)*(3+1.7*Math.ceil(i/2)),y:-4+4-2.2*i,z:10+hash(i,1)*3,h:180,bank:0,flap:hash(i,2),pitch:0}));say(p,'away')}
const miles=p=>Math.round(clamp(-p.y/TRIP.end,0,1)*220)*100;
function flock(p,dt,w){for(const f of w.flock){const side=(f.i%2?1:-1)*(2.6+1.5*Math.ceil(f.i/2)),q=ahead({x:p.x,y:p.y,h:mix(180,p.h,.35)},5.5-1.7*Math.ceil(f.i/2)+Math.sin(p.t*.5+f.i)*1.2,side+Math.sin(p.t*.37+f.i*2)*.9),land_=w.south?1:0,X=land_?FAR+Math.sin(p.t*.35+f.i*.7)*(18+f.i*2):q.x,Y=land_?FLOE.y+18+Math.cos(p.t*.35+f.i*.7)*(16+f.i*2):q.y,Z=land_?7+f.i*.8+Math.sin(p.t+f.i)*1.2:p.z+.7+Math.sin(p.t*.8+f.i*1.7)*1.0,ox=f.x,oy=f.y;f.x+=(X-f.x)*Math.min(1,dt*1.7);f.y+=(Y-f.y)*Math.min(1,dt*1.7);f.z+=(Math.max(Z,1.4)-f.z)*Math.min(1,dt*1.5);const vx=(f.x-ox)/Math.max(dt,.001),vy=(f.y-oy)/Math.max(dt,.001);if(Math.hypot(vx,vy)>1){const h=norm(Math.atan2(vx,vy)/D),d=wrap(h-f.h);f.bank+=(clamp(d/20,-1,1)-f.bank)*Math.min(1,dt*3);f.h=norm(f.h+d*Math.min(1,dt*5))}f.flap+=((Math.sin(p.t*.8+f.i*2.3)>-.2?1:.05)-f.flap)*Math.min(1,dt*3)}}
function comeHome(p,w){w.trip=false;w.back=true;w.flock=[];Object.assign(p,{x:-92,y:-30,z:16,h:75,v:10,pitch:0,bank:0,mode:'fly',carry:false,on:false,inwind:false})}
const api={D,WATER,MID,REACH,MATE,STACKS,FAR,TRIP,BERGS,FLOE,HIGH,REACHF,coast,land,ground,far,kinds,floor,river,world,make,step,overSea,under,press,dive,nearHome,landAt,give,takeOff,sneaks,foxNear,bomb,leave,miles,comeHome,clamp,mix,norm,wrap,ss,dist,to,ahead,bumps,hash,dice};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TERNSIM=api;
})(typeof window!=='undefined'?window:globalThis);
