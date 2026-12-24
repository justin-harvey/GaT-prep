// Be the Sperm Whale: big breaths, a dive into the dark, seeing with clicks, squid, a giant squid, a flower of whales, click talk and a nap standing up.
// Works in a page (window.DEEPSIM) and in node. x is east, y is north, z is up, in meters. The top of the sea is z = 0. h is the compass heading in degrees.
(function(root){
'use strict';
const R=typeof module!=='undefined'&&module.exports?require('./animal-rules.js'):root.ANIMALRULES,{D,clamp,mix,norm,wrap,ss,hash,bumps,dice,dist,to,ahead,say}=R;
// ---------- The sea near the Canary Islands ----------
// The real sea is much deeper than this one. FEET turns the game's meters into the feet on the dial, so the way down takes seconds and not half an hour
const WATER=0,FEET=10,TOP=-.55,DARK=-150,MID={x:0,y:0},REACH=205,LONG=13,NOSE=6.2;
const SHIP={id:'ship',x:92,y:-66,h:35,name:'A sunken ship!',tall:9},ROCKS={id:'rocks',x:-98,y:62,h:0,name:'Giant rock towers!',tall:34},REEF={id:'reef',x:-52,y:-104,h:0,name:'A coral garden!',tall:7},SIGHTS=[SHIP,ROCKS,REEF];
const TOWERS=[[0,0,9,58],[19,13,7,44],[-17,17,8,36],[13,-20,6,30],[-20,-12,6.5,48],[33,-6,5,22],[-4,35,6,27]].map(([x,y,r,h])=>({x:ROCKS.x+x,y:ROCKS.y+y,r,h}));
function hills(x,y){const r=Math.hypot(x,y);let z=-303+bumps(x*.012+7,y*.012)*17+bumps(x*.045,y*.045+3)*5+(bumps(x*.16,y*.16)-.5)*1.6+ss(170,330,r)*(70+60*bumps(x*.01,y*.01+9));for(const q of TOWERS){const d=Math.hypot(x-q.x,y-q.y)+(bumps(x*.22,y*.22)-.5)*3.4;z+=q.h*Math.pow(ss(q.r*1.25,q.r*.15,d),.8)}z=mix(z,-297,.85*ss(26,12,dist({x,y},SHIP)));return z}
const land=R.terrain(hills,3.3,86),ground=land.ground,far=hills;
const kinds=(x,y)=>{const e=3,sl=Math.hypot(hills(x+e,y)-hills(x-e,y),hills(x,y+e)-hills(x,y-e))/(2*e);return[ss(.55,1.3,sl),ss(.52,.72,bumps(x*.05+11,y*.05)),ss(26,10,dist({x,y},REEF)),0]};
// ---------- Everyone in the sea ----------
const RING={x:0,y:0,z:-34,r:10.6},SLOT=180,CHAT={x:0,y:0,z:-22},NAP={x:0,y:0,z:-19};
const PATTERNS=[[0,.55,1.1],[0,.3,.6,.9,1.75],[0,.75,1.5,1.8,2.1]]; // click-click-click, then four quick ones and a wait, then one, one, and three in a row
const world=()=>({pings:[],next:0,found:{},squid:[[30,60],[-20,90],[70,20],[10,-60],[-70,-20],[60,110]].map(([x,y],i)=>({i,x,y,z:-268-hash(i,2)*18,h:i*70,v:0,lit:0,rest:0,gx:x,gy:y,t:i,known:0})),ate:0,giant:null,scars:0,family:[0,1,2,3,4].map(i=>({i,calf:i===4,x:Math.sin(i*1.4)*30,y:Math.cos(i*1.4)*30,z:-7,h:i*70,pit:0,bank:0,v:3})),st:'roam',orcas:null,cloud:0,swish:0,chat:null,eve:0,blows:0,deepest:0});
const make=o=>({x:0,y:-38,z:TOP,h:0,v:2,pitch:0,bank:0,mode:'swim',t:0,s:0,gone:0,top:true,on:false,breath:0,jaw:0,tail:0,doze:0,tug:0,pop:0,events:[],...o});
const begin=(p,m)=>{p.mode=m;p.s=0;p.did=false},nose=(p,d=NOSE)=>({x:p.x+Math.sin(p.h*D)*Math.cos(p.pitch*D)*d,y:p.y+Math.cos(p.h*D)*Math.cos(p.pitch*D)*d,z:p.z+Math.sin(p.pitch*D)*d}),far3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),vel=p=>[Math.sin(p.h*D)*Math.cos(p.pitch*D)*p.v,Math.cos(p.h*D)*Math.cos(p.pitch*D)*p.v,Math.sin(p.pitch*D)*p.v];
function step(p,inp,dt,w){p.t+=dt;p.s+=dt;MODES[p.mode](p,inp,dt,w);p.tail=Math.max(0,p.tail-dt*1.3);w.deepest=Math.min(w.deepest,p.z);clicks(p,dt,w);squids(p,dt,w);giant(p,dt,w);family(p,dt,w);orcas(p,dt,w);return p}
function along(p,c,dt){const f=Math.hypot(c.vx,c.vy);if(f>.6){const h=norm(Math.atan2(c.vx,c.vy)/D);p.bank+=(clamp(wrap(h-p.h)/Math.max(dt,.004)/60,-1,1)-p.bank)*Math.min(1,dt*3);p.h=norm(p.h+wrap(h-p.h)*Math.min(1,dt*7))}p.pitch+=(clamp(Math.atan2(c.vz,Math.max(f,.6))/D,-80,80)-p.pitch)*Math.min(1,dt*6);p.v=Math.hypot(f,c.vz);p.x=c.x;p.y=c.y;p.z=Math.min(TOP,c.z)}
const settle=(p,q,dt,k=1.6)=>{p.x+=(q.x-p.x)*Math.min(1,dt*k);p.y+=(q.y-p.y)*Math.min(1,dt*k);p.z+=(q.z-p.z)*Math.min(1,dt*k);p.h=norm(p.h+wrap(q.h-p.h)*Math.min(1,dt*k));p.pitch+=((q.pit||0)-p.pitch)*Math.min(1,dt*k);p.bank*=1-Math.min(1,dt*2);p.v+=(.4-p.v)*Math.min(1,dt)};
const MODES={
 swim(p,inp,dt,w){let x=clamp(inp.x,-1,1),y=clamp(inp.y,-1,1);const r=dist(p,MID);if(r>REACH){x=clamp(wrap(to(p,MID)-p.h)/40,-1,1);if(!p.edge){p.edge=true;say(p,'edge')}}else if(r<REACH-15)p.edge=false;
  p.bank+=(x-p.bank)*Math.min(1,dt*2.2);p.h=norm(p.h+p.bank*46*dt);let want=y<0?y*80:y*68;const low=Math.max(ground(p.x,p.y),...[9,18].map(d=>{const q=ahead(p,d);return ground(q.x,q.y)}))+6.5,room=p.z-low;if(room<26)want=Math.max(want,-Math.max(0,room)*3.2);if(room<0)want=Math.max(want,Math.min(55,-room*7));
  const up=TOP-p.z;if(want>0)want=Math.min(want,up*5.5);if(p.top&&want>0)want=0;p.pitch+=(want-p.pitch)*Math.min(1,dt*1.7);const still=p.on&&p.top,go=still?.6:p.top?5:7.5+9.5*Math.abs(Math.sin(p.pitch*D));p.v+=(go-p.v)*Math.min(1,dt*(still?1.6:.9));const g=Math.cos(p.pitch*D)*p.v*dt;p.x+=Math.sin(p.h*D)*g;p.y+=Math.cos(p.h*D)*g;p.z+=Math.sin(p.pitch*D)*p.v*dt;p.gone+=p.v*dt;const f=ground(p.x,p.y)+3.4;if(p.z<f)p.z+=(f-p.z)*Math.min(1,dt*6);
  if(p.z>=TOP-.02){p.z=TOP;if(!p.top){p.top=true;p.pitch=Math.min(p.pitch,6);say(p,'surface')}}else if(p.top&&p.z<TOP-1.2){p.top=false;p.breath=0;say(p,'under')}
  // big slow breaths
  if(still){p.breath+=dt/1.25;if(p.breath>=1){p.breath=0;w.blows++;say(p,'blow',{n:w.blows})}}else p.breath=Math.max(0,p.breath-dt)},
 // a rush at a squid with his mouth open
 gulp(p,inp,dt,w){const q=p.goal,u=clamp(p.s/p.T,0,1),e=p.big?{x:q.x,y:q.y,z:q.z}:q,a=[e.x-p.dir[0]*(NOSE-.6),e.y-p.dir[1]*(NOSE-.6),e.z-p.dir[2]*(NOSE-.6)+1.1];p.jaw=ss(.1,.55,u)*(p.did?0:1);if(u<1)along(p,R.curve(p.from,p.va,a,p.dir.map(v=>v*9),p.T,u),dt);else{p.did=true;if(p.big){begin(p,'tug');p.tug=0;p.h0=p.h;flash(p,w);say(p,'grab')}else{w.ate++;q.rest=8;q.lit=0;q.known=0;p.jaw=0;say(p,'gulp',{n:w.ate,x:q.x,y:q.y,z:q.z});begin(p,'swim')}}},
 tug(p,inp,dt,w){const k=Math.sin(p.t*7)*(.3+p.pop);p.pop=Math.max(0,(p.pop||0)-dt*2.4);p.h=norm(p.h+k*22*dt);p.pitch+=(-6-p.pitch)*Math.min(1,dt*2);p.bank+=(Math.sin(p.t*3.1)*.5-p.bank)*Math.min(1,dt*3);p.v=1;p.jaw=.55;if((p.glint=(p.glint||0)-dt)<0){p.glint=.9;flash(p,w)}if(p.tug<1)p.tug=Math.max(0,p.tug-dt*.05);else{w.giant.st='flee';w.giant.s=0;w.scars=1;p.jaw=0;say(p,'free');begin(p,'swim')}},
 join(p,inp,dt,w){settle(p,slot(),dt,1.5);if(p.s>2.6){begin(p,'ring');say(p,'ring')}},
 ring(p,inp,dt,w){settle(p,slot(),dt,2)},
 chat(p,inp,dt,w){settle(p,{x:CHAT.x,y:CHAT.y-15,z:CHAT.z,h:0},dt,1.2);talk(p,dt,w)},
 nap(p,inp,dt,w){settle(p,{x:NAP.x,y:NAP.y-13,z:NAP.z+Math.sin(p.t*.5)*.5,h:0,pit:p.s>1?84:20},dt,.9);if(p.s>3){if(p.on)p.doze=Math.min(1,p.doze+dt/8);if(p.doze>=1&&!p.did){p.did=true;say(p,'dream')}}}};
const slot=()=>({x:RING.x+Math.sin(SLOT*D)*RING.r,y:RING.y+Math.cos(SLOT*D)*RING.r,z:RING.z,h:norm(SLOT+180)});
// ---------- Clicks: a sound goes out, bounces off things and comes back ----------
const SOUND=78,HEAR=150,press=(p,on)=>{p.on=on},canClick=p=>p.mode==='swim'&&!p.top;
const prey=(p,w)=>{const n=nose(p);let b=null,m=1e9;for(const q of w.giant&&w.giant.st==='hide'?[...w.squid,w.giant]:w.squid)if(!(q.rest>0)){const d=far3(n,q);if(d<m){m=d;b=q}}return b&&{q:b,d:m}};
function clicks(p,dt,w){w.next-=dt;if(p.on&&canClick(p)&&w.next<=0){const k=p.z<DARK*.5?prey(p,w):null,d=k&&k.q.known>0?k.d:99,gap=d<16?.10:d<30?.2:d<50?.42:.85;w.next=gap;const n=nose(p);w.pings.push({x:n.x,y:n.y,z:n.z,h:p.h,pit:p.pitch,t:0,soft:gap<.3?.55:1,hit:{}});if(w.pings.length>8)w.pings.shift();say(p,'click',{gap})}
 for(const g of w.pings){g.t+=dt;const r=g.t*SOUND;if(r>HEAR||g.quiet)continue;const hear=(q,id,z)=>{const d=Math.hypot(q.x-g.x,q.y-g.y,z-g.z);if(g.hit[id]||d>r)return 0;g.hit[id]=1;return d<HEAR?d:0};
  w.squid.forEach(q=>{if(q.rest>0)return;const d=hear(q,'q'+q.i,q.z);if(d){q.lit=1;q.known=7;if(d>7)say(p,'echo',{d,x:q.x,y:q.y,squid:true})}});if(w.giant&&w.giant.st==='hide'){const d=hear(w.giant,'big',w.giant.z);if(d){w.giant.lit=1;w.giant.known=9;say(p,'echo',{d,x:w.giant.x,y:w.giant.y,big:true})}}
  for(const q of SIGHTS){const d=hear(q,q.id,ground(q.x,q.y)+q.tall*.5);if(d&&d<88&&!w.found[q.id]){w.found[q.id]=true;say(p,'found',{q,n:Object.keys(w.found).length})}}}
 w.pings=w.pings.filter(g=>g.t<3.4)}
// ---------- Squid ----------
const spot=(x,y)=>dist({x,y},ROCKS)>48&&dist({x,y},SHIP)>26&&Math.hypot(x,y)<150;
function squids(p,dt,w){for(const q of w.squid){q.lit=Math.max(0,q.lit-dt*.45);q.known=Math.max(0,q.known-dt);if(q.rest>0){q.rest-=dt;if(q.rest<=0){for(let k=0;k<9;k++){const a=hash(q.i+k,q.t)*6.283,x=p.x+Math.cos(a)*85,y=p.y+Math.sin(a)*85;if(spot(x,y)){q.x=q.gx=x;q.y=q.gy=y;break}}q.z=ground(q.x,q.y)+14+hash(q.i,q.t)*18}continue}q.t-=dt;if(q.t<0){q.t=4+hash(q.i,q.x)*4;const a=hash(q.y,q.i)*6.283,x=q.x+Math.cos(a)*14,y=q.y+Math.sin(a)*14;if(spot(x,y)){q.gx=x;q.gy=y}}const d=Math.hypot(q.gx-q.x,q.gy-q.y);if(d>1){q.h=norm(q.h+wrap(Math.atan2(q.gx-q.x,q.gy-q.y)/D-q.h)*Math.min(1,dt*2));q.v=1.7}else q.v*=.97;q.x+=Math.sin(q.h*D)*q.v*dt;q.y+=Math.cos(q.h*D)*q.v*dt;q.z+=(Math.max(ground(q.x,q.y)+13,Math.min(-262,q.z))-q.z)*Math.min(1,dt)}}
// is there one right in front of him that he has heard?
function bite(p,w){if(p.mode!=='swim'||p.z>DARK)return null;const k=prey(p,w);if(!k||k.d>25||!(k.q.known>0))return null;const n=nose(p,0),q=k.q,a=Math.abs(wrap(to(n,q)-p.h)),e=Math.abs(Math.atan2(q.z-n.z,Math.hypot(q.x-n.x,q.y-n.y))/D-p.pitch);return a<62&&e<62?k:null}
function gulp(p,w){const k=bite(p,w);if(!k)return false;const q=k.q;begin(p,'gulp');p.goal=q;p.big=q.big;p.from=[p.x,p.y,p.z];p.va=vel(p);const d=[q.x-p.x,q.y-p.y,q.z-p.z],l=Math.hypot(...d);p.dir=d.map(v=>v/l);p.T=clamp((l-NOSE)/11,.7,2.2);say(p,'rush');return true}
function wake(p,w){const a=(p.h+70)*D;let x=p.x+Math.sin(a)*95,y=p.y+Math.cos(a)*95;for(let k=0;k<12&&!spot(x,y);k++){const b=a+k*.52;x=p.x*.5+Math.sin(b)*88;y=p.y*.5+Math.cos(b)*88}w.giant={big:true,x,y,z:ground(x,y)+22,h:norm(a/D+90),lit:0,known:0,st:'hide',s:0,t:0}}
function giant(p,dt,w){const q=w.giant;if(!q)return;q.t+=dt;q.s+=dt;q.lit=Math.max(0,q.lit-dt*.35);q.known=Math.max(0,q.known-dt);if(q.st==='hide'){q.h=norm(q.h+wrap(to(q,p)+180-q.h)*Math.min(1,dt*.5));if(p.mode==='tug'){const n=nose(p,NOSE+1.4);q.st='hold';q.s=0;q.x=n.x;q.y=n.y;q.z=n.z}}else if(q.st==='hold'){const n=nose(p,NOSE+1.4);q.x=n.x;q.y=n.y;q.z=n.z-.4;q.h=p.h;q.lit=Math.max(q.lit,.75)}else if(q.st==='flee'){const v=mix(26,8,clamp(q.s/2,0,1));q.x+=Math.sin(q.h*D)*v*dt;q.y+=Math.cos(q.h*D)*v*dt;q.z+=(-250-q.z)*dt*.4;q.lit=Math.max(q.lit,ss(1.6,0,q.s));if(q.s>7)q.st='gone'}}
// a flash of sound from the side, so we can see the tug of war
function flash(p,w){const n=nose(p,6),q=ahead({x:n.x,y:n.y,h:p.h+78},15);w.pings.push({x:q.x,y:q.y,z:n.z+4,h:p.h,pit:0,t:.02,soft:.95,quiet:true,hit:{}});if(w.pings.length>8)w.pings.shift()}
function pull(p,w){if(p.mode!=='tug'||(p.wait||0)>p.t)return false;flash(p,w);p.wait=p.t+.16;p.tug=Math.min(1,p.tug+.105);p.pop=1;p.tail=1;say(p,'pull',{k:p.tug});return true}
// ---------- His family ----------
const others=[0,1,2,3];
function family(p,dt,w){for(const f of w.family){let q;const k=f.i,t=p.t;
 if(w.st==='ring')q=f.calf?{x:RING.x,y:RING.y,z:RING.z+.6+Math.sin(t*.7)*.5,h:SLOT+Math.sin(t*.3)*60,pit:0}:(a=>({x:RING.x+Math.sin(a*D)*RING.r,y:RING.y+Math.cos(a*D)*RING.r,z:RING.z+Math.sin(t*.6+k)*.4,h:norm(a+180),pit:0}))(SLOT+72*(k+1));
 else if(w.st==='chat')q=f.calf?{x:CHAT.x+7,y:CHAT.y-6,z:CHAT.z+2+Math.sin(t*.6)*.4,h:250,pit:0}:[{x:CHAT.x+1,y:CHAT.y+13,z:CHAT.z,h:180},{x:CHAT.x+17,y:CHAT.y+7,z:CHAT.z-2,h:225},{x:CHAT.x-16,y:CHAT.y+9,z:CHAT.z-1,h:140},{x:CHAT.x-4,y:CHAT.y+27,z:CHAT.z+3,h:175}][k];
 else if(w.st==='nap')q=f.calf?{x:NAP.x+4.6,y:NAP.y-13,z:NAP.z+4+Math.sin(t*.4)*.4,h:30,pit:80}:{...[{x:-10,y:-2},{x:9,y:1},{x:-2,y:11},{x:17,y:-13}][k],z:NAP.z-1.5*k+Math.sin(t*.4+k*2)*.6,h:k*80,pit:86};
 else{const a=t*.075+k*(f.calf?.0:1.45)+(f.calf?.16:0),r=f.calf?31:36+k*5;q={x:Math.sin(a)*r,y:Math.cos(a)*r,z:f.calf?-3.4+Math.sin(t*.23)*1.6:-5.5-3.8*Math.sin(t*.13+k*1.7),h:norm(a/D+90),pit:0};if(!f.set){f.set=true;Object.assign(f,q)}}
 const d=far3(f,q),v=Math.min(d*.9,11);if(d>.01){const u=Math.min(1,v*dt/d);f.vx=(q.x-f.x)*u/Math.max(dt,.001);f.x+=(q.x-f.x)*u;f.y+=(q.y-f.y)*u;f.z+=(q.z-f.z)*u}const go=d>7?to(f,q):q.h,turn=clamp(wrap(go-f.h)*(d>7?1.6:1.2),-50,50);f.h=norm(f.h+turn*dt);f.bank+=(turn/60-f.bank)*Math.min(1,dt*2);f.pit+=((d>7?clamp((q.z-f.z)*3,-40,40):q.pit||0)-f.pit)*Math.min(1,dt*1.1);f.v=Math.max(w.st==='nap'?.1:1.2,v);f.home=d<4}}
const nearFamily=p=>p.mode==='swim'&&Math.hypot(p.x-RING.x,p.y-RING.y)<62&&p.z>-95;
// ---------- The flower: heads in, tails out, with the baby in the middle ----------
const alarm=w=>{w.st='ring';w.orcas=[0,1,2].map(i=>({i,a:i*2.1,r:95,z:RING.z+4,x:0,y:95,h:0,bank:0,pit:0}));w.cloud=0;w.swish=0};
function join(p,w){if(w.st!=='ring'||!nearFamily(p))return false;begin(p,'join');say(p,'join');return true}
function orcas(p,dt,w){if(w.cloud>0)w.cloud=Math.min(1,w.cloud+dt*.10*(1+w.swish));if(!w.orcas)return;let gone=true;for(const o of w.orcas){const fled=w.swish>=3,close=p.mode==='ring'&&!fled?25+5*Math.sin(p.t*.8+o.i*2)+w.swish*4+w.cloud*6:fled?190:48;o.r+=clamp(close-o.r,-14,22)*dt*(fled?.9:.8);const vx=o.x,vy=o.y;o.a+=dt*(fled?.10:9/Math.max(18,o.r));o.x=RING.x+Math.sin(o.a)*o.r;o.y=RING.y+Math.cos(o.a)*o.r;o.z=RING.z+3+Math.sin(p.t*.7+o.i*2)*4;const h=Math.atan2(o.x-vx,o.y-vy)/D;if(Math.hypot(o.x-vx,o.y-vy)>1e-4){const k=wrap(h-o.h);o.bank+=(clamp(k/20,-1,1)*.3+.35-o.bank)*Math.min(1,dt*2);o.h=norm(o.h+k*Math.min(1,dt*4))}if(o.r<150)gone=false}if(gone&&w.swish>=3)w.orcas=null}
const scared=w=>w.orcas&&w.swish<3;
function poop(p,w){if(p.mode!=='ring'||p.s<2.4||w.cloud>0||!scared(w))return false;w.cloud=.02;say(p,'poop');return true}
function swish(p,w){if(p.mode!=='ring'||w.cloud<=0||w.swish>=3||p.tail>.15)return false;w.swish++;p.tail=1;say(p,'swish',{n:w.swish});if(w.swish>=3)say(p,'safe');return true}
const loose=p=>{if(p.mode==='ring'||p.mode==='chat'){begin(p,'swim');p.v=3}};
// ---------- Click talk ----------
function chat(p,w){if(p.mode!=='swim'&&p.mode!=='ring'||p.mode==='swim'&&!nearFamily(p))return false;w.st='chat';begin(p,'chat');w.chat={n:0,ph:'wait',t:0,i:0,taps:[],miss:0};say(p,'chat');return true}
function talk(p,dt,w){const c=w.chat;if(!c||c.n>=PATTERNS.length)return;const l=PATTERNS[c.n];c.t+=dt;if(c.ph==='wait'){if(c.t>(p.s<4?3.4:1.5)){c.ph='hear';c.t=0;c.i=0}}else if(c.ph==='hear'){while(c.i<l.length&&c.t>=l[c.i]){c.i++;say(p,'coda',{i:c.i-1,mom:true})}if(c.t>l[l.length-1]+.9){c.ph='say';c.t=0;c.taps=[];say(p,'turn')}}else if(c.ph==='say'){if(c.taps.length&&c.t-c.taps[c.taps.length-1]>2.2||c.t>11)judge(p,c)}}
function tap(p,w){const c=w.chat;if(p.mode!=='chat'||!c||c.ph!=='say')return false;const l=PATTERNS[c.n];if(c.taps.length&&c.t-c.taps[c.taps.length-1]<.07)return false;c.taps.push(c.t);say(p,'coda',{i:c.taps.length-1});if(c.taps.length>=l.length)judge(p,c);return true}
// his pattern has to have the same long and short waits. After two misses, the right number of clicks is good enough
function same(l,taps,easy){if(taps.length!==l.length)return false;if(easy)return true;const g=l.slice(1).map((v,i)=>v-l[i]),t=taps.slice(1).map((v,i)=>v-taps[i]),s=t.reduce((a,b)=>a+b)/g.reduce((a,b)=>a+b);return s>.4&&s<2.4&&g.every((v,i)=>{const q=t[i]/s/v;return q>.5&&q<1.8})}
function judge(p,c){if(same(PATTERNS[c.n],c.taps,c.miss>1)){c.n++;c.miss=0;say(p,'match',{n:c.n})}else{c.miss++;say(p,'again')}c.ph='wait';c.t=0;if(c.n>=PATTERNS.length)say(p,'talked')}
// ---------- A nap, standing up ----------
function nap(p,w){if(!(p.mode==='chat'||nearFamily(p)))return false;w.st='nap';begin(p,'nap');p.doze=0;p.on=false;say(p,'nap');return true}
const feet=p=>Math.max(0,Math.round(-p.z*FEET/10)*10-10);
const api={D,WATER,FEET,TOP,DARK,MID,REACH,LONG,NOSE,SHIP,ROCKS,REEF,SIGHTS,TOWERS,RING,SLOT,CHAT,NAP,PATTERNS,SOUND,HEAR,land,ground,far,kinds,world,make,step,nose,far3,press,canClick,prey,bite,gulp,wake,pull,nearFamily,alarm,join,scared,poop,swish,loose,chat,tap,same,nap,feet,clamp,mix,norm,wrap,ss,dist,to,ahead,bumps,hash,dice};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DEEPSIM=api;
})(typeof window!=='undefined'?window:globalThis);
