// Be the Alligator: floating like a log, snapping up fish, digging a gator hole, building a nest, making the water dance, and carrying babies in a very gentle mouth.
// Works in a page (window.GATORSIM) and in node. x is east, y is north, z is up, in meters. h is the compass heading in degrees.
(function(root){
'use strict';
const R=typeof module!=='undefined'&&module.exports?require('./animal-rules.js'):root.ANIMALRULES,{D,clamp,mix,norm,wrap,ss,hash,bumps,dice,dist,to,ahead,say}=R;
// ---------- The Everglades: a slow river of grass, an island of palms, cypress trees and a dry mud flat ----------
const WATER=0,MID={x:0,y:0},REACH=47,NEST={x:17,y:9},HOLE={x:-17,y:-17,r:4.2},ISLE={x:22,y:11,r:12};
const river=y=>5*Math.sin(y*.055+.6)-2;
function hills(x,y){const c=Math.abs(x-river(y)),n=bumps(x*.09+3,y*.09+5)-.5;let z=mix(-1.55,-.30+n*.34,ss(4.5,10.5,c))+(bumps(x*.35,y*.35)-.5)*.10;
 let d=Math.hypot(x-ISLE.x,(y-ISLE.y)*1.05)+(bumps(x*.14+9,y*.14)-.5)*4;z=mix(z,.62+.30*ss(ISLE.r,3,d)+(bumps(x*.3,y*.3)-.5)*.12,ss(ISLE.r+2.2,ISLE.r-2.2,d));
 d=Math.hypot(x+16,y+17)+(bumps(x*.15,y*.15+3)-.5)*4;z=mix(z,.24+(bumps(x*.5,y*.5)-.5)*.06,ss(12,9,d));d=Math.hypot(x-HOLE.x,y-HOLE.y);z=mix(z,-.95*(1-(d/HOLE.r)**2)+.05,ss(HOLE.r+.3,HOLE.r-.3,d));
 d=Math.hypot(x-34,y+26);z=mix(z,.55,ss(9,6,d));return z}
const land=R.terrain(hills,.75,76),ground=land.ground,far=(x,y)=>hills(x,y)+ss(58,70,Math.max(Math.abs(x),Math.abs(y)))*(.35+.55*bumps(x*.05,y*.05))+ss(150,420,Math.hypot(x,y))*ss(.52,.66,bumps(x*.012+4,y*.012))*7;
// what the ground is: marsh bottom, or [island soil, dry mud, sand], and shade
function kinds(x,y){const i=ss(ISLE.r+1.5,ISLE.r-1,Math.hypot(x-ISLE.x,(y-ISLE.y)*1.05)+(bumps(x*.14+9,y*.14)-.5)*4),m=ss(12.5,10,Math.hypot(x+16,y+17)+(bumps(x*.15,y*.15+3)-.5)*4);return[i,m,0,i*.45*ss(3,6,Math.hypot(x-NEST.x,y-NEST.y))]}
// ---------- Trees and reeds ----------
const CYPRESS=[],PALMS=[];{const z=dice(17);for(let i=0;i<900&&CYPRESS.length<26;i++){const x=-24+(z()*2-1)*14,y=17+(z()*2-1)*14;if(Math.abs(x-river(y))<8||Math.hypot(x+24,y-17)>14||CYPRESS.some(q=>dist(q,{x,y})<2.7))continue;CYPRESS.push({x,y,h:z()*360,s:mix(.75,1.25,z()*ss(16,2,Math.hypot(x+24,y-17))+.2),r:.45})}for(let i=0;i<900&&PALMS.length<24;i++){const x=ISLE.x+(z()*2-1)*12,y=ISLE.y+(z()*2-1)*12;if(ground(x,y)<.45||dist(NEST,{x,y})<4.6||x<NEST.x+1.5&&Math.abs(y-NEST.y)<3.4||PALMS.some(q=>dist(q,{x,y})<2.6))continue;PALMS.push({x,y,h:z()*360,s:mix(.8,1.25,z()),r:.28})}}
const REEDS=[{x:9.6,y:4.2},{x:11.2,y:14.5},{x:17.5,y:-3.4},{x:21.5,y:23.4},{x:12.6,y:19.6}],BABIES=8;
const world=()=>{const z=dice(5),w={fish:[],ate:0,still:0,bird:{st:'away',t:0,u:0},dug:0,visit:0,reeds:REEDS.map((q,i)=>({...q,i,left:1})),pile:0,rival:null,sent:0,peep:0,open:0,baby:[],load:0,home:0,solids:[...CYPRESS,...PALMS,{x:NEST.x,y:NEST.y,r:.95}]};for(let i=0;i<9;i++){const y=-26+i*6.6+z()*3,x=river(y)+(z()*2-1)*6;w.fish.push({i,x,y,z:-.35,h:z()*360,v:0,t:z()*4,gx:x,gy:y,st:'swim',c:i%3})}return w};
// ---------- The alligator ----------
// mode: go, snap, dig, grab, drop, open, pick, let. FLOAT: how low she floats, with only her eyes, nose and back showing
const FLOAT=-.275,make=o=>({x:river(-22),y:-22,z:0,h:5,v:0,mode:'go',t:0,s:0,gone:0,idle:0,swim:1,mouth:null,on:false,bel:0,jaw:0,events:[],...o});
const begin=(p,m)=>{p.mode=m;p.s=0;p.did=false;p.v*=.3},floor=(x,y,w)=>{const d=Math.hypot(x-HOLE.x,y-HOLE.y);return w&&w.dug<1&&d<HOLE.r+.4?Math.max(ground(x,y),mix(.26,ground(x,y),ss(HOLE.r*w.dug+.2,HOLE.r*w.dug-.8,d))):ground(x,y)};
const wet=p=>p.swim>.5,deepAt=(x,y)=>ground(x,y)<-.62;
function step(p,inp,dt,w){p.t+=dt;p.s+=dt;const M=p.mode,g=floor(p.x,p.y,w),was=[p.x,p.y];p.swim=ss(-.20,-.42,g);p.gentle=w.load>0;const slow=mix(1.0,1.15,p.swim),fast=mix(2.5,4.0,p.swim);
 if(M==='go'){bellow(p,dt,w);const calm=w.load>0;R.walk(p,p.bel>0?{x:0,y:0}:inp,dt,{slow:slow*(calm?.8:1),fast:calm?1.25:fast,turn:mix(120,105,p.swim),quick:mix(4,1.6,p.swim)});if(calm&&Math.hypot(inp.x,inp.y)>.95&&p.v>1.1&&!p.told){p.told=true;say(p,'gentle')}if(p.v<.4)p.told=false;move(p,p.v*dt,w)}else{p.v+=(0-p.v)*Math.min(1,dt*(M==='snap'?1:5));ACT[M](p,inp,dt,w)}
 p.z=Math.max(floor(p.x,p.y,w),FLOAT);p.ripple=clamp(Math.abs(p.v)/2.2,0,1)*p.swim+(M==='snap'?1:0);p.gone+=Math.hypot(p.x-was[0],p.y-was[1]);w.still=p.swim>.5&&p.v<.12&&M==='go'&&p.bel<=0?w.still+dt:0;
 fishes(p,dt,w);bird(p,dt,w);rival(p,dt,w);babies(p,dt,w);if(w.dug>=1)w.visit+=dt;return p}
function move(p,d,w){const x=p.x,y=p.y;p.x+=Math.sin(p.h*D)*d;p.y+=Math.cos(p.h*D)*d;R.keep(p,w.solids,.5);if(w.rival&&w.rival.st!=='gone')R.keep(p,[{...w.rival,r:1.5}],.8);const r=dist(p,MID);if(r>REACH){p.x*=REACH/r;p.y*=REACH/r;if(!p.edge){p.edge=true;say(p,'edge')}}else if(r<REACH-3)p.edge=false}
// ---------- Fish: they swim away from splashes, and come close to a log ----------
function fishes(p,dt,w){const nose=ahead(p,1.5*1);for(const f of w.fish){if(f.st==='gone'){if((f.t-=dt)<0){f.st='swim';f.y=clamp(p.y+(f.i%2?20:-20),-36,36);f.x=river(f.y)+(f.i%5-2)*1.6;f.gx=f.x;f.gy=f.y;f.v=0}continue}if(f.st==='caught')continue;f.t-=dt;const d=dist(f,p),scare=1.7+p.ripple*5.5;let v=.55;
  if(d<scare&&p.v>.55||f.run>0){f.run=Math.max(0,(f.run||0)-dt);if(!(f.run>0)&&d<scare){f.run=1.3;const a=to(p,f)+(hash(f.i,Math.floor(p.t))-.5)*70;f.gx=f.x+Math.sin(a*D)*7;f.gy=f.y+Math.cos(a*D)*7}v=3.6}
  else if(w.still>1.2&&d<11&&w.hungry){const a=f.i*2.4;f.gx=nose.x+Math.sin(p.h*D)*.5+Math.sin(a+p.t*.3)*.75;f.gy=nose.y+Math.cos(p.h*D)*.5+Math.cos(a+p.t*.3)*.75;v=1.0}
  else if(f.t<0||Math.hypot(f.gx-f.x,f.gy-f.y)<.4){f.t=3+hash(f.i,p.t)*5;f.gy=clamp(f.y+(hash(f.i+3,p.t)-.5)*12,-38,38);f.gx=river(f.gy)+(hash(f.i+7,p.t)-.5)*13}
  if(ground(f.gx,f.gy)>-.42)f.gx=mix(f.gx,river(f.gy),.5);const near=Math.hypot(f.gx-f.x,f.gy-f.y),off=wrap(Math.atan2(f.gx-f.x,f.gy-f.y)/D-f.h);f.h=norm(f.h+clamp(off,-260*dt,260*dt));f.v+=(Math.min(v,near*1.4+.12)*clamp(1.1-Math.abs(off)/110,.15,1)-f.v)*Math.min(1,dt*4);f.x+=Math.sin(f.h*D)*f.v*dt;f.y+=Math.cos(f.h*D)*f.v*dt;f.z=Math.max(ground(f.x,f.y)+.12,-.30-.12*Math.sin(f.i+p.t*.7))}}
const SNAP=2.75,bite=(p,w)=>{let b=null,m=1e9;for(const f of w.fish){if(f.st!=='swim')continue;const d=dist(p,f),o=Math.abs(wrap(to(p,f)-p.h));if(d<SNAP&&o<48&&d<m){m=d;b=f}}return b};
function snap(p,w){if(p.mode!=='go'||!wet(p)||w.load||p.mouth)return false;p.prey=bite(p,w);begin(p,'snap');say(p,'snap',{hit:!!p.prey});return true}
// ---------- A bird that thinks she is a log ----------
function bird(p,dt,w){const b=w.bird;b.t+=dt;if(b.st==='away'){b.u=0;if(w.still>3.2&&w.logs&&!w.finale){b.st='come';b.t=0;say(p,'bird')}}else if(b.st==='come'){b.u=Math.min(1,b.u+dt/2.4);if(p.v>.5){b.st='go';b.t=0}else if(b.u>=1){b.st='sit';b.t=0;say(p,'sit')}}else if(b.st==='sit'){if(w.finale||p.v>1.3||p.swim<.6||p.mode==='snap'||p.bel>.3){b.st='go';b.t=0;say(p,'flap')}}else{b.u=Math.max(0,b.u-dt/2.2);if(b.u<=0)b.st='away'}}
const ACT={
 snap(p,inp,dt,w){if(p.s<.30){if(p.prey)p.h=norm(p.h+wrap(to(p,p.prey)-p.h)*Math.min(1,dt*14));move(p,(p.prey?clamp(dist(p,p.prey)-1.45,0,1.4)/.30:3.2)*dt,w);if(p.prey){p.prey.v=0}}if(!p.did&&p.s>.27){p.did=true;if(p.prey){p.prey.st='caught';say(p,'catch')}else say(p,'miss')}if(p.prey&&p.s>1.25&&p.prey.st==='caught'){p.prey.st='gone';p.prey.t=9;w.ate++;p.prey=null;say(p,'gulp',{n:w.ate})}if(p.s>(p.did&&!p.prey&&p.s<1?.75:1.45))p.mode='go'},
 dig(p,inp,dt,w){p.kick=Math.max(0,(p.kick||0)-dt*2);p.h=norm(p.h+wrap(to(p,HOLE)-p.h)*Math.min(1,dt*3));const d=dist(p,HOLE),want=mix(3.4,1.5,w.dug);p.x+=(HOLE.x-p.x)/(d||1)*clamp(d-want,-1,1)*dt*1.4;p.y+=(HOLE.y-p.y)/(d||1)*clamp(d-want,-1,1)*dt*1.4;if(w.dug>=1&&p.kick<=0)p.mode='go'},
 grab(p,inp,dt,w){R.face(p,p.reed.x,p.reed.y,dt,5);if(!p.did&&p.s>.55){p.did=true;p.reed.left=0;p.mouth='reeds';say(p,'reeds')}if(p.s>1.0)p.mode='go'},
 drop(p,inp,dt,w){R.face(p,NEST.x,NEST.y,dt,5);if(!p.did&&p.s>.6){p.did=true;p.mouth=null;w.pile=Math.min(4,w.pile+1);say(p,'pile',{n:w.pile})}if(p.s>1.2)p.mode='go'},
 open(p,inp,dt,w){R.face(p,NEST.x,NEST.y,dt,4);p.kick=Math.max(0,(p.kick||0)-dt*2.4);if(w.open>=1){p.wait=(p.wait||0)+dt;if(p.wait>1.2)p.mode='go'}},
 pick(p,inp,dt,w){R.face(p,NEST.x,NEST.y,dt,4);const l=w.baby.filter(b=>b.st==='nest'),k=Math.floor(clamp((p.s-.8)/.42,0,4));while(p.took<k&&l.length){const b=l.shift();b.st='mouth';b.slot=p.took++;w.load++;say(p,'hop',{n:p.took})}if(p.s>2.9||!w.baby.some(b=>b.st==='nest')&&p.s>1.2+p.took*.42){p.mode='go';say(p,'full',{n:w.load})}},
 let(p,inp,dt,w){const l=w.baby.filter(b=>b.st==='mouth').sort((a,b)=>a.slot-b.slot);if(p.s>.8&&l.length&&p.s>.8+p.out*.40){const b=l[0],q=ahead(p,1.9);b.st='swim';b.x=q.x;b.y=q.y;b.h=norm(p.h+(p.out-1.5)*40);b.v=.6;p.out++;w.load--;w.home++;say(p,'plip',{n:w.home})}if(!l.length&&p.s>1.6+p.out*.4){p.mode='go'}}};
// ---------- Digging a gator hole ----------
const byHole=p=>dist(p,HOLE)<HOLE.r+2.6;
function dig(p,w){if(w.dug>=1||p.mode!=='go'&&p.mode!=='dig'||!byHole(p))return false;if(p.mode==='go')begin(p,'dig');if(p.kick>.45)return false;p.kick=1;w.dug=Math.min(1,w.dug+1/7);if(w.dug>.99)w.dug=1;say(p,'dig',{n:Math.round(w.dug*7)});if(w.dug===1)say(p,'hole');return true}
// ---------- The nest ----------
const nearReed=(p,w)=>w.reeds.find(q=>q.left&&dist(p,q)<3)||null,byNest=p=>dist(p,NEST)<3.5;
function grab(p,w){const q=nearReed(p,w);if(p.mode!=='go'||p.mouth||!q||w.pile>=4)return false;begin(p,'grab');p.reed=q;return true}
function drop(p,w){if(p.mode!=='go'||p.mouth!=='reeds'||!byNest(p))return false;begin(p,'drop');return true}
// ---------- Bellowing makes the water dance ----------
const ROAR=1.15;function bellow(p,dt,w){if(!p.on||!wet(p)){p.bel=0;return}if(p.used)return;p.bel+=dt;if(p.bel>ROAR){p.used=true;p.bel=0;const r=w.rival,near=r&&r.st!=='gone'&&dist(p,r)<17;say(p,'bellow',{near});if(near){w.sent++;r.st=w.sent>=3?'leave':'back';r.t=0;say(p,'back',{n:w.sent})}}}
const press=(p,on)=>{p.on=on;if(on)p.used=false;else p.bel=0};
function rival(p,dt,w){const r=w.rival;if(!r||r.st==='gone')return;r.t+=dt;const home={x:9.5,y:6.5},away={x:river(-34),y:-34};if(r.st==='come'){const d=R.roam(r,home.x,home.y,.75,dt,1.5,40);if(d<1.6)r.st='wait'}else if(r.st==='wait'){r.v*=.95;R.face(r,p.x,p.y,dt,.8)}else if(r.st==='back'){R.face(r,p.x,p.y,dt,1);const a=to(p,r)*D;const x=r.x+Math.sin(a)*1.6*dt,y=r.y+Math.cos(a)*1.6*dt;if(ground(x,y)<-.45){r.x=x;r.y=y}if(r.t>2.2){r.st='come';r.t=0}}else{const d=R.roam(r,away.x,away.y,3.4,dt,2,70);if(d<3||r.t>16)r.st='gone'}R.keep(r,CYPRESS,1)}
const comes=w=>{w.rival={x:river(-18),y:-18,h:20,v:0,st:'come',t:0}};
// ---------- Babies ----------
function openUp(p,w){if(!w.peep||w.open>=1||!byNest(p)||p.mode!=='go'&&p.mode!=='open')return false;if(p.mode==='go')begin(p,'open');if(p.kick>.4)return false;p.kick=1;w.open=Math.min(1,w.open+.2);if(w.open>.99)w.open=1;say(p,'scratch',{n:Math.round(w.open*5)});if(w.open===1){p.wait=0;for(let i=0;i<BABIES;i++){const a=i/BABIES*6.283,r=.45+.25*(i%2);w.baby.push({i,x:NEST.x+Math.sin(a)*r,y:NEST.y+Math.cos(a)*r,h:norm(a/D),v:0,st:'nest',t:-.25*i,slot:0})}say(p,'hatch')}return true}
function pick(p,w){if(p.mode!=='go'||w.load||!byNest(p)||!w.baby.some(b=>b.st==='nest'))return false;begin(p,'pick');p.took=0;return true}
const good=(p,w)=>w.load>0&&p.swim>.85;
function letGo(p,w){if(p.mode!=='go'||!good(p,w))return false;begin(p,'let');p.out=0;return true}
function babies(p,dt,w){for(const b of w.baby){b.t+=dt;if(b.st==='nest'&&b.t>0){if(b.t%2.4<dt){b.gx=NEST.x+(hash(b.i,b.t)-.5)*2.6;b.gy=NEST.y+(hash(b.i+5,b.t)-.5)*2.6}if(b.gx!==undefined)R.roam(b,b.gx,b.gy,.35,dt,.1,200)}
  else if(b.st==='swim'){const side=(b.i%2?1:-1)*(.75+.22*(b.i%4)),q=ahead(p,.9-.55*(b.i%5)+.3*Math.sin(p.t*.8+b.i),side+.2*Math.sin(p.t+b.i*2)),d=dist(b,q);R.roam(b,q.x,q.y,clamp(d*1.2,.3,4.6),dt,.12,320);if(ground(b.x,b.y)>-.12&&d<9){b.x+=(p.x-b.x)*dt;b.y+=(p.y-b.y)*dt}b.ride=clamp((b.ride||0)+(p.swim>.6&&p.v<.35&&d<2.4&&w.home>=BABIES&&b.i<6?dt:-dt*1.4),0,1)}}}
const quit=p=>{if(p.mode==='dig'||p.mode==='open'){p.mode='go';return true}return false};
const api={D,WATER,MID,REACH,NEST,HOLE,ISLE,CYPRESS,PALMS,REEDS,BABIES,FLOAT,SNAP,ROAR,river,land,ground,floor,far,kinds,world,make,step,wet,bite,snap,byHole,dig,nearReed,byNest,grab,drop,press,comes,openUp,pick,good,letGo,quit,clamp,mix,norm,wrap,ss,dist,to,ahead,bumps,hash,dice};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GATORSIM=api;
})(typeof window!=='undefined'?window:globalThis);
