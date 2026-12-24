// Be the Penguin: a gentoo in the Falkland Islands. He waddles, flies underwater, catches fish, leaps for air, dodges a sea lion,
// surfs a wave up the beach, brings pebbles to a nest, and is chased by his own hungry chicks.
// Works in a page (window.PENGSIM) and in node. x is east, y is north, z is up, in meters. The sea is to the north and calm water is z = 0. h is the compass heading.
(function(root){
'use strict';
const D=Math.PI/180,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>((a+180)%360+360)%360-180,norm=a=>(a%360+360)%360,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},fract=x=>x-Math.floor(x);
const hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},bumps=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
// ---------- The beach, the hill and the sea floor ----------
const NEST={x:0,y:-47},NEXT={x:2.7,y:-47.9},WIDE=40,INLAND=-58,OUT=140,SIDE=92;
const shore=x=>3*Math.sin(x*.045)+1.6*Math.sin(x*.11+1),slant=q=>q<20?-q*.045:-.9-(q-20)*.10; // the picture of the water uses the same two rules
const road=y=>2.6*Math.sin((y+44)*.13)-2.2*ss(-40,-22,y);
function hills(x,y){const q=y-shore(x);if(q>0){const deep=slant(q);return Math.max(deep,-13)+ss(24,46,q)*((bumps(x*.05+3,y*.05)-.5)*3.4+(bumps(x*.17,y*.17+9)-.5)*1.1)}
 const r=-q,flat=ss(15,6,Math.hypot((x-NEST.x)*.8,y-NEST.y)),wild=ss(26,40,r)*(1-flat);let z=r<22?r*.045:.99+(r-22)*.012;z+=1.15*ss(21,30,r)+(bumps(x*.10+7,y*.10)-.5)*1.7*wild+(bumps(x*.32,y*.32+5)-.5)*.35*ss(24,32,r)*(1-flat*.8)+(bumps(x*.5+2,y*.5)-.5)*.06*ss(11,17,r);
 z+=ss(66,230,r)*(26*Math.pow(bumps(x*.011+4,y*.011+2),1.5)+6*bumps(x*.03,y*.03));const w=Math.abs(x-road(y));return z-.16*ss(1.5,.3,w)*ss(20,27,r)*ss(47,41,r)}
// on land his feet stand on exactly the triangles that are drawn
const CELL=.8,X0=-46.4,Y0=-64,NX=117,NY=96;let net=null;const make_net=()=>{net=new Float32Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)net[j*NX+i]=hills(X0+i*CELL,Y0+j*CELL)};
function ground(x,y){if(!net)make_net();const u=(x-X0)/CELL,v=(y-Y0)/CELL;if(u<0||v<0||u>=NX-1||v>=NY-1)return hills(x,y);const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*NX+i,q=net;return a+b<1?q[k]+(q[k+1]-q[k])*a+(q[k+NX]-q[k])*b:q[k+NX+1]+(q[k+NX]-q[k+NX+1])*(1-a)+(q[k+1]-q[k+NX+1])*(1-b)}
// ---------- Waves ----------
// long swells roll in from the north. They stand up near the beach, break, and run up the sand
const LONG=36,FAST=4.5,PERIOD=LONG/FAST;
const phase=(q,t)=>(q+FAST*t)/LONG;
function wave(x,y,t){const q=y-shore(x),ph=phase(q,t),k=Math.floor(ph+.5),u=(ph-k)*LONG;let e=.26+.74*ss(80,30,q);e*=mix(1,.40,ss(26,7,q))*ss(-4,5,q);const w=u<0?mix(5,1.35,ss(62,25,q)):mix(7,4.2,ss(60,20,q)),g=Math.exp(-(u/w)*(u/w)),a=.95+.15*Math.sin(k*2.4);return{q,u,e,h:a*e*1.25*g-.12*e+(.035*Math.sin(x*.9+t*1.3)+.03*Math.sin(y*1.3-t*1.7+x*.4))*ss(-6,3,q)}}
const sea=(x,y,t)=>wave(x,y,t).h;
// how far behind him the next wave is
// how far up the sand the last wave has run
const swash=t=>{const f=fract(phase(0,t));return .5+9*ss(0,.20,f)*(1-ss(.20,.92,f))};
const coming=(p,t)=>(1-fract(phase(p.y-shore(p.x),t)))*LONG;
// ---------- The penguin ----------
// mode: walk, swim, fly (out of the water), wait (for a wave), surf, slide, pop, pick, bow, family, feed
const TALL=.74,CRUISE=3,TOP=9.84,MPH=2.237,NEED=4;
const make=o=>Object.assign({x:0,y:0,z:0,h:0,v:0,pitch:0,roll:0,turn:0,mode:'walk',t:0,gone:0,idle:0,dash:false,carry:null,ate:0,leaps:0,best:0,s:0,events:[]},o);
const say=(p,k,o)=>p.events.push({k,...o}),still=p=>{p.v=0;p.idle=0};
const PEBBLES=[[-7,-33],[6.5,-31],[-11,-39],[10,-37],[-4.5,-29],[13,-43],[-13,-46],[3.5,-36]];
const world=()=>({t:3,pebbles:PEBBLES.map(([x,y],i)=>({x,y,i,gone:false})),nest:{n:0,eggs:0,weeks:0},next:{n:3},thief:{x:NEXT.x+.1,y:NEXT.y-.75,h:20,st:'sit',t:0,v:0,has:false,done:false},fish:null,school:{x:-6,y:78,z:-4,a:0},lion:null,chicks:[],chase:0,run:0});
function step(p,inp,dt,w){p.t+=dt;w.t+=dt;MODE[p.mode](p,inp,dt,w);if(p.mode!=='swim'&&p.mode!=='fly'){p.pitch*=1-Math.min(1,dt*6);if(p.mode!=='surf')p.roll*=1-Math.min(1,dt*6)}school(p,dt,w);lion(p,dt,w);thief(p,dt,w);chicks(p,dt,w);return p}
const MODE={
 walk(p,inp,dt,w){const m=Math.min(1,Math.hypot(inp.x,inp.y)),top=w.chase===1?2.3:1.9;if(m>.08){const to=norm((inp.cam||0)+Math.atan2(inp.x,inp.y)/D),d=wrap(to-p.h);p.h=norm(p.h+clamp(d,-230*dt,230*dt));p.v+=(m*top*clamp(1.15-Math.abs(d)/110,.12,1)-p.v)*Math.min(1,dt*5);p.idle=0}else{p.v+=(0-p.v)*Math.min(1,dt*8);p.idle+=dt}
  const o=[p.x,p.y];p.x+=Math.sin(p.h*D)*p.v*dt;p.y+=Math.cos(p.h*D)*p.v*dt;fence(p);p.gone+=Math.hypot(p.x-o[0],p.y-o[1]);p.z=ground(p.x,p.y);if(p.z<-.32&&sea(p.x,p.y,w.t)-p.z>.34){p.mode='swim';p.v=Math.max(p.v,2.4);p.z=-.22;p.pitch=-.35;p.h=Math.abs(wrap(p.h))<95?p.h:norm(p.h);say(p,'dive')}},
 // underwater his flippers are wings
 swim(p,inp,dt,w){const bob=!p.dash&&p.z>-1.3&&Math.hypot(inp.x,inp.y)<.12&&inSurf(p),goal=p.dash?TOP:bob?.12:CRUISE;p.v+=(goal-p.v)*Math.min(1,dt*(p.dash?1.5:bob?2:.9));let ix=clamp(inp.x,-1,1),iy=clamp(inp.y,-1,1);if(bob)iy=.4;if(w.lion&&w.lion.st!=='leave'&&Math.abs(iy)<.25)iy=clamp((-2.8-p.z)*.35,-.5,.4);const f=w.lion?null:aimFish(p,w);if(f&&Math.abs(ix)<.9){ix=clamp(ix*.6+f.off/20,-1,1);if(Math.abs(iy)<.9)iy=clamp(iy*.5+f.up*1.4,-1,1)}
  const g=ground(p.x,p.y),a=p.h*D,ahead=ground(p.x+Math.sin(a)*2.2,p.y+Math.cos(a)*2.2),low=Math.max(g,ahead)+.55;let want=iy*62*D;if(p.z<low+1.2)want=Math.max(want,mix(.55,-1.1,clamp((p.z-low)/1.2+.35,0,1)));p.pitch+=(want-p.pitch)*(1-Math.exp(-dt*4.2));p.turn+=(ix-p.turn)*(1-Math.exp(-dt*6));p.h=norm(p.h+p.turn*mix(150,112,ss(3,9,p.v))*dt);p.roll+=(p.turn*.95-p.roll)*(1-Math.exp(-dt*5));
  const c=Math.cos(p.pitch)*p.v*dt;p.x+=Math.sin(p.h*D)*c;p.y+=Math.cos(p.h*D)*c;p.z+=Math.sin(p.pitch)*p.v*dt;p.gone+=p.v*dt;fence(p);const top=sea(p.x,p.y,w.t)-.10,b=ground(p.x,p.y);p.z=Math.max(p.z,b+.24);
  if(p.z>=top){const up=Math.sin(p.pitch)*p.v;if(up>3&&b<-1){p.mode='fly';p.vz=Math.min(up*.9,4.8);p.vh=Math.cos(p.pitch)*p.v;p.peak=0;p.z=top;say(p,'leap',{v:p.v})}else{p.z=top;if(p.pitch>0)p.pitch*=1-Math.min(1,dt*9);p.top=true}}else if(p.z<top-.3)p.top=false;
  if(p.v>=TOP-.25&&!p.fast){p.fast=true;say(p,'fast')}else if(p.v<TOP-3)p.fast=false;if(b>-.30&&top-b<.42){p.mode='walk';p.v=Math.min(p.v,1.5);p.top=false;say(p,'land')}},
 fly(p,inp,dt,w){p.vz-=7.4*dt;p.z+=p.vz*dt;p.x+=Math.sin(p.h*D)*p.vh*dt;p.y+=Math.cos(p.h*D)*p.vh*dt;p.gone+=p.vh*dt;fence(p);p.h=norm(p.h+clamp(inp.x,-1,1)*50*dt);p.pitch+=(Math.atan2(p.vz,p.vh)-p.pitch)*Math.min(1,dt*9);p.roll*=1-Math.min(1,dt*3);const top=sea(p.x,p.y,w.t)-.1;p.peak=Math.max(p.peak,p.z-top);if(p.vz<0&&p.z<top){p.mode='swim';p.v=Math.hypot(p.vh,p.vz)*.93;p.z=top-.02;p.pitch=Math.min(-.3,p.pitch);if(p.peak>.3){p.leaps++;say(p,'splash',{n:p.leaps,peak:p.peak})}else say(p,'dip')}},
 // waiting for a wave: he turns to the beach and paddles until it lifts him
 wait(p,inp,dt,w){p.h=norm(p.h+wrap(180-p.h)*Math.min(1,dt*5));p.v+=(1.1-p.v)*Math.min(1,dt*3);p.y-=p.v*dt;p.pitch=0;p.z=sea(p.x,p.y,w.t)-.08;p.s+=dt;if(coming(p,w.t)<1.0||coming(p,w.t)>LONG-1){p.mode='surf';p.s=0;p.lean=0;p.k=Math.round(phase(p.y-shore(p.x),w.t));say(p,'surf')}},
 surf(p,inp,dt,w){p.s+=dt;p.lean+=(clamp(inp.x,-1,1)-p.lean)*Math.min(1,dt*5);const cam=inp.cam===undefined?180:inp.cam,side=Math.cos(cam*D)<0?-1:1;p.x=clamp(p.x+p.lean*side*3.6*dt,-34,34);const q=p.k*LONG-FAST*w.t-.75;p.y+=(q+shore(p.x)-p.y)*Math.min(1,dt*9);p.z=sea(p.x,p.y,w.t)+.02;p.v=FAST;p.h=norm(180-p.lean*side*26);p.roll=p.lean*side*.5;p.gone+=FAST*dt;if(q<1.6){p.mode='slide';p.v=5.2+p.good*1.5;p.slid=0;p.push=0;p.s=0;say(p,'beach')}},
 // on his belly over the wet sand. A few pushes with his flippers help
 slide(p,inp,dt,w){p.s+=dt;const up=(ground(p.x+Math.sin(p.h*D)*.6,p.y+Math.cos(p.h*D)*.6)-ground(p.x,p.y))/.6;p.v=Math.max(0,p.v-(1.62+Math.max(0,up-.05)*9)*dt);p.h=norm(p.h+clamp(inp.x,-1,1)*(inp.cam!==undefined?22:22)*dt);const d=p.v*dt;p.x+=Math.sin(p.h*D)*d;p.y+=Math.cos(p.h*D)*d;p.slid+=d;p.gone+=d;fence(p);p.z=ground(p.x,p.y);p.flap=Math.max(0,(p.flap||0)-dt*3.4);if(p.v<.22){p.mode='pop';p.s=0;const ft=Math.round(p.slid*3.281),rec=ft>p.best;p.best=Math.max(p.best,ft);say(p,'slid',{ft,rec})}},
 pop(p,inp,dt){p.s+=dt;p.z=ground(p.x,p.y);if(p.s>1.1){p.mode='walk';still(p)}},
 pick(p,inp,dt,w){p.s+=dt;p.z=ground(p.x,p.y);if(p.s>.55&&!p.carry){p.carry={i:p.want.i??-1};p.want.gone=true;if(p.want.take){w.next.n--;w.thief.done=true;w.thief.st='sulk';w.thief.t=0;say(p,'back')}else say(p,'got')}if(p.s>1.0){p.mode='walk';still(p)}},
 bow(p,inp,dt,w){p.s+=dt;p.z=ground(p.x,p.y);const a=Math.atan2(NEST.x-p.x,NEST.y-p.y)/D;p.h=norm(p.h+wrap(a-p.h)*Math.min(1,dt*6));if(p.s>.9&&p.carry){p.carry=null;w.nest.n++;say(p,'give',{n:w.nest.n})}if(p.s>2.1){p.mode='walk';still(p);if(w.nest.n===2&&!w.thief.done&&w.thief.st==='sit'){w.thief.st='go';w.thief.t=0;say(p,'sneak')}if(w.nest.n>=NEED){w.nest.eggs=2;w.nest.weeks=.001;p.mode='family';p.s=0;say(p,'eggs')}}},
 // ten weeks go by: five on the eggs, five while the chicks grow
 family(p,inp,dt,w){p.s+=dt;p.z=ground(p.x,p.y);const tx=NEST.x-1.05,ty=NEST.y+.65;p.x+=(tx-p.x)*Math.min(1,dt*2);p.y+=(ty-p.y)*Math.min(1,dt*2);p.h=norm(p.h+wrap(120-p.h)*Math.min(1,dt*3));const o=w.nest.weeks;w.nest.weeks=Math.min(WEEKS,Math.max(0,p.s-2)*WEEKS/9+.001);if(o<5&&w.nest.weeks>=5){w.nest.eggs=0;w.chicks=[0,1].map(i=>({i,x:NEST.x-.16+i*.32,y:NEST.y+.05,h:-40+i*60,v:0,size:.32,st:'nest',t:0,gone:0}));say(p,'hatch')}if(Math.floor(o)!==Math.floor(w.nest.weeks))say(p,'week',{n:Math.floor(w.nest.weeks)});if(p.s>12.2){p.mode='walk';still(p);w.chase=1;for(const c of w.chicks){c.st='run';c.size=1;c.t=0}say(p,'hungry')}},
 feed(p,inp,dt,w){p.s+=dt;p.z=ground(p.x,p.y);const c=w.chicks[0];if(c){const a=Math.atan2(c.x-p.x,c.y-p.y)/D;p.h=norm(p.h+wrap(a-p.h)*Math.min(1,dt*3))}if(p.s>3.4){p.mode='walk';still(p);w.chase=3;say(p,'fed')}}};
function fence(p){const R=p.mode==='walk'||p.mode==='slide'?WIDE:SIDE,o=[p.x,p.y];p.x=clamp(p.x,-R,R);p.y=clamp(p.y,INLAND,OUT);if(p.y<2&&p.y>-6)p.x=clamp(p.x,-WIDE,WIDE);const out=o[0]!==p.x||o[1]!==p.y;if(out&&!p.edge){p.edge=true;say(p,'edge')}if(!out&&Math.abs(p.x)<R-4&&p.y<OUT-5&&p.y>INLAND+3)p.edge=false;if(p.y>1&&Math.abs(p.x)>WIDE&&p.y<12)p.y+=.02}
// ---------- Fish ----------
const FISH=22,FULL=6;
function school(p,dt,w){p.full=Math.max(0,(p.full||0)-dt);const F=w.school;F.a+=dt*.045;const fx=Math.sin(F.a*1.3)*34-4,fy=80+Math.cos(F.a)*17;F.x+=(fx-F.x)*dt*.4;F.y+=(fy-F.y)*dt*.4;F.z=Math.max(ground(F.x,F.y)+2.1,-5.2);if(!w.fish)w.fish=Array.from({length:FISH},(_,i)=>newFish(F,i));
 const wet=p.mode==='swim'||p.mode==='fly',b=beak(p),far=Math.hypot(p.x-F.x,p.y-F.y);if(far>34&&w.fish.filter(f=>!f.got).length<12)w.fish=w.fish.map((f,i)=>f.got?newFish(F,i):f);
 for(const f of w.fish){if(f.got){f.got+=dt;continue}const a=f.a+w.t*f.w,r=f.r*(1+.15*Math.sin(w.t*.7+f.i)),tx=F.x+Math.cos(a)*r,ty=F.y+Math.sin(a)*r,tz=F.z+f.up+.25*Math.sin(w.t+f.i*2);let vx=(tx-f.x)*1.6,vy=(ty-f.y)*1.6,vz=(tz-f.z)*1.6,s=Math.hypot(vx,vy,vz),cap=2.4;const dx=f.x-p.x,dy=f.y-p.y,dz=f.z-p.z,d=Math.hypot(dx,dy,dz)||1;if(wet&&d<3.4){const k=(3.4-d)/3.4*6;vx+=dx/d*k;vy+=dy/d*k;vz+=dz/d*k*.6;cap=3.1;s=Math.hypot(vx,vy,vz)}if(s>cap){vx*=cap/s;vy*=cap/s;vz*=cap/s}const e=Math.min(1,dt*5);f.vx+=(vx-f.vx)*e;f.vy+=(vy-f.vy)*e;f.vz+=(vz-f.vz)*e;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z=clamp(f.z+f.vz*dt,ground(f.x,f.y)+.3,-.7);
  if(p.mode==='swim'&&!(p.full>0)&&Math.hypot(f.x-b[0],f.y-b[1],f.z-b[2])<.72){f.got=.001;p.full=.55;p.ate++;say(p,'fish',{n:p.ate})}}}
const newFish=(F,i)=>{const a=i*2.4;return{i,a,r:.9+(i%5)*.55,w:.55+.2*hash(i,2),up:(hash(i,7)-.5)*2,x:F.x+Math.cos(a)*2,y:F.y+Math.sin(a)*2,z:F.z,vx:0,vy:0,vz:0,got:0}};
const beak=(p,d=.42)=>[p.x+Math.sin(p.h*D)*Math.cos(p.pitch)*d,p.y+Math.cos(p.h*D)*Math.cos(p.pitch)*d,p.z+Math.sin(p.pitch)*d];
// a fish close in front of him: he turns toward it a little by himself
function aimFish(p,w){if(!w.fish)return null;let b=null,s=6.5;for(const f of w.fish){if(f.got)continue;const dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy,f.z-p.z);if(d>s)continue;const off=wrap(Math.atan2(dx,dy)/D-p.h);if(Math.abs(off)>42)continue;s=d;b={off,up:clamp(Math.atan2(f.z-p.z,Math.hypot(dx,dy))/(62*D)-p.pitch/(62*D)*.4,-1,1),d}}return b}
// ---------- The sea lion: fast, but he can't turn as quickly ----------
const DODGES=3;
function hunt(p,w,rnd){w.lion={x:p.x-Math.sin(p.h*D)*24,y:p.y-Math.cos(p.h*D)*24,z:-3,h:p.h,pitch:0,v:6,st:'chase',t:0,n:0,rnd,turned:0,roll:0};say(p,'lion')}
function lion(p,dt,w){const l=w.lion;if(!l)return;l.t+=dt;const dx=p.x-l.x,dy=p.y-l.y,dz=p.z-l.z,d=Math.hypot(dx,dy,dz)||1,wet=p.mode==='swim'||p.mode==='fly',to=norm(Math.atan2(dx,dy)/D);let want=l.h,goal=6,up=0,rate=95;
 if(l.st==='chase'){if(!wet||ground(p.x,p.y)>-1.6){want=norm(l.h+30);goal=3}else{want=to;up=clamp(Math.atan2(dz,Math.hypot(dx,dy)),-.8,.8);goal=Math.max(5,Math.min(p.v+clamp((d-2)*.45,.5,5),13));if(d<4.2&&l.t>2.6){l.st='lunge';l.t=0;l.turned=0;l.last=p.h;l.side=l.rnd()<.5?-1:1;say(p,'lunge',{side:l.side})}}}
 else if(l.st==='lunge'){want=to;up=clamp(Math.atan2(dz,Math.hypot(dx,dy)),-.8,.8);goal=p.v+clamp((d-2.7)*1.4,-2.5,2);l.turned+=Math.abs(wrap(p.h-l.last));l.last=p.h;if(l.turned>46){l.n++;l.st='past';l.t=0;l.v=11;say(p,'dodge',{n:l.n});if(l.n>=DODGES){l.st='leave';say(p,'safe')}}else if(l.t>2.3){l.st='past';l.t=0;l.v=11;p.v=TOP;say(p,'nip')}}
 else if(l.st==='past'){goal=9;rate=26;want=to;if(l.t>2.1){l.st='chase';l.t=0}}else{goal=5.5;want=norm(20+l.n*0);up=-.1;rate=60;if(l.t>16){w.lion=null;return}}
 l.v+=(goal-l.v)*Math.min(1,dt*2.2);const o=clamp(wrap(want-l.h),-rate*dt,rate*dt);l.h=norm(l.h+o);l.roll+=(clamp(o/dt/90,-1,1)*.7-l.roll)*Math.min(1,dt*4);l.pitch+=(up-l.pitch)*Math.min(1,dt*3);const c=Math.cos(l.pitch)*l.v*dt;l.x+=Math.sin(l.h*D)*c;l.y+=Math.cos(l.h*D)*c;l.z+=Math.sin(l.pitch)*l.v*dt;if(d<2&&l.st!=='leave'){l.x-=dx/d*(2-d);l.y-=dy/d*(2-d)}
 const g=ground(l.x,l.y);if(g>-1.7){l.y+=6*dt;l.h=norm(l.h+wrap(0-l.h)*Math.min(1,dt*3))}l.z=clamp(l.z,g+.7,-.7)}
// ---------- Catching a wave ----------
const SURF=[13,42];
const inSurf=p=>{const q=p.y-shore(p.x);return p.mode==='swim'&&q>SURF[0]&&q<SURF[1]&&Math.abs(p.x)<WIDE-4};
// press when the wave is right behind him. Early is fine, too: then he paddles until it comes
function go(p,w){if(!inSurf(p)||p.z<-2.4)return false;const d=coming(p,w.t);if(d>15&&d<LONG-1.5){say(p,'early');return false}p.good=d<5.2||d>LONG-1.5?1:d<9?.55:.25;p.mode='wait';p.s=0;p.pitch=0;p.dash=false;say(p,'paddle',{good:p.good});return true}
function push(p){if(p.mode!=='slide'||p.push>=5||p.v<.7||p.flap>.35)return false;p.push++;p.flap=1;p.v+=.62;say(p,'push',{n:p.push});return true}
// ---------- Pebbles ----------
const near=(p,o,d)=>Math.hypot(p.x-o.x,p.y-o.y)<d;
const pebble=(p,w)=>{let b=null,d=1.0;for(const q of w.pebbles){if(q.gone)continue;const e=Math.hypot(q.x-p.x,q.y-p.y);if(e<d){d=e;b=q}}return b};
function pick(p,w){if(p.mode!=='walk'||p.carry)return false;const b=pebble(p,w);if(!b)return false;still(p);p.want=b;p.mode='pick';p.s=0;p.h=norm(Math.atan2(b.x-p.x,b.y-p.y)/D);const a=p.h*D;p.x=b.x-Math.sin(a)*.34;p.y=b.y-Math.cos(a)*.34;say(p,'bend');return true}
const canTake=(p,w)=>w.thief.st==='smug'&&near(p,NEXT,1.7);
function takeBack(p,w){if(p.mode!=='walk'||p.carry||!canTake(p,w))return false;still(p);p.want={take:true};p.mode='pick';p.s=0;p.h=norm(Math.atan2(NEXT.x-p.x,NEXT.y-p.y)/D);say(p,'honk');return true}
function give(p,w){if(p.mode!=='walk'||!p.carry||!near(p,NEST,1.7)||w.nest.n>=NEED)return false;still(p);p.mode='bow';p.s=0;say(p,'bow');return true}
// the neighbor waits until nobody is looking
function thief(p,dt,w){const q=w.thief;q.t+=dt;const walkTo=(x,y,v)=>{const d=Math.hypot(x-q.x,y-q.y),to=Math.atan2(x-q.x,y-q.y)/D,o=wrap(to-q.h);q.h=norm(q.h+clamp(o,-200*dt,200*dt));q.v+=((d>.06?Math.min(v,d*3)*clamp(1.1-Math.abs(o)/70,0,1):0)-q.v)*Math.min(1,dt*6);q.x+=Math.sin(q.h*D)*q.v*dt;q.y+=Math.cos(q.h*D)*q.v*dt;return d};
 if(q.st==='go'){if(walkTo(NEST.x+.66,NEST.y-.42,.95)<.12){q.st='grab';q.t=0}}else if(q.st==='grab'){q.v=0;q.h=norm(q.h+wrap(Math.atan2(NEST.x-q.x,NEST.y-q.y)/D-q.h)*Math.min(1,dt*8));if(q.t>.6&&!q.has){q.has=true;w.nest.n--;say(p,'stolen')}if(q.t>1.1){q.st='home';q.t=0}}else if(q.st==='home'){if(walkTo(NEXT.x+.1,NEXT.y-.62,1.15)<.12){q.st='drop';q.t=0}}else if(q.st==='drop'){q.v=0;q.h=norm(q.h+wrap(0-q.h)*Math.min(1,dt*6));if(q.t>.7&&q.has){q.has=false;w.next.n++;q.st='smug';say(p,'smug')}}else q.v=0}
// ---------- The chicks: whoever runs the fastest eats first ----------
const WEEKS=10,RUN=30;
function chicks(p,dt,w){for(const c of w.chicks){c.t+=dt;if(c.st==='nest'){c.size=mix(.32,1,ss(5,10,w.nest.weeks));c.v=0;continue}const feed=p.mode==='feed',back=feed?.48:.62,a=p.h*D,side=(c.i?1:-1)*(feed?.30:.38),tx=feed?p.x+Math.sin(a)*back+Math.cos(a)*side:p.x-Math.sin(a)*back+Math.cos(a)*side,ty=feed?p.y+Math.cos(a)*back-Math.sin(a)*side:p.y-Math.cos(a)*back-Math.sin(a)*side,d=Math.hypot(tx-c.x,ty-c.y),to=Math.atan2(tx-c.x,ty-c.y)/D;
  if(c.st==='trip'){c.v*=1-Math.min(1,dt*2.4);if(c.t>1.15){c.st='run';c.t=0}}else{const go=w.chase===2&&!feed?0:1,o=wrap(to-c.h);if(d>.14){c.h=norm(c.h+clamp(o,-260*dt,260*dt));c.v+=(Math.min(2.45,.3+d*1.8)*clamp(1.15-Math.abs(o)/100,.1,1)*go-c.v)*Math.min(1,dt*5)}else{c.v*=1-Math.min(1,dt*9);const f=wrap(Math.atan2(p.x-c.x,p.y-c.y)/D-c.h);c.h=norm(c.h+f*Math.min(1,dt*7))}if(w.chase===1&&c.v>1.75&&c.t>3.2+c.i*1.7+hash(Math.floor(p.t),c.i)*2){c.st='trip';c.t=0;say(p,'trip',{i:c.i})}}
  c.x+=Math.sin(c.h*D)*c.v*dt;c.y+=Math.cos(c.h*D)*c.v*dt}
 if(w.chicks.length===2){const[a,b]=w.chicks,d=Math.hypot(a.x-b.x,a.y-b.y)||.01;if(d<.3&&a.st!=='nest'){const k=(.3-d)/2/d;a.x+=(a.x-b.x)*k;a.y+=(a.y-b.y)*k;b.x-=(a.x-b.x)*k;b.y-=(a.y-b.y)*k}}
 if(w.chase===1&&p.mode==='walk'&&p.v>.7&&w.chicks.some(c=>Math.hypot(c.x-p.x,c.y-p.y)<4.5)){const o=w.run;w.run=Math.min(RUN,w.run+p.v*dt);if(o<RUN&&w.run>=RUN)say(p,'enough')}}
function feed(p,w){if(p.mode!=='walk'||w.chase!==1||w.run<RUN)return false;still(p);p.mode='feed';p.s=0;say(p,'feed');return true}
const api={D,NEST,NEXT,WIDE,INLAND,OUT,SIDE,CELL,X0,Y0,NX,NY,LONG,FAST,PERIOD,TALL,CRUISE,TOP,MPH,NEED,PEBBLES,FISH,FULL,DODGES,SURF,WEEKS,RUN,shore,slant,road,hills,ground,wave,sea,phase,swash,coming,make,world,step,beak,aimFish,hunt,inSurf,go,push,near,pebble,pick,canTake,takeBack,give,feed,clamp,mix,wrap,norm,ss,bumps,hash,fract,net:()=>{if(!net)make_net();return net}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PENGSIM=api;
})(typeof window!=='undefined'?window:globalThis);
