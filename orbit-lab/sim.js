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
const E=BODY.earth, M=BODY.moon;
M.n=Math.sqrt(E.mu/Math.pow(M.D,3)); M.w=M.n; M.theta0=1.9;
const PAD={lat:0,lon:-50.6};            // on the Equator, on the coast of Brazil
E.phase=.35-PAD.lon*Math.PI/180;        // the pad starts in morning sunshine
const height={earth:()=>0,moon:()=>0};  // the page swaps in the real terrain (metres above R)

const llDir=(la,lo)=>{la*=Math.PI/180;lo*=Math.PI/180;return[Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)]};
const spin=(b,t)=>b==='earth'?E.phase+E.w*t:M.theta0+Math.PI+M.n*t;   // the same side of the Moon always faces Earth
const toFixed_=(b,r,t)=>rotY(r,-spin(b,t)), fromFixed=(b,r,t)=>rotY(r,spin(b,t));
const moonPos=t=>{const a=M.theta0+M.n*t;return[M.D*Math.cos(a),0,-M.D*Math.sin(a)]};
const moonVel=t=>{const a=M.theta0+M.n*t,k=M.D*M.n;return[-k*Math.sin(a),0,-k*Math.cos(a)]};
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
  if(o.ra>B.soi||o.e>=1){const x=crossing(o,B.soi,1,t);if(x<s.t1){s.t1=x;s.end='leave'}}
  if(b==='earth'&&o.ra>M.D-M.soi){
   const lim=Math.min(s.t1,t+(o.e<1?o.T:1e7));let x=t,was=len(sub(r,moonPos(t)))-M.soi,out_=was>2000,px=x;
   for(let i=0;i<4000&&x<lim;i++){
    const q=at(o,x),d=len(sub(q.r,moonPos(x)))-M.soi;if(d>2000)out_=true;
    if(out_&&d<=0){let lo=px,hi=x;for(let j=0;j<40;j++){const m=(lo+hi)/2,qq=at(o,m);len(sub(qq.r,moonPos(m)))>M.soi?lo=m:hi=m}
     s.t1=hi;s.end='moon';break}
    px=x;x+=Math.max(40,Math.abs(d)/(1.6*(len(q.v)+330)));
   }
  }
  s.t2=s.t1===Infinity?t+(o.e<1?o.T:2e5):s.t1;
  if(s.end==='loop'||s.end==='impact')break;
  const q=at(o,s.t1);t=s.t1;
  if(s.end==='moon'){r=sub(q.r,moonPos(t));v=sub(q.v,moonVel(t));b='moon'}
  else if(b==='moon'){r=add(q.r,moonPos(t));v=add(q.v,moonVel(t));b='earth'}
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
const press=(s,alt)=>s.body==='earth'&&alt<E.air?Math.exp(-alt/E.H)*(1-alt/E.air):0;
const area=s=>s.chute?900*s.chute:s.stages.length?1.7+(s.boost?s.boost.n*.35:0):3.2;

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
const inAir=s=>s.body==='earth'&&airAlt(s)<E.air;
const engineOn=s=>s.ign&&((s.thr>0&&s.stages[0]&&s.stages[0].fuel>0)||(s.boost&&s.boost.fuel>0));

function tick(s,dt){ // one small step with engines, air and gravity
 const B=BODY[s.body],alt=airAlt(s),p=press(s,alt),st=s.stages[0];let F=0;
 if(s.ign&&st&&st.fuel>0&&s.thr>0){const g=ENG[st.e],md=g.thrust*s.thr/(g.vac*G0),use=Math.min(st.fuel,md*dt);
  F+=g.thrust*s.thr*isp(g,p)/g.vac*(use/(md*dt));st.fuel-=use;s.used+=use;if(st.fuel<1e-6)st.fuel=0}
 if(s.ign&&s.boost&&s.boost.fuel>0){const md=BOOST.thrust/(BOOST.vac*G0),use=Math.min(s.boost.fuel,md*dt);s.boost.fuel-=use;F+=s.boost.n*BOOST.thrust*(1-.08*p)*(use/(md*dt))}
 const m=massOf(s),a0=F/m;s.acc=a0;
 const on=s.status==='pad'||s.status==='landed';
 if(on){s.t+=dt;hold(s);if(F/(m*B.mu/dot(s.r,s.r))>1.0){s.status='fly';s.lift=s.t;say(s,'lift')}else return}
 const rho=B.air?B.rho0*p:0,cda=area(s),d=s.dir;
 const acc=(r,v)=>{const rm=len(r);let a=mad(mul(d,a0),r,-B.mu/(rm*rm*rm));
  if(rho>0){const w=sub(v,airVel(s.body,r)),q=len(w);a=mad(a,w,-.5*rho*cda*q/(m*1000))}return a};
 const r=s.r,v=s.v,h=dt/2,k1=acc(r,v),v2=mad(v,k1,h),k2=acc(mad(r,v,h),v2),v3=mad(v,k2,h),k3=acc(mad(r,v2,h),v3),v4=mad(v,k3,dt),k4=acc(mad(r,v3,dt),v4);
 s.r=[0,1,2].map(i=>r[i]+dt/6*(v[i]+2*v2[i]+2*v3[i]+v4[i]));s.v=[0,1,2].map(i=>v[i]+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));s.t+=dt;
 if(rho>0){const w=sub(s.v,airVel(s.body,s.r)),q=.5*rho*dot(w,w);s.q=q;s.maxQ=Math.max(s.maxQ,q);
  if(s.stages.length>=1&&!s.stages[0].lander){const aoa=Math.acos(clamp(dot(norm(w),s.dir),-1,1));if(q*Math.sin(aoa)>11500&&len(w)>90)return crash(s,'bend')}
  if(!s.stages.length&&s.pay==='capsule'&&alt<2200&&len(w)<500&&dot(w,s.r)<0){if(!s.chute)say(s,'chute');s.chute=Math.min(1,s.chute+dt/3)}
 }else s.q=0;
 const b=len(s.r)-B.R-ground(s.body,s.r,s.t);if(b<=0&&s.status==='fly'&&s.t-(s.lift||0)>1)settle(s,b);
}

// ---------- Helpers ("autopilot") ----------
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
   if(!s.burn){const n=nodeInfo(s);if(s.t>=n.start)s.burn={dir:n.dir,left:n.dv,all:n.dv}}
   if(s.burn){const st=s.stages[0],am=st&&st.fuel>0?ENG[st.e].thrust/massOf(s):0,ok=dot(s.dir,s.burn.dir)>.995;
    s.thr=ok&&am?clamp(s.burn.left/(am*.5),.015,1):0;
    if(s.burn.left<.12){s.thr=0;s.burn=null;s.node=null;s.auto=null;s.sas='pro';s.ver++;say(s,'nodeDone')}
    else if(!am&&s.stages.length<2){s.thr=0;s.auto=null;s.burn=null;say(s,'empty')}}
  }
 }
 if(s.auto==='land'){
  const B=BODY[s.body],st=s.stages[0],am=maxThrust(s,0)/massOf(s),g=B.mu/dot(s.r,s.r),o=orbit(s.r,s.v,B.mu,s.t);
  if(!st||!st.fuel){s.thr=0}
  else if(o.rp>B.R*.985&&s.landPhase!=='brake'){s.landPhase='drop';s.ref='orbit';s.sas='retro';s.thr=dot(s.dir,sasDir(s,'retro'))>.99?1:0}
  else{
   s.landPhase='brake';s.ref='surface';if(airAlt(s)>12000&&!s.thr)s.warp=50;else if(s.warp>4)s.warp=4;const w=sub(s.v,airVel(s.body,s.r)),h=Math.max(0,airAlt(s)-ground(s.body,s.r,s.t)),v=len(w),vv=dot(w,f.up),side=mad(w,f.up,-vv);
   const want=h<40?Math.max(1.6,h*.14):Math.sqrt(2*Math.max(h-25,1)*Math.max(am*.72-g,.25))+3;
   if(v<14||h<60){s.sas='free';turn(s,norm(sub(f.up,mul(side,.09))),dt,30)}else s.sas='retro';
   const up=dot(s.dir,f.up),need=(g*Math.max(up,.2)+(v-want)*1.4)/am;
   s.thr=vv>1&&v<14?0:v>want-.6*(am-g)*.4?clamp(need,0,1):0;
  }
 }else s.landPhase=null;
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
 capture(s){const g=path(s).find(x=>x.body==='moon');if(!g)return null;const t=nextPe(g.o,Math.max(s.t,g.t0));if(t===Infinity)return null;const q=at(g.o,t),r=len(q.r);return nd(t,Math.sqrt(M.mu/r)-len(q.v))}
};

// ---------- Time ----------
const WARPS=[1,2,4,10,50,100,1000,10000];
const physical=s=>s.status!=='fly'||engineOn(s)||inAir(s)||s.auto==='land'&&s.landPhase!==null&&airAlt(s)<12000||!!s.burn;
function safeWarp(s){ // slow down close to the ground
 if(s.status!=='fly')return s.status==='pad'?4:1e4;if(physical(s))return s.chute>.9?10:4;
 const up=norm(s.r),vv=dot(s.v,up),h=airAlt(s)-ground(s.body,s.r,s.t);if(vv<0&&h<40000)return Math.max(1,h/(-vv)/3);return 1e9;
}
function step(s,real){
 if(s.status==='crash')return 0;
 real=Math.min(real,.1);let k=s.warp;
 if(s.warpTo!=null){const left=s.warpTo-s.t;if(left<=.05){s.warpTo=null;s.warp=k=1;say(s,'warpDone')}else k=clamp(left/.7,1,3e5)}
 const cap=safeWarp(s);if(k>cap)k=cap;s.eff=k;let dt=real*k;const from=s.t;
 if(s.auto==='node'&&s.node&&!s.burn){const n=nodeInfo(s);if(s.t<n.start-12&&s.t+dt>n.start-12){dt=n.start-12-s.t;s.warp=1}else if(s.t>=n.start-12.01)dt=Math.min(dt,real*2)}
 else if(s.node&&!s.burn&&s.warpTo==null&&k>1){const n=nodeInfo(s);if(s.t<n.start-20&&s.t+dt>n.start-20){dt=n.start-20-s.t;s.warp=1;say(s,'nodeSoon')}}
 if((s.status==='pad'||s.status==='landed')&&!engineOn(s)){s.t+=dt;hold(s);return dt}
 if(physical(s)){
  const n=Math.max(1,Math.ceil(dt/.04)),h=dt/n,hadEngine=engineOn(s);
  for(let i=0;i<n&&s.status!=='crash';i++){control(s,h);const before=massOf(s);tick(s,h);
   if(s.burn)s.burn.left-=s.acc*h*Math.max(0,dot(s.dir,s.burn.dir));
   if(!physical(s)&&!engineOn(s))break}
  if(s.status==='fly'){s.ver++;s.topAlt=Math.max(s.topAlt,s.body==='earth'?airAlt(s):1e9);
   if(s.body==='moon'&&len(s.r)>M.soi)hop(s,'earth');else if(s.body==='earth'&&len(sub(s.r,moonPos(s.t)))<M.soi)hop(s,'moon')}
 }else{
  const p=path(s),g=p[0];let to=s.t+dt,why=null;
  if(g.t1<=to){to=g.t1;why=g.end}
  if(s.body==='earth'&&g.o.rp<E.R+E.air){const x=crossing(g.o,E.R+E.air-1,-1,s.t);if(x<=to){to=x;why='air'}}
  s.acc=0;s.q=0;const q=at(g.o,to);s.t=to;s.r=q.r;s.v=q.v;
  if(why==='moon'){hop(s,'moon');slow(s)}else if(why==='leave'){if(s.body==='moon')hop(s,'earth');else{if(!s.left){s.left=true;say(s,'left')}s.ver++}slow(s)}
  else if(why==='air'){slow(s);say(s,'air');s.ver++;s.topAlt=Math.max(s.topAlt,E.air)}
  else if(why==='impact')s.r=mul(norm(s.r),Math.max(len(s.r),BODY[s.body].R+.5));
  if(s.body==='earth')s.topAlt=Math.max(s.topAlt,airAlt(s));
  if(s.t>g.t2)s.ver++;
  control(s,k>8?1e3:dt);
  if(s.status==='fly'&&airAlt(s)-ground(s.body,s.r,s.t)<=0)settle(s,0);
 }
 return s.t-from;
}
const slow=s=>{s.warp=1;if(s.warpTo!=null&&s.warpTo>s.t+1){/* keep heading for the target time */}};
function hop(s,b){if(b==='moon'){s.r=sub(s.r,moonPos(s.t));s.v=sub(s.v,moonVel(s.t))}else{s.r=add(s.r,moonPos(s.t));s.v=add(s.v,moonVel(s.t))}s.body=b;s.ref='orbit';s.ver++;say(s,b==='moon'?'atMoon':'offMoon')}

function info(s){ // everything the dials show
 const B=BODY[s.body],o=cur(s),up=norm(s.r),w=sub(s.v,airVel(s.body,s.r)),alt=airAlt(s),m=massOf(s),g=B.mu/dot(s.r,s.r),vv=dot(w,up),F=maxThrust(s,press(s,alt))+(s.boost&&s.boost.fuel>0?s.boost.n*BOOST.thrust*.95:0);
 const i={o,alt,agl:Math.max(0,alt-ground(s.body,s.r,s.t)),orb:len(s.v),srf:len(w),vv,vh:Math.sqrt(Math.max(0,dot(w,w)-vv*vv)),ap:o.e<1?o.ra-B.R:Infinity,pe:o.rp-B.R,e:o.e,inc:o.inc,T:o.T,mass:m,g,push:F/(m*g),am:F/m,
  tAp:nextAp(o,s.t)-s.t,tPe:nextPe(o,s.t)-s.t,q:s.q||0,esc:Math.sqrt(2*B.mu/len(s.r)),circ:Math.sqrt(B.mu/len(s.r))};
 i.stop=i.am>g?i.srf*i.srf/(2*(i.am-g)):Infinity;return i;
}
const copy=s=>JSON.parse(JSON.stringify(s));
const api={V,BODY,ENG,PAY,BOOST,PAD,REAL,G0,WARPS,height,llDir,spin,toFixed:toFixed_,fromFixed,moonPos,moonVel,ground,orbit,at,atNu,nuAt,predict,path,stateAt,nodeInfo,nodePath,plans,basis,nextAp,nextPe,crossing,
 stagesOf,budget,massOf,liftoffPush,maxThrust,burnTime,launchState,orbitState,hold,step,pressStage,release,stageHasFuel,info,frame,anglesOf,aim,sasDir,vRef,airAlt,inAir,engineOn,physical,safeWarp,invalidate,copy,airVel};
if(typeof module!=='undefined')module.exports=api;else root.SIM=api;
})(typeof window!=='undefined'?window:globalThis);
