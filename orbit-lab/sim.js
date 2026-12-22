// Orbit Lab flight physics. No graphics in here, so tests.js can fly whole missions with it.
// World scale: every distance is 1/10 of the real one and gravity is the real strength, so
// speeds and times come out at 1/sqrt(10) (about 1/3.16) of real life. Units: metres, seconds, tonnes, kN.
// Frame: Earth-centred, not rotating, +Y is north, everything orbits counter-clockwise seen from the north.
(function(root){
'use strict';
const G0=9.80665, REAL=Math.sqrt(10), TAU=Math.PI*2;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>Math.sqrt(dot(a,a)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]}, mad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],
 clamp=(x,a,b)=>x<a?a:x>b?b:x;
const rotY=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]};
const V={add,sub,mul,dot,len,cross,norm,mad,clamp,rotY};

const BODY={
 earth:{name:'Earth',R:637100,mu:3.986004e12,w:TAU/(86164.1/REAL),air:60000,H:6500,rho0:1.225,soi:92.4e6,phase:0},
 moon:{name:'Moon',R:173740,mu:4.9028e10,w:0,air:0,soi:6.61e6,D:38.44e6,phase:Math.PI}
};
// The Sun and planets. D is the distance from the Sun. Paths are circles in one flat plane, a small simplification.
const AU=1.495979e10,YEAR=365.256*86400/REAL;
BODY.sun={name:'the Sun',R:6.957e7,mu:1.32712e18,w:0,air:0,soi:Infinity,phase:0};
BODY.earth.D=AU;BODY.earth.up='sun';BODY.moon.up='earth';
Object.assign(BODY,{
 mercury:{name:'Mercury',D:.3871*AU,R:243970,mu:2.2032e11,w:TAU/(58.646*86400/REAL),air:0,soi:1.124e7,phase:0,up:'sun'},venus:{name:'Venus',D:.7233*AU,R:605180,mu:3.24859e12,w:-TAU/(243.02*86400/REAL),air:70000,H:5800,rho0:65,push:1,soi:6.162e7,phase:0,up:'sun'},
 mars:{name:'Mars',D:1.5237*AU,R:338950,mu:4.28284e11,w:TAU/(88642.7/REAL),air:50000,H:8000,rho0:.02,push:.006,soi:57.7e6,phase:0,up:'sun'},
 jupiter:{name:'Jupiter',D:5.2029*AU,R:6991100,mu:1.26687e15,w:TAU/(35730/REAL),air:0,soi:4.82e9,phase:0,giant:1,up:'sun'},saturn:{name:'Saturn',D:9.5367*AU,R:5823200,mu:3.79312e14,w:TAU/(38360/REAL),air:0,soi:5.46e9,phase:0,giant:1,up:'sun'},
 uranus:{name:'Uranus',D:19.189*AU,R:2536200,mu:5.79394e13,w:-TAU/(62060/REAL),air:0,soi:5.18e9,phase:0,giant:1,up:'sun'},neptune:{name:'Neptune',D:30.07*AU,R:2462200,mu:6.83653e13,w:TAU/(58000/REAL),air:0,soi:8.66e9,phase:0,giant:1,up:'sun'}});
const E=BODY.earth, M=BODY.moon, SUN=BODY.sun, KIDS={earth:['moon'],sun:['mars','venus','mercury','jupiter','saturn','uranus','neptune','earth']}; // the worlds a ship can visit
for(const[k,a]of Object.entries({mercury:.4,venus:5.2,earth:1+Math.PI,mars:0,jupiter:2.4,saturn:.2,uranus:3.6,neptune:5.6})){const b=BODY[k];b.n=Math.sqrt(SUN.mu/Math.pow(b.D,3));b.theta0=a}
// Mars, Venus and Jupiter start so that their first launch windows open about 12 days into a flight
for(const m of[BODY.mars,BODY.venus,BODY.jupiter]){const tof=Math.PI*Math.sqrt(Math.pow((AU+m.D)/2,3)/SUN.mu);m.theta0=E.theta0+Math.PI-m.n*tof+(E.n-m.n)*12*86400}
M.n=Math.sqrt(E.mu/Math.pow(M.D,3)); M.w=M.n; M.theta0=1.9;
const PAD={lat:0,lon:-50.6};            // on the Equator, on the coast of Brazil
E.phase=.35-PAD.lon*Math.PI/180;        // the pad starts in morning sunshine
const height={earth:()=>0,moon:()=>0,mars:()=>0,venus:()=>0,mercury:()=>0,sun:()=>0,jupiter:()=>0,saturn:()=>0,uranus:()=>0,neptune:()=>0};  // the page swaps in the real terrain (metres above R)

const llDir=(la,lo)=>{la*=Math.PI/180;lo*=Math.PI/180;return[Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)]};
const spin=(b,t)=>b==='moon'?M.theta0+Math.PI+M.n*t:(BODY[b].phase||0)+(BODY[b].w||0)*t;   // the same side of the Moon always faces Earth
const toFixed_=(b,r,t)=>rotY(r,-spin(b,t)), fromFixed=(b,r,t)=>rotY(r,spin(b,t));
// where a world is, and how fast it moves, seen from the world it goes around
const place=(b,t)=>{const o=BODY[b],a=o.theta0+o.n*t;return[o.D*Math.cos(a),0,-o.D*Math.sin(a)]};
const pace=(b,t)=>{const o=BODY[b],a=o.theta0+o.n*t,k=o.D*o.n;return[-k*Math.sin(a),0,-k*Math.cos(a)]};
const fromSun=(b,t)=>b==='sun'?[0,0,0]:b==='moon'?add(place('moon',t),place('earth',t)):place(b,t);
const moonPos=t=>place('moon',t),moonVel=t=>pace('moon',t);
const ground=(b,r,t)=>height[b](norm(toFixed_(b,r,t)));
const airVel=(b,r)=>cross([0,BODY[b].w,0],r);

// ---------- Orbits (two-body, solved exactly) ----------
function orbit(r,v,mu,t){
 const h=cross(r,v),hm=len(h)||1e-9,rm=len(r),v2=dot(v,v);
 const ev=sub(mul(r,(v2-mu/rm)/mu),mul(v,dot(r,v)/mu));let e=len(ev);
 const P=e>1e-7?mul(ev,1/e):mul(r,1/rm);if(e<=1e-7)e=0;if(Math.abs(e-1)<1e-9)e=1+1e-9;
 const W=mul(h,1/hm),Q=cross(W,P),p=hm*hm/mu,a=p/(1-e*e),nu=Math.atan2(dot(r,Q),dot(r,P));
 const o={mu,e,a,p,P,Q,W,h:hm,nu,t,rp:p/(1+e),ra:e<1?a*(1+e):Infinity,inc:Math.acos(clamp(W[1],-1,1))*180/Math.PI};
 o.n=Math.sqrt(mu/Math.abs(a*a*a));o.T=e<1?TAU/o.n:Infinity;o.tp=t-meanOf(o,nu)/o.n;return o;
}
function meanOf(o,nu){
 if(o.e<1){const x=2*Math.atan2(Math.sqrt(1-o.e)*Math.sin(nu/2),Math.sqrt(1+o.e)*Math.cos(nu/2));return x-o.e*Math.sin(x)}
 const x=2*Math.atanh(clamp(Math.sqrt((o.e-1)/(o.e+1))*Math.tan(nu/2),-1+1e-15,1-1e-15));return o.e*Math.sinh(x)-x;
}
function nuAt(o,t){
 let m=(t-o.tp)*o.n,x;const e=o.e;
 if(e<1){m=m-TAU*Math.round(m/TAU);x=e>.7?(m<0?-Math.PI:Math.PI):m+e*Math.sin(m);
  for(let i=0;i<60;i++){const d=(x-e*Math.sin(x)-m)/(1-e*Math.cos(x));x-=d;if(Math.abs(d)<1e-12)break}
  return 2*Math.atan2(Math.sqrt(1+e)*Math.sin(x/2),Math.sqrt(1-e)*Math.cos(x/2))}
 x=Math.asinh(m/e);for(let i=0;i<80;i++){const d=(e*Math.sinh(x)-x-m)/(e*Math.cosh(x)-1);x-=d;if(Math.abs(d)<1e-12)break}
 return 2*Math.atan(Math.sqrt((e+1)/(e-1))*Math.tanh(x/2));
}
function atNu(o,nu){const c=Math.cos(nu),s=Math.sin(nu),r=o.p/(1+o.e*c),k=o.mu/o.h;
 return{r:add(mul(o.P,r*c),mul(o.Q,r*s)),v:add(mul(o.P,-k*s),mul(o.Q,k*(o.e+c)))}}
const at=(o,t)=>atNu(o,nuAt(o,t));
// next time (after t) the orbit crosses a radius, going up (up=1) or down (up=-1)
function crossing(o,rad,up,t){
 const c=(o.p/rad-1)/o.e;if(!(c>=-1&&c<=1))return Infinity;
 let x=o.tp+meanOf(o,up*Math.acos(c))/o.n;if(o.e<1){x+=Math.ceil((t-x)/o.T)*o.T}
 return x>=t-1e-6?x:Infinity;
}
const nextPe=(o,t)=>o.e<1?o.tp+Math.ceil((t-o.tp)/o.T-1e-9)*o.T:(o.tp>=t?o.tp:Infinity);
const nextAp=(o,t)=>o.e<1?o.tp+(Math.ceil((t-o.tp)/o.T-.5-1e-9)+.5)*o.T:Infinity;

// Follow the path ahead across Earth's and the Moon's gravity zones ("patched conics", as in Kerbal).
function predict(b,r,v,t,max=3){
 const out=[];
 for(let k=0;k<max;k++){
  const B=BODY[b],o=orbit(r,v,B.mu,t),s={body:b,o,t0:t,t1:Infinity,end:'loop'};out.push(s);
  if(o.rp<B.R){const x=len(r)>B.R?crossing(o,B.R,-1,t):t;if(x<s.t1){s.t1=x;s.end='impact'}}
  if(B.soi<Infinity&&(o.ra>B.soi||o.e>=1)){const x=crossing(o,B.soi,1,t);if(x<s.t1){s.t1=x;s.end='leave'}}
  for(const c of KIDS[b]||[]){const C=BODY[c];if(o.ra<C.D-C.soi||o.rp>C.D+C.soi)continue; // will the path meet a moon or planet?
   const lim=Math.min(s.t1,t+(o.e<1?o.T:b==='sun'?YEAR*9:1e7)),gap=x=>len(sub(at(o,x).r,place(c,x)))-C.soi,edge=C.soi*3e-4;let x=t,seen=gap(t)>edge,px=x;
   for(let i=0;i<5000&&x<lim;i++){
    const q=at(o,x),d=len(sub(q.r,place(c,x)))-C.soi;if(d>edge)seen=true;
    if(seen&&d<=0){let lo=px,hi=x;for(let j=0;j<44;j++){const m=(lo+hi)/2;gap(m)>0?lo=m:hi=m}
     s.t1=hi;s.end=c;break}
    px=x;x+=Math.max(b==='sun'?900:40,Math.abs(d)/(1.6*(b==='sun'?len(sub(q.v,pace(c,x)))*1.5+400:len(q.v)+330)));
   }
  }
  s.t2=s.t1===Infinity?t+(o.e<1?o.T:b==='sun'?YEAR*6:2e5):s.t1;
  if(s.end==='loop'||s.end==='impact')break;
  const q=at(o,s.t1);t=s.t1;
  if(BODY[s.end]){r=sub(q.r,place(s.end,t));v=sub(q.v,pace(s.end,t));b=s.end}
  else if(B.up){r=add(q.r,place(b,t));v=add(q.v,pace(b,t));b=B.up}
  else break;
 }
 return out;
}

// ---------- Rocket parts ----------
const ENG={
 // big engines for the first stage
 puffin:{name:'Puffin',thrust:330,vac:300,sea:275,mass:1.4,note:'Light and thrifty. Weak push.'},
 bison:{name:'Bison',thrust:560,vac:295,sea:270,mass:2.1,note:'A strong all-rounder.'},
 mammoth:{name:'Mammoth',thrust:1000,vac:282,sea:258,mass:3.4,note:'Huge push. Gulps fuel.'},
 // space engines for the second stage
 firefly:{name:'Firefly',thrust:60,vac:385,sea:120,mass:.35,note:'Sips fuel. Very gentle push.'},
 hawk:{name:'Hawk',thrust:130,vac:350,sea:150,mass:.6,note:'Balanced push and fuel use.'},
 rhino:{name:'Rhino',thrust:240,vac:325,sea:190,mass:1.1,note:'Big push, thirsty.'},
 pip:{name:'Lander engine',thrust:45,vac:320,sea:100,mass:.4,note:'Small and steady.'}
};
const PAY={
 capsule:{name:'Test capsule',mass:4},weather:{name:'Weather satellite',mass:5},mapper:{name:'Map satellite',mass:5},
 relay:{name:'Phone satellite',mass:4.5},probe:{name:'Space probe',mass:4},orbiter:{name:'Moon orbiter',mass:4},lander:{name:'Moon lander',mass:0,lander:1}
};
const LANDER={fuel:1.9,dry:3.1};
function stagesOf(d){
 const s=[];
 const mk=(n,e,f)=>({n,e,fuel:f,max:f,dry:.25+f*.07+ENG[e].mass});
 s.push(mk('Stage 1',d.e1,d.f1),mk('Stage 2',d.e2,d.f2));
 if(PAY[d.pay].lander)s.push({n:'Lander',e:'pip',fuel:d.f3||LANDER.fuel,max:d.f3||LANDER.fuel,dry:LANDER.dry,lander:1});
 return s;
}
const BOOST={thrust:130,vac:250,fuel:3.2,dry:.5};
const massOf=s=>s.stages.reduce((m,x)=>m+x.dry+x.fuel,0)+(s.pay?PAY[s.pay].mass:0)+(s.boost?s.boost.n*(BOOST.dry+s.boost.fuel):0);
// speed budget ("delta-v") of each stage in a vacuum, first stage first
function budget(s){
 let m=massOf(s);const out=[];
 s.stages.forEach((x,i)=>{
  const g=ENG[x.e];let f=x.fuel,ve=g.vac*G0,dv=0;
  if(i===0&&s.boost&&s.boost.n&&s.boost.fuel>0){ // boosters burn beside stage 1
   const nb=s.boost.n,md=g.thrust/(g.vac*G0),mb=nb*BOOST.thrust/(BOOST.vac*G0),tb=nb*s.boost.fuel/mb,use=Math.min(f,md*tb),b=nb*s.boost.fuel;
   const vm=(g.thrust+nb*BOOST.thrust)/(md+mb);dv+=vm*Math.log(m/(m-use-b));m-=use+b+nb*BOOST.dry;f-=use;
  }
  dv+=ve*Math.log(m/(m-f));m-=f+x.dry;out.push({name:x.n,dv,fuel:x.fuel,max:x.max});
 });return out;
}
const isp=(g,p)=>g.vac+(g.sea-g.vac)*p;
function maxThrust(s,p){const x=s.stages[0];if(!x||x.fuel<=0)return 0;const g=ENG[x.e];return g.thrust*isp(g,p)/g.vac}
function liftoffPush(d){const s={stages:stagesOf(d),pay:d.pay,boost:d.b?{n:d.b,fuel:BOOST.fuel}:null};
 return (maxThrust(s,1)+(d.b||0)*BOOST.thrust*.92)/(massOf(s)*G0)}
function burnTime(s,dv){ // seconds at full power, across stages
 let t=0,m=massOf(s);if(s.boost)m-=s.boost.n*(BOOST.dry+s.boost.fuel);
 for(const x of s.stages){const g=ENG[x.e],ve=g.vac*G0,md=g.thrust/ve,cap=x.fuel>0?ve*Math.log(m/(m-x.fuel)):0;
  if(dv<=cap)return t+m*(1-Math.exp(-dv/ve))/md;dv-=cap;t+=x.fuel/md;m-=x.fuel+x.dry}
 return t;
}

// ---------- A flight ----------
// The whole flight is plain data, so it can be saved, copied and rewound.
function launchState(design,plan){
 const d=llDir(PAD.lat,PAD.lon);
 return{t:0,body:'earth',status:'pad',fix:d,r:[0,0,0],v:[0,0,0],dir:[1,0,0],face:[0,0,-1],design:{...design},plan:{...plan},
  stages:stagesOf(design),boost:design.b?{n:design.b,fuel:BOOST.fuel}:null,pay:design.pay,ign:false,thr:0,sas:'manual',pitch:90,head:plan.head,ref:'surface',
  warp:1,auto:null,autoStage:true,node:null,burn:null,ver:0,used:0,maxQ:0,topAlt:0,ev:[],sats:[],why:'',chute:0,spaceT:0};
}
// head start: already circling the Earth with a full second stage
function orbitState(design,plan,alt=80000){
 const s=launchState(design,plan);s.stages.shift();s.boost=null;s.ign=true;s.status='fly';
 const r=E.R+alt,a=spin('earth',0)+PAD.lon*Math.PI/180;s.r=[r*Math.cos(a),0,-r*Math.sin(a)];s.v=mul([-Math.sin(a),0,-Math.cos(a)],Math.sqrt(E.mu/r));
 s.dir=norm(s.v);s.sas='pro';s.ref='orbit';s.topAlt=alt;s.headStart=true;
 s.stages[0].fuel=s.stages[0].max=Math.round(s.stages[0].max*(s.headFuel||.86)*10)/10;return s;
}
const say=(s,k,x)=>{s.ev.push({k,x})};
function frame(s){const up=norm(s.r);let east=cross([0,1,0],up);if(len(east)<1e-6)east=[0,0,-1];east=norm(east);return{up,east,north:cross(up,east)}}
function aim(f,pitch,head){const p=pitch*Math.PI/180,h=head*Math.PI/180;
 return add(mul(f.up,Math.sin(p)),mul(add(mul(f.north,Math.cos(h)),mul(f.east,Math.sin(h))),Math.cos(p)))}
function anglesOf(s){const f=frame(s),u=clamp(dot(s.dir,f.up),-1,1);const p=Math.asin(u)*180/Math.PI;
 let h=Math.atan2(dot(s.dir,f.east),dot(s.dir,f.north))*180/Math.PI;if(h<0)h+=360;if(p>88.5)h=s.head;return{pitch:p,head:h}}
const vRef=s=>s.ref==='surface'?sub(s.v,airVel(s.body,s.r)):s.v;
function sasDir(s,mode){
 const f=frame(s);if(mode==='manual')return aim(f,s.pitch,s.head);
 const v=vRef(s);if(len(v)<.5)return mode==='retro'||mode==='pro'?f.up:s.dir;
 const P=norm(v),N=norm(cross(s.r,v));
 if(mode==='pro')return P;if(mode==='retro')return mul(P,-1);if(mode==='north')return N;if(mode==='south')return mul(N,-1);
 if(mode==='out')return cross(P,N);if(mode==='in')return cross(N,P);
 if(mode==='node'){if(s.burn)return s.burn.dir;const n=nodeInfo(s);return n?n.dir:s.dir}
 return s.dir;
}
function turn(s,want,dt,rate){
 const c=clamp(dot(s.dir,want),-1,1),a=Math.acos(c),mx=rate*dt*Math.PI/180;
 if(a<=mx||a<1e-6){s.dir=want;return}
 let ax=cross(s.dir,want);if(len(ax)<1e-6)ax=cross(s.dir,Math.abs(s.dir[1])<.9?[0,1,0]:[1,0,0]);ax=norm(ax);
 const k=Math.cos(mx),q=Math.sin(mx);s.dir=norm(add(mul(s.dir,k),mul(cross(ax,s.dir),q)));
}
const thick=(s,alt)=>{const B=BODY[s.body];return B.air&&alt<B.air?Math.exp(-Math.max(alt,0)/B.H)*(1-Math.max(alt,0)/B.air):0}, // how much air is left at this height, 0 to 1
 press=(s,alt)=>thick(s,alt)*(BODY[s.body].push||1);
const area=s=>s.chute?900*s.chute:s.stages.length===1&&s.stages[0].lander?(s.body==='venus'?30:18):s.stages.length?1.7+(s.boost?s.boost.n*.35:0):3.2;

function pressStage(s){
 if(s.status==='crash')return'';
 if(!s.ign){s.ign=true;if(s.thr===0)s.thr=1;say(s,'ignite');return'ignite'}
 if(s.boost){say(s,'dropBoost',s.boost.n);s.boost=null;s.ver++;return'boost'}
 if(s.stages.length>1){say(s,'drop',s.stages.shift());s.ver++;return'drop'}
 if(s.pay&&s.stages.length===1&&!s.stages[0].lander)return release(s);
 return'';
}
function release(s){
 if(s.pay==='capsule'){say(s,'drop',s.stages.shift());s.thr=0;s.ver++;return'capsule'}
 if(!s.pay||PAY[s.pay].lander)return'';
 const o=orbit(s.r,s.v,BODY[s.body].mu,s.t);
 s.sats.push({kind:s.pay,body:s.body,r:s.r.slice(),v:s.v.slice(),t:s.t});say(s,'release',{kind:s.pay,o});s.pay=null;s.thr=0;s.ver++;return'release';
}
const stageHasFuel=s=>s.ign&&(s.boost?s.boost.fuel>0.02:s.stages.length>1&&s.stages[0].fuel>s.stages[0].max*.02);

function crash(s,why){s.status='crash';s.why=why;s.thr=0;s.warp=1;s.auto=null;s.warpTo=null;say(s,'crash',why)}
function settle(s,alt){ // touching the ground
 if(BODY[s.body].giant)return crash(s,'gas');
 const B=BODY[s.body],rel=sub(s.v,airVel(s.body,s.r)),up=norm(s.r),vv=dot(rel,up),vh=len(mad(rel,up,-vv)),tilt=Math.acos(clamp(dot(s.dir,up),-1,1))*180/Math.PI;
 s.touch={vv:-vv,vh,tilt};
 const legs=s.stages.length===1&&s.stages[0].lander,cap=!s.stages.length&&s.pay==='capsule';
 if(cap&&-vv<14){s.status='landed'}
 else if(!legs)return crash(s,cap?'fast':'legs');
 else if(-vv>8)return crash(s,'fast');else if(vh>6)return crash(s,'side');else if(tilt>32)return crash(s,'tilt');
 else s.status='landed';
 s.fix=norm(toFixed_(s.body,s.r,s.t));s.thr=0;s.auto=null;s.warp=1;s.dir=up;s.ver++;say(s,'touch',s.touch);
}
function hold(s){ // sitting on the ground, turning with the planet
 const B=BODY[s.body],h=B.R+height[s.body](s.fix);s.r=mul(fromFixed(s.body,s.fix,s.t),h);s.v=airVel(s.body,s.r);
 const f=frame(s);s.dir=f.up;
}
const airAlt=s=>len(s.r)-BODY[s.body].R;
const inAir=s=>airAlt(s)<BODY[s.body].air;
const engineOn=s=>s.ign&&((s.thr>0&&s.stages[0]&&s.stages[0].fuel>0)||(s.boost&&s.boost.fuel>0));

function tick(s,dt){ // one small step with engines, air and gravity
 const B=BODY[s.body],alt=airAlt(s),p=press(s,alt),st=s.stages[0];let F=0;
 if(s.ign&&st&&st.fuel>0&&s.thr>0){const g=ENG[st.e],md=g.thrust*s.thr/(g.vac*G0),use=Math.min(st.fuel,md*dt);
  F+=g.thrust*s.thr*isp(g,p)/g.vac*(use/(md*dt));st.fuel-=use;s.used+=use;if(st.fuel<1e-6)st.fuel=0}
 if(s.ign&&s.boost&&s.boost.fuel>0){const md=BOOST.thrust/(BOOST.vac*G0),use=Math.min(s.boost.fuel,md*dt);s.boost.fuel-=use;F+=s.boost.n*BOOST.thrust*(1-.08*p)*(use/(md*dt))}
 const m=massOf(s),a0=F/m;s.acc=a0;
 const on=s.status==='pad'||s.status==='landed';
 if(on){s.t+=dt;hold(s);if(F/(m*B.mu/dot(s.r,s.r))>1.0){s.status='fly';s.lift=s.t;say(s,'lift')}else return}
 const rho=B.air?B.rho0*thick(s,alt):0,cda=area(s),d=s.dir;
 const acc=(r,v)=>{const rm=len(r);let a=mad(mul(d,a0),r,-B.mu/(rm*rm*rm));
  if(rho>0){const w=sub(v,airVel(s.body,r)),q=len(w);a=mad(a,w,-.5*rho*cda*q/(m*1000))}return a};
 const r=s.r,v=s.v,h=dt/2,k1=acc(r,v),v2=mad(v,k1,h),k2=acc(mad(r,v,h),v2),v3=mad(v,k2,h),k3=acc(mad(r,v2,h),v3),v4=mad(v,k3,dt),k4=acc(mad(r,v3,dt),v4);
 s.r=[0,1,2].map(i=>r[i]+dt/6*(v[i]+2*v2[i]+2*v3[i]+v4[i]));s.v=[0,1,2].map(i=>v[i]+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));s.t+=dt;
 if(rho>0){const w=sub(s.v,airVel(s.body,s.r)),q=.5*rho*dot(w,w);s.q=q;s.maxQ=Math.max(s.maxQ,q);
  if(s.stages.length>=1&&!s.stages[0].lander){const aoa=Math.acos(clamp(dot(norm(w),s.dir),-1,1));if(q*Math.sin(aoa)>11500&&len(w)>90)return crash(s,'bend')}
  const lan=s.body==='mars'&&s.stages.length===1&&s.stages[0].lander&&!s.cut;if((lan?alt<9000&&len(w)<620:!s.stages.length&&s.pay==='capsule'&&alt<2200&&len(w)<500)&&dot(w,s.r)<0){if(!s.chute)say(s,'chute');s.chute=Math.min(1,s.chute+dt/3);if(lan&&(alt-ground(s.body,s.r,s.t)<900||s.thr>.3&&s.auto!=='land')){s.chute=0;s.cut=1;say(s,'cut')}}
 }else s.q=0;
 const b=len(s.r)-B.R-ground(s.body,s.r,s.t);if(b<=0&&s.status==='fly'&&s.t-(s.lift||0)>1)settle(s,b);
}

// ---------- Helpers ("autopilot") ----------
function sunny(s){ // will the Sun be up where we come down? That is about a third of a lap from here
 const r=norm(s.r),h=norm(cross(s.r,s.v)),a=({mars:134,venus:110}[s.body]||93)*Math.PI/180,p=add(mul(r,Math.cos(a)),mul(cross(h,r),Math.sin(a)));return dot(p,norm(mul(fromSun(s.body,s.t),-1)))>.62}
function control(s,dt){
 const f=frame(s);
 if(s.auto==='ascent'){
  const p=s.plan,alt=airAlt(s),o=orbit(s.r,s.v,E.mu,s.t),ap=o.e<1?o.ra-E.R:1e9;
  const x=clamp((alt-p.start)/(p.end-p.start),0,1);s.pitch=90*(1-Math.pow(x,p.curve||.55));s.sas='manual';s.head=p.head;
  if(s.status==='fly'&&alt>9000&&ap<p.ap-300&&o.e<1){const left=nextAp(o,s.t)-s.t,climb=dot(s.v,f.up);s.pitch=Math.max(s.pitch,clamp((climb<0?70:42-left)*1.3,0,48))} // sinking back? point up more
  const w=sub(s.v,airVel(s.body,s.r)),sp=len(w),q=.5*E.rho0*press(s,alt)*sp*sp; // stay close to the wind so the rocket doesn't bend
  s.wind=q>1500&&sp>90?Math.asin(clamp(6500/q,0,1))*180/Math.PI:180;
  if(ap>=p.ap)s.thr=0;else if(alt>E.air-8000)s.thr=ap<p.ap-150?.25:0;else if(s.ign&&s.status==='fly')s.thr=ap>p.ap-4000?.35:1;
  if(alt>E.air&&ap>=p.ap-200&&s.status==='fly'){s.auto=null;s.thr=0;s.sas='pro';s.ref='orbit';say(s,'ascentDone')}
 }
 if(s.auto==='node'){
  if(!s.node&&!s.burn){s.auto=null}
  else{s.sas='node';
   if(!s.burn){const n=nodeInfo(s);if(s.t>=n.start)s.burn={dir:n.dir,left:n.dv,all:n.dv,E:s.node.E}}
   if(s.burn){if(s.burn.E!=null){s.burn.dir=norm(s.v);s.burn.left=Math.sqrt(2*(s.burn.E+BODY[s.body].mu/len(s.r)))-len(s.v)}const st=s.stages[0],am=st&&st.fuel>0?ENG[st.e].thrust/massOf(s):0,ok=dot(s.dir,s.burn.dir)>(s.burn.all<60?.999999:.995);
    s.thr=ok&&am?clamp(s.burn.left/(am*.5),.003,1):0;
    if(s.burn.left<.012){s.thr=0;s.burn=null;s.node=null;s.auto=s.next||null;s.next=null;s.sas='pro';s.ver++;say(s,'nodeDone')}
    else if(!am&&s.stages.length<2){s.thr=0;s.auto=null;s.burn=null;say(s,'empty')}}
  }
 }
 if(s.auto==='aero'){ // one lap at a time: dip, cool down, check the new high point
  const B=BODY[s.body],o=cur(s),ap=o.ra-B.R,pe=o.rp-B.R,air=airAlt(s)<B.air;s.ref='orbit';
  if(air){s.sas='pro';s.thr=0;s.warp=20;s.dipped=1}
  else if(o.e<1&&dot(s.r,s.v)>=0&&(s.dipped||pe>B.air-500)){
   if(s.dipped){s.dipped=0;s.dips=(s.dips||0)+1;say(s,'dip',{n:s.dips,ap})}
   const n=ap<3e5?plans.lift(s,1.1e5):plans.dip(s,Math.max(1.8e5,ap*.36));s.node=n;s.next=ap<3e5?null:'aero';s.auto='node';s.ver++;const i=nodeInfo(s);if(i.start-5>s.t)s.warpTo=i.start-5}
  else if(o.e<1){s.sas='pro';s.warp=clamp(o.T/10,50,5000)}
 }
 if(s.auto==='land'){
  const B=BODY[s.body],st=s.stages[0],am=maxThrust(s,0)/massOf(s),g=B.mu/dot(s.r,s.r),o=orbit(s.r,s.v,B.mu,s.t);
  if(!st||!st.fuel){s.thr=0}
  else if(s.chute)s.sas='retro',s.ref='surface',s.thr=0,s.landPhase='brake';
  else if(o.rp>B.R*1.01&&(s.landPhase==null||s.landPhase==='wait')&&(s.landWait||(s.landWait=s.t+o.T*1.1))>s.t&&!sunny(s)){s.landPhase='wait';s.thr=0;s.ref='orbit';s.sas='retro';s.warp=50} // pick a spot in daylight, as the Apollo crews did
  else if(o.rp>B.R*.985&&s.landPhase!=='brake'){if(s.landPhase==='wait')s.warp=4;s.landPhase='drop';s.ref='orbit';s.sas='retro';s.thr=dot(s.dir,sasDir(s,'retro'))>.99?1:0}
  else{
   s.landPhase='brake';s.ref='surface';if(airAlt(s)>(s.body==='venus'?450:12000)&&!s.thr)s.warp=50;else if(s.warp>4)s.warp=4;const w=sub(s.v,airVel(s.body,s.r)),h=Math.max(0,airAlt(s)-ground(s.body,s.r,s.t)),v=len(w),vv=dot(w,f.up),side=mad(w,f.up,-vv);
   if(B.air&&!s.cut&&h>(s.body==='venus'?320:5000)){s.sas='retro';s.thr=0}else{ // let the air do the work first
   const want=h<40?Math.max(1.6,h*.14):Math.sqrt(2*Math.max(h-25,1)*Math.max(am*.72-g,.25))+3;
   if(v<14||h<60){s.sas='free';turn(s,norm(sub(f.up,mul(side,.09))),dt,30)}else s.sas='retro';
   const up=dot(s.dir,f.up),need=(g*Math.max(up,.2)+(v-want)*1.4)/am;
   s.thr=vv>1&&v<14?0:v>want-.6*(am-g)*.4?clamp(need,0,1):0;}
  }
 }else{s.landPhase=null;s.landWait=0}
 if(s.autoStage&&s.ign&&s.status==='fly'){
  if(s.boost&&s.boost.fuel<=0)pressStage(s);
  else if(s.stages.length>1&&s.stages[0].fuel<=0)pressStage(s);
 }
 let want=s.sas==='free'?null:sasDir(s,s.sas);
 if(want&&s.auto==='ascent'&&s.wind<180){const d=norm(sub(s.v,airVel(s.body,s.r))),a=Math.acos(clamp(dot(d,want),-1,1))*180/Math.PI;if(a>s.wind){const k=s.wind/a;want=norm(add(mul(d,1-k),mul(want,k)))}}
 if(!s.stages.length&&s.pay==='capsule'&&inAir(s)&&s.status==='fly'){const w=sub(s.v,airVel(s.body,s.r));if(dot(w,f.up)<0)want=norm(mul(w,-1))} // blunt end first
 if(want)turn(s,want,dt,s.stages.length>2||(s.stages.length===2&&!s.headStart&&!s.stages[1].lander)?14:32);
}

// ---------- Planned burns ("maneuver nodes") ----------
function path(s){ // cached look-ahead for the current coast
 const key=s.ver+'|'+s.body;if(s._p&&s._k===key&&s.t<=s._p[0].t2+1&&s.t>=s._p[0].t0-1)return s._p;
 const p=predict(s.body,s.r,s.v,s.t);Object.defineProperty(s,'_p',{value:p,configurable:true,enumerable:false});Object.defineProperty(s,'_k',{value:key,configurable:true,enumerable:false});return p;
}
const invalidate=s=>{s.ver++};
function stateAt(s,t){for(const g of path(s))if(t<=g.t1||g===path(s)[path(s).length-1])return{body:g.body,...at(g.o,t),t}}
function basis(q){const P=norm(q.v),N=norm(cross(q.r,q.v));return{P,N,R:cross(P,N)}}
function nodeInfo(s,n=s.node){if(!n)return null;const q=stateAt(s,n.t),b=basis(q),dv=add(add(mul(b.P,n.pro),mul(b.N,n.nor)),mul(b.R,n.rad)),l=len(dv);
 return{q,dv:l,dir:l>.01?norm(dv):b.P,vec:dv,time:burnTime(s,l),start:n.t-burnTime(s,l/2)}}
function nodePath(s,n=s.node,max=3){const i=nodeInfo(s,n);return predict(i.q.body,i.q.r,add(i.q.v,i.vec),n.t,max)}
const nd=(t,pro=0,nor=0,rad=0)=>({t,pro,nor,rad});
// fly one pass through the top of the air in our heads: how high will the high point be afterwards?
function skim(s,rp,vp,ra){const B=BODY[s.body],top=B.R+B.air,k=.5*B.rho0*area(s)/(massOf(s)*1000),o=orbit([rp,0,0],[0,0,-vp],B.mu,0),q=atNu(o,-Math.acos(clamp((o.p/top-1)/o.e,-1,1)));let r=q.r,v=q.v;
 for(let i=0;i<4000;i++){const h=.5,f=(r,v)=>{const l=len(r),a=l-B.R,w=sub(v,airVel(s.body,r));if(a<0)return[0,0,0];return add(mul(r,-B.mu/(l*l*l)),mul(w,a<B.air?-k*Math.exp(-a/B.H)*(1-a/B.air)*len(w):0))},a1=f(r,v),rm=mad(r,v,h/2),vm=mad(v,a1,h/2),a2=f(rm,vm);r=mad(r,vm,h);v=mad(v,a2,h);if(len(r)<B.R)return 0;if(len(r)>top)break}
 const z=orbit(r,v,B.mu,0);return len(r)<top?0:z.e<1?z.ra-B.R:ra-B.R}
function predictOne(b,r,v,t){const B=BODY[b],o=orbit(r,v,B.mu,t);return{o,t1:o.ra>B.soi||o.e>=1?crossing(o,B.soi,1,t):Infinity}}
// steer two numbers until the shot passes a planet at the chosen height (Newton's method)
function hit(shot,T,b,pe,p,h,done,real,way=1){
 const c=BODY[b],rp=c.R+pe;let aim=null;
 for(let round=0;round<(real?9:1);round++){
  let ok=false;for(let i=0;i<25;i++){
   const e=(x,y)=>{const q=shot(x,y);if(!q)return null;const v=sub(q.v,pace(b,T)),l=len(v),u=cross(mul(v,1/l),[0,1,0]),side=aim==null?aim=way*rp*Math.sqrt(1+2*c.mu/(rp*l*l)):aim,d=sub(sub(q.r,place(b,T)),mul(u,side));return[d[0],d[2]]};
   const f=e(p[0],p[1]);if(!f||!isFinite(f[0]))return false;if(Math.hypot(...f)<2000){ok=true;break}
   const a=e(p[0]+h[0],p[1]),g=e(p[0],p[1]+h[1]);if(!a||!g)return false;const A=(a[0]-f[0])/h[0],B=(g[0]-f[0])/h[1],C=(a[1]-f[1])/h[0],D=(g[1]-f[1])/h[1],det=A*D-B*C;if(!det)return false;
   let dx=(f[0]*D-f[1]*B)/det,dy=(A*f[1]-C*f[0])/det;const lim=Math.max(1,Math.abs(dy)/400,Math.abs(dx)/(h[0]*800));p=[p[0]-dx/lim,p[1]-dy/lim]}
  if(!ok)return false;done(p);if(!real)return true;const g=real(p);if(!g)return round>0;if(Math.abs(g.rp-rp)<Math.max(4000,rp*.002)&&g.W[1]*way>0)return true;
  // compare how far off-centre we really pass with how far we wanted, and move the aim point by the difference
  const vi=Math.sqrt(c.mu/Math.abs(g.a));aim+=way*rp*Math.sqrt(1+2*c.mu/(rp*vi*vi))-Math.sign(g.W[1])*g.h/vi;
 }
 return true}
const cur=s=>orbit(s.r,s.v,BODY[s.body].mu,s.t);
const plans={
 circle(s,where='ap'){const o=cur(s);let t=where==='ap'?nextAp(o,s.t):nextPe(o,s.t);if(o.e<.002||t===Infinity)t=s.t+60;const q=at(o,t),r=len(q.r),v=Math.sqrt(o.mu/r);
  const up=norm(q.r),h=norm(cross(q.r,q.v)),d=sub(mul(norm(cross(h,up)),v),q.v),b=basis(q);return nd(t,dot(d,b.P),0,dot(d,b.R))},
 height(s,alt){const o=cur(s),R=BODY[s.body].R+alt,hi=R>(o.rp+Math.min(o.ra,1e12))/2;let t=o.e<.01||o.e>=1?s.t+90:hi?nextPe(o,s.t):nextAp(o,s.t);if(t<s.t+40&&o.e<1)t+=o.T;
  const r=len(at(o,t).r),v=len(at(o,t).v);return nd(t,Math.sqrt(o.mu*(2/r-2/(r+R)))-v)},
 escape(s){const o=cur(s);let t=o.e<.01?s.t+90:nextPe(o,s.t);if(t<s.t+40)t+=o.T;let n=null;
  for(let i=0;i<8;i++){const q=at(o,t);n=nd(t,Math.sqrt(2*o.mu/len(q.r))*1.012-len(q.v));if(s.body!=="earth"||!nodePath(s,n,2).some(x=>x.body==="moon"))break;t+=o.T/8}return n},
 moon(s,pe=30000){
  const o=cur(s);if(s.body!=='earth'||o.e>=1||o.ra>1e7)return null;
  const dvAt=(t,k=1)=>{const q=at(o,t),r=len(q.r),A=M.D*k;return Math.sqrt(o.mu*(2/r-2/(r+A)))-len(q.v)};
  const miss=t=>{const q=at(o,t),r=len(q.r),a=(r+M.D)/2,tf=Math.PI*Math.sqrt(a*a*a/o.mu),mp=norm(moonPos(t+tf)),x=mul(norm(q.r),-1);return Math.atan2(dot(cross(x,mp),[0,1,0]),dot(x,mp))};
  let t0=null,a=miss(s.t+90);for(let i=1;i<=140;i++){const t=s.t+90+i*o.T*1.1/140,b=miss(t);if(a>0&&b<=0&&a-b<1.5){t0=t;break}a=b}
  if(t0===null)return null;
  let best=null;const tryIt=(t,k)=>{if(t<s.t+45)return;const n=nd(t,dvAt(t,k)),p=nodePath(s,n,2);if(!p[1]||p[1].body!=='moon')return;const h=p[1].o.rp-M.R,c=Math.abs(h-pe)+(p[1].o.inc>90?6e4:0);if(!best||c<best.c)best={c,n,t,k}};
  for(let i=-24;i<=24;i++)for(const k of[.98,1,1.03])tryIt(t0+i*o.T*.004,k);
  for(let w=o.T*.004,z=0;z<9&&best;z++,w*=.5){const{t,k}=best;for(const i of[-1,-.5,.5,1])tryIt(t+i*w,k)}
  return best&&best.n},
 trim(s,pe=30000){ // small mid-course fix so the Moon fly-by is at the right height
  if(s.body!=='earth')return null;let best=null;const t=s.t+(len(s.r)<8e6?2400:150);
  const tryIt=(p,r)=>{const n=nd(t,p,0,r),q=nodePath(s,n,2);if(!q[1]||q[1].body!=='moon')return;const c=Math.abs(q[1].o.rp-M.R-pe)+Math.hypot(p,r)*60+(q[1].o.inc>90?6e4:0);if(!best||c<best.c)best={c,n,p,r}};
  for(let p=-60;p<=60;p+=6)for(const r of[0,-40,40])tryIt(p,r);
  if(!best||best.c>2e5)for(let p=-240;p<=240;p+=12)for(const r of[0,-60,60,-140,140])tryIt(p,r);
  for(let w=4,z=0;z<9&&best;z++,w*=.55){const{p,r}=best;for(const[a,b]of[[-w,0],[w,0],[0,-w],[0,w]])tryIt(p+a,r+b)}
  return best&&best.n},
 capture(s,ap){ // slow down at the low point: to a circle, or to a stretched orbit reaching up to ap
 const g=path(s).find(x=>x.body!=='earth'&&x.body!=='sun');if(!g)return null;const t=nextPe(g.o,Math.max(s.t,g.t0));if(t===Infinity)return null;const q=at(g.o,t),r=len(q.r);const m=BODY[g.body];return nd(t,Math.sqrt(m.mu*(2/r-2/(r+(ap?m.R+ap:r))))-len(q.v))},
 // ---- trips to a planet ----
 // When is the next launch window? Uses the phase angle, like real mission planners.
 // q is the far end of the trip's oval around the Sun. Normally that is the planet itself.
 window(b,t,q=BODY[b].D){const c=BODY[b],a=(E.D+q)/2,e=Math.abs(E.D-q)/(E.D+q),n=Math.sqrt(SUN.mu/(a*a*a)),nu=Math.acos(clamp((a*(1-e*e)/c.D-1)/e,-1,1)),x=2*Math.atan(Math.sqrt((1-e)/(1+e))*Math.tan(nu/2)),m=nu>3.1415?Math.PI:x-e*Math.sin(x);
  const tof=(q<E.D?Math.PI-m:m)/n,lead=(q<E.D?Math.PI-nu:nu)-c.n*tof,rate=E.n-c.n,lap=TAU/Math.abs(rate);let gap=((c.theta0-E.theta0)-rate*t-lead)/rate;gap-=Math.floor(gap/lap)*lap;return{t:t+gap,tof,lead,lap,a}},
 planet(s,b='mars',pe=1e5,q,side=1){
  const o=cur(s);if(s.body!=='earth'||o.e>.2)return null;const c=BODY[b];const w=plans.window(b,s.t+o.T*2,q);
  for(let tries=0;tries<14;tries++){
   const tw=w.t+tries*43000,a=w.a,vt=Math.sqrt(SUN.mu*(2/E.D-1/a)),out=vt-E.D*E.n,vi=Math.abs(out),dir=mul(norm(pace('earth',tw)),Math.sign(out));
   const rp=o.a,eh=1+rp*vi*vi/E.mu,turn=Math.acos(-1/eh),pa=Math.atan2(-dir[2],dir[0])-turn,p0=at(o,tw),now=Math.atan2(-p0.r[2],p0.r[0]);let d=pa-now;d-=TAU*Math.round(d/TAU);
   let x=tw+d/TAU*o.T,q=at(o,x),y=Math.sqrt(vi*vi+2*E.mu/len(q.r))-len(q.v);const T=tw+w.tof;
   const flat=n=>{const g=predictOne('earth',n.r,n.v,n.t);if(!isFinite(g.t1))return null;const k=at(g.o,g.t1),h=orbit(add(k.r,place('earth',g.t1)),add(k.v,pace('earth',g.t1)),SUN.mu,g.t1);return at(h,T)};
   const shot=(x,y)=>{const q=at(o,x);return flat({r:q.r,v:add(q.v,mul(norm(q.v),y)),t:x})};
   if(!hit(shot,T,b,pe,[x,y],[.5,.05],(p)=>{x=p[0];y=p[1]},null,side))continue;
   if(x<s.t+60)continue;q=at(o,x);const n=nd(x,y);n.E=(len(q.v)+y)**2/2-E.mu/len(q.r);n.to=b;n.T=T;
   if(!nodePath(s,n,2).some(g=>g.body==='moon'))return n}
  return null},
 // small fix on the way to a planet
 fix(s,b=s.trip&&s.trip.b,pe=s.trip&&s.trip.pe||1e5,side=s.trip&&s.trip.side||1){
  if(s.body!=='sun')return null;const o=cur(s);let T=s.trip&&s.trip.b===b?s.trip.T:null;if(!T||T<s.t+5e4)return null;
  const tn=s.t+600,q=at(o,tn),bs=basis(q);let best=null;
  for(const k of[0,-1,1,-2,2,-4,4,-7,7]){const T2=T+k*Math.max(3e4,(T-s.t)*.025);if(T2<s.t+5e4)continue;let p=[0,0];const shot=(x,y)=>at(orbit(q.r,add(q.v,add(mul(bs.P,x),mul(bs.R,y))),SUN.mu,tn),T2);
   if(hit(shot,T2,b,pe,p,[.05,.05],z=>{p=z},(p)=>{const g=predict('sun',q.r,add(q.v,add(mul(bs.P,p[0]),mul(bs.R,p[1]))),tn,2)[1];return g&&g.body===b?g.o:null},side)){const l=Math.hypot(...p);if(!best||l<best.l)best={l,p}}}
  return best&&nd(tn,best.p[0],0,best.p[1])},
 // Venus slingshot: pass in front of Venus so that it slows us down and bends our path in to Mercury
 sling(s){const n=s.t<SLING.tw-4000?plans.planet(s,'venus',SLING.pe,SLING.q,SLING.side):null;return n&&n.T<SLING.T+6e5?n:null},
 // Jupiter slingshot: pass behind Jupiter so that it drags us along and throws us out to Saturn
 grand(s){const n=plans.planet(s,'jupiter',GRAND.pe,undefined,GRAND.side);return n&&n.T<GRAND.T+3e6?n:null},
 // For a tour: pick the fly-by height that makes this fix and the next one cheapest together
 chain(s){const b=s.trip.b,g=GRAND.to[b],next={jupiter:'saturn',saturn:'uranus',uranus:'neptune'}[b];if(!g||!next)return plans.fix(s);const h=GRAND.to[next],R=BODY[b].R;let best=null;
  const tryIt=k=>{const pe=(R+g.pe)*k-R;if(pe<R*.25)return;const n=plans.fix(s,b,pe,g.side);if(!n)return;const p=nodePath(s,n,3)[2];if(!p||p.body!=='sun')return;const q=at(p.o,p.t0+900),m=plans.fix({body:'sun',r:q.r,v:q.v,t:p.t0+900,trip:{b:next,T:h?h.T:GRAND.Tend}},next,h?h.pe:1.6e6,h?h.side:-1);
   const c=Math.hypot(n.pro,n.rad)+(m?Math.hypot(m.pro,m.rad):5e3);if(!best||c<best.c)best={c,n,k,pe}};
  for(const k of[1,.8,.9,1.1,1.25,.7,1.45])tryIt(k);for(let w=.05;w>.004&&best;w*=.5)for(const d of[-w,w])tryIt(best.k+d);
  if(!best)return plans.fix(s);s.trip.pe=best.pe;return best.n},
 // aerobraking: at the high point, nudge the low point down to just the right depth in the air
 dip(s,ap){const o=cur(s),B=BODY[s.body],t=nextAp(o,s.t+30),q=at(o,t),r=len(q.r),v=len(q.v);let lo=20e3,hi=B.air;
  for(let i=0;i<18;i++){const m=(lo+hi)/2,rp=B.R+m,va=Math.sqrt(B.mu*(2/r-2/(r+rp)));skim(s,rp,Math.sqrt(B.mu*(2/rp-2/(r+rp))),r)>ap?hi=m:lo=m}return nd(t,Math.sqrt(B.mu*(2/r-2/(r+B.R+hi)))-v)},
 lift(s,pe){const o=cur(s),B=BODY[s.body],t=nextAp(o,s.t+30),q=at(o,t),r=len(q.r);return nd(t,Math.sqrt(B.mu*(2/r-2/(r+B.R+pe)))-len(q.v))}
};

// Work out the Venus-to-Mercury slingshot once, and put Mercury where it will be needed.
// The three planets line up for this only once in a while. In real life Mariner 10 did it first, in 1974.
const SLING=(()=>{const q=.55*AU,w=plans.window('venus',0,q),T=w.t+w.tof,vt=Math.sqrt(SUN.mu*(2/E.D-1/w.a)),o=orbit(place('earth',w.t),mul(norm(pace('earth',w.t)),vt),SUN.mu,w.t),k=at(o,T),pv=pace('venus',T),u=sub(k.v,pv),l=len(u),low=f=>orbit(k.r,add(pv,rotY(u,f)),SUN.mu,T),aim=BODY.mercury.D*.9998;
 let best=null;for(const sg of[1,-1]){let was=low(0).rp;for(let f=.01;f<1.5;f+=.01){const x=low(sg*f).rp;if(was>aim&&x<=aim){let a=f-.01,b=f;for(let i=0;i<40;i++){const m=(a+b)/2;low(sg*m).rp>aim?a=m:b=m}if(!best||b<best.f)best={f:b,sg};break}was=x}}
 const c=BODY.venus,rp=c.mu/(l*l)*(1/Math.sin(best.f/2)-1),z=low(best.sg*best.f),Tm=nextPe(z,T),p=at(z,Tm).r,m=BODY.mercury;m.theta0=Math.atan2(-p[2],p[0])-m.n*Tm;
 return{q,tw:w.t,T,pe:rp-c.R,side:best.sg,Tm,turn:best.f}})();

// The grand line-up: Jupiter throws us to Saturn, Saturn to Uranus and Uranus to Neptune.
// The real planets did this in the late 1970s. Voyager 2 used it, and it won't happen again until about 2150.
const GRAND=(()=>{const out={},T=plans.window('jupiter',0);let t=T.t+T.tof,o=orbit(place('earth',T.t),mul(norm(pace('earth',T.t)),Math.sqrt(SUN.mu*(2/E.D-1/T.a))),SUN.mu,T.t),r=null;
 for(const[b,next,far]of[['jupiter','saturn',6],['saturn','uranus',2.6],['uranus','neptune',4]]){
  const B=BODY[b],k=at(o,t),pv=pace(b,t),u=sub(k.v,pv),l=len(u),rp=B.R*far,turn=2*Math.asin(1/(1+rp*l*l/B.mu));let best=null;
  for(const sg of[1,-1]){const z=orbit(k.r,add(pv,rotY(u,sg*turn)),SUN.mu,t),x=crossing(z,BODY[next].D,1,t);if(isFinite(x)&&(!best||x<best.x))best={z,x,sg}}
  if(!best)break;out[b]={T:t,pe:rp-B.R,side:best.sg,turn,before:len(k.v),after:len(best.z.v||at(best.z,t).v)};
  const p=at(best.z,best.x).r,m=BODY[next];m.theta0=Math.atan2(-p[2],p[0])-m.n*best.x;o=best.z;t=best.x}
 return{...out.jupiter,tw:T.t,to:out,Tend:t}})();

// ---------- Time ----------
const WARPS=[1,2,4,10,50,100,1000,10000,100000,1000000];
const physical=s=>s.status!=='fly'||engineOn(s)||inAir(s)||s.auto==='land'&&s.landPhase!==null&&airAlt(s)<12000||!!s.burn;
function safeWarp(s){ // slow down close to the ground
 if(s.status!=='fly')return s.status==='pad'?4:1e4;if(physical(s))return s.chute>.9?10:s.auto==='aero'?20:s.auto==='land'&&s.body==='venus'&&len(s.v)<140&&airAlt(s)>400?40:4;
 const up=norm(s.r),vv=dot(s.v,up),h=airAlt(s)-ground(s.body,s.r,s.t);if(vv<0&&h<40000)return Math.max(1,h/(-vv)/3);return 1e9;
}
function step(s,real){
 if(s.status==='crash')return 0;
 real=Math.min(real,.1);let k=s.warp;
 if(s.warpTo!=null){const left=s.warpTo-s.t;if(left<=.05){s.warpTo=null;s.warp=k=1;say(s,'warpDone')}else k=clamp(left/.7,1,2e7)}
 if(s.burn&&s.auto==='node'&&k<4){const x=s.stages[0],am=x?ENG[x.e].thrust/massOf(s):0;if(s.burn.left>am*8)k=4} // long burns run a little faster
 const cap=safeWarp(s);if(k>cap)k=cap;s.eff=k;let dt=real*k;const from=s.t;
 if(s.auto==='node'&&s.node&&!s.burn){const n=nodeInfo(s);if(s.t<n.start-6&&s.t+dt>n.start-6){dt=n.start-6-s.t;s.warp=1}else if(s.t>=n.start-6.01)dt=Math.min(dt,real*2)}
 else if(s.node&&!s.burn&&s.warpTo==null&&k>1){const n=nodeInfo(s);if(s.t<n.start-20&&s.t+dt>n.start-20){dt=n.start-20-s.t;s.warp=1;say(s,'nodeSoon')}}
 if((s.status==='pad'||s.status==='landed')&&!engineOn(s)){s.t+=dt;hold(s);return dt}
 if(physical(s)){
  const n=Math.max(1,Math.ceil(dt/.04)),h=dt/n,hadEngine=engineOn(s);
  for(let i=0;i<n&&s.status!=='crash';i++){control(s,h);const before=massOf(s);tick(s,h);
   if(s.burn&&s.burn.E==null)s.burn.left-=s.acc*h*Math.max(0,dot(s.dir,s.burn.dir));
   if(!physical(s)&&!engineOn(s))break}
  if(s.status==='fly'){s.ver++;s.topAlt=Math.max(s.topAlt,s.body==='earth'?airAlt(s):1e9);
   if(len(s.r)>BODY[s.body].soi)hop(s,BODY[s.body].up);else for(const c of KIDS[s.body]||[])if(len(sub(s.r,place(c,s.t)))<BODY[c].soi*.9999){hop(s,c);break}}
 }else{
  const p=path(s),g=p[0];let to=s.t+dt,why=null;
  if(g.t1<=to){to=g.t1;why=g.end}
  const B=BODY[s.body];if(B.air&&g.o.rp<B.R+B.air){const x=crossing(g.o,B.R+B.air-1,-1,s.t);if(x<=to){to=x;why='air'}}
  s.acc=0;s.q=0;const q=at(g.o,to);s.t=to;s.r=q.r;s.v=q.v;
  if(BODY[why]){hop(s,why);slow(s)}else if(why==='leave'){if(B.up)hop(s,B.up);slow(s)}
  else if(why==='air'){slow(s);say(s,'air');s.ver++;if(s.body==='earth')s.topAlt=Math.max(s.topAlt,E.air)}
  else if(why==='impact')s.r=mul(norm(s.r),Math.max(len(s.r),BODY[s.body].R+.5));
  if(s.body==='earth')s.topAlt=Math.max(s.topAlt,airAlt(s));
  if(s.t>g.t2)s.ver++;
  control(s,k>8?1e3:dt);
  if(s.status==='fly'&&airAlt(s)-ground(s.body,s.r,s.t)<=0)settle(s,0);
 }
 return s.t-from;
}
const slow=s=>{s.warp=1;if(s.warpTo!=null&&s.warpTo>s.t+1){/* keep heading for the target time */}};
function hop(s,b){const a=s.body;if(b!=='sun'&&a==='sun')s.vIn=len(s.v);if(BODY[a].up===b){s.r=add(s.r,place(a,s.t));s.v=add(s.v,pace(a,s.t))}else{s.r=sub(s.r,place(b,s.t));s.v=sub(s.v,pace(b,s.t))}s.body=b;s.ref='orbit';s.ver++;say(s,'zone',{from:a,to:b,gain:b==='sun'&&s.vIn&&a!=='earth'?len(s.v)-s.vIn:0})}

function info(s){ // everything the dials show
 const B=BODY[s.body],o=cur(s),up=norm(s.r),w=sub(s.v,airVel(s.body,s.r)),alt=airAlt(s),m=massOf(s),g=B.mu/dot(s.r,s.r),vv=dot(w,up),F=maxThrust(s,press(s,alt))+(s.boost&&s.boost.fuel>0?s.boost.n*BOOST.thrust*.95:0);
 const i={o,alt,agl:Math.max(0,alt-ground(s.body,s.r,s.t)),orb:len(s.v),srf:len(w),vv,vh:Math.sqrt(Math.max(0,dot(w,w)-vv*vv)),ap:o.e<1?o.ra-B.R:Infinity,pe:o.rp-B.R,e:o.e,inc:o.inc,T:o.T,mass:m,g,push:F/(m*g),am:F/m,
  tAp:nextAp(o,s.t)-s.t,tPe:nextPe(o,s.t)-s.t,q:s.q||0,esc:Math.sqrt(2*B.mu/len(s.r)),circ:Math.sqrt(B.mu/len(s.r))};
 i.stop=i.am>g?i.srf*i.srf/(2*(i.am-g)):Infinity;return i;
}
const copy=s=>JSON.parse(JSON.stringify(s));
const api={SLING,GRAND,V,BODY,ENG,PAY,BOOST,PAD,REAL,G0,WARPS,height,llDir,spin,toFixed:toFixed_,fromFixed,moonPos,moonVel,place,pace,fromSun,AU,YEAR,thick,ground,orbit,at,atNu,nuAt,predict,path,stateAt,nodeInfo,nodePath,plans,basis,nextAp,nextPe,crossing,
 stagesOf,budget,massOf,liftoffPush,maxThrust,burnTime,launchState,orbitState,hold,step,pressStage,release,stageHasFuel,info,frame,anglesOf,aim,sasDir,vRef,airAlt,inAir,engineOn,physical,safeWarp,invalidate,copy,airVel};
if(typeof module!=='undefined')module.exports=api;else root.SIM=api;
})(typeof window!=='undefined'?window:globalThis);
