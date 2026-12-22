// Orbit Lab flight guide: step names, what is happening right now, and what each step changed.
// Everything here only reads the flight. game.js puts it on the screen and starts the steps.
(function(root){
'use strict';
const S=typeof module!=='undefined'?require('./sim.js'):root.SIM,{V}=S;
const num=x=>Math.round(x).toLocaleString('en-US'),cap=t=>t[0].toUpperCase()+t.slice(1);
const dist=x=>!isFinite(x)?'∞':x>=1e9?(x/1e9).toFixed(1)+' million km':Math.abs(x)<9950?num(x)+' m':Math.abs(x)<1e5?(x/1e3).toFixed(1)+' km':num(x/1e3)+' km';
const dur=t=>{t=Math.max(0,Math.round(t));const d=Math.floor(t/86400),h=Math.floor(t/3600)%24,m=Math.floor(t/60)%60,s=t%60;return d?`${d} day${d>1?'s':''}${d<10?` ${h} h`:''}`:h?`${h} h ${m} min`:m?`${m} min ${s} s`:`${s} s`};
const FIRST={mars:'mars',venus:'venus',mercury:'venus',jupiter:'jupiter',saturn:'jupiter',grand:'jupiter'},INNER={venus:1,mercury:1};
const kind=st=>st.id.replace(/-(jupiter|saturn|uranus|neptune)$/,'').replace(/^(jupiter|saturn|uranus|neptune)-/,'').replace(/2$/,'').replace(/^ride$/,'cruise');
const name=b=>b==='moon'?'the Moon':S.BODY[b].name;
// which world is this step about?
function goal(m,k){const st=m.steps[k];if(!st)return'';if(st.id==='win'||st.id==='leave')return FIRST[m.id]||'';if(/^(tli|trim|ride|catch)$/.test(st.id))return'moon';
 for(let i=k;i<m.steps.length;i++){const x=m.steps[i],a=/-(jupiter|saturn|uranus|neptune)$|^(jupiter|saturn|uranus|neptune)-/.exec(x.id);if(a)return a[1]||a[2];const c=/(?:ahead to|around) (?:the )?(\w+)$/.exec(x.act?x.act[0]:'');if(c)return c[1].toLowerCase()}
 return m.to||(m.id==='orbiter'||m.id==='lander'?'moon':'earth')}
function title(m,k){const st=m.steps[k],b=goal(m,k),n=b&&S.BODY[b]?name(b):'';
 return{go:'Launch',up:'Climb out of the thick air',turn:'Tip over and speed up',coast:'Coast up',space:'Reach space',sep:'Let the capsule go',down:'Come home',round:'Make the orbit round',raise:'Raise the orbit',round2:'Round it off up high',release:'Release the satellite',
  esc:'Escape burn',far:'Coast away from Earth',tli:'Moon burn',trim:'Aim fix for the Moon',fix:'Aim fix for '+n,cruise:'Coast to '+n,catch:'Catch burn at '+n,mcatch:'Catch burn at '+n,undock:'Let go of Stage 2',land:'Land on '+n,win:'Big burn to '+n,leave:'Leave Earth behind',
  aero:'Brake with air',swing:'Slingshot around '+n,photo:'Fly past '+n,'release-photo':'Release the orbiter',free:'Free flight'}[st.id==='round2'?'round2':kind(st)]||'Next step'}

// ---------- What is happening now ----------
// {i:icon, t:sentence, n:numbers, f:0 to 1 for the bar}
const WAIT={round:'We’re coasting up to the {apoapsis|high point}. Watch the speed: we slow down as we climb.',raise:'We’re coasting to a good spot for the burn.',round2:'We’re coasting up to the {apoapsis|high point}. Look how slow we get up here!',esc:'We’re coasting to a good spot for the burn.',
 tli:'We’re waiting for the right moment, so we get there when the Moon does.',trim:'We’re coasting. Soon we’ll make a tiny change.',fix:'We’re coasting. Soon we’ll make a tiny change.',catch:'We’re falling in, faster and faster. We burn at the {periapsis|low point}.',mcatch:'We’re falling in, faster and faster. We burn at the {periapsis|low point}.',
 win:'We’re going around Earth while we wait for the {window|launch window}. The planets have to line up.',aero:'We’re coasting to the next spot.'};
const BURN={round:'Engine on! We speed up sideways, and the {periapsis|low point} rises out of the ground.',raise:'Engine on! We burn {prograde|forward}, and the other side of the orbit rises.',round2:'Engine on! Burning forward up here lifts the low side, so the orbit gets round.',esc:'Engine on! The loop stretches and stretches, until it snaps open.',
 tli:'Engine on! This is a long burn. Our orbit is stretching out toward the Moon.',trim:'Just a tiny push! A small change here is a big change far away.',fix:'Just a tiny push! A small change here is a big change far away.',catch:'Engine on! We burn {retrograde|backward} to slow down, so gravity can hold us.',mcatch:'Engine on! We burn {retrograde|backward} to slow down, so gravity can hold us.',
 win:'The big burn! We go faster and faster, until Earth can’t hold us.',aero:'Engine on, for just a moment.'};
const lead=(b,t)=>{const a=q=>{const p=S.fromSun(q,t);return Math.atan2(-p[2],p[0])},x=(a(b)-a('earth'))*180/Math.PI;return((x+540)%360+360)%360-180};
const side=x=>`${Math.round(Math.abs(x))}° ${x<0?'behind':'ahead of'} us`;
function ascent(s){
 const i=S.info(s),p=s.plan,n=`${dist(Math.max(0,i.alt))} up · high point ${i.ap<0?'0 m':dist(i.ap)} of ${dist(p.ap)}`,f=Math.max(0,Math.min(1,i.ap/p.ap)),o=(k,ic,t,nn)=>({k,i:ic,t,n:nn||n,f});
 if(s.status==='pad')return o('pad','🔥','Engines are lighting!','Push power '+i.push.toFixed(1));
 if(i.ap>=p.ap-200||s.thr===0&&i.alt>4e4)return{k:'off',i:'🤫',t:'Engine off! We keep coasting up, even with no push.',n:`${dist(i.alt)} up · space starts at 60 km`,f:Math.min(1,i.alt/6e4)};
 if(i.alt<p.start)return o('up','🚀',`Going straight up! The engine pushes ${i.push.toFixed(1)} times harder than gravity pulls.`);
 if(s.boost&&s.boost.fuel>0&&i.alt<6000)return o('boost','🎇','The {booster|boosters} are helping us through the thick air. Soon they’ll be empty.');
 if(s.q>=s.maxQ*.999&&s.q>800)return o('drag','💨','The faster we go, the harder the air pushes back. That push is {drag|drag}.');
 if(s.q>s.maxQ*.55&&s.maxQ>800)return o('q','🏔️','That was {maxq|Max Q}, the hardest push from the air! Now the air gets thinner.');
 if(i.alt<25e3)return o('tip','↗️','Tipping over, a little at a time. The air is getting thinner.');
 if(i.push<.95)return o('weak','🛰️','Up here a gentle push is enough. We’re building sideways speed.');
 return o('side','➡️','Now we go sideways, faster and faster. That’s what makes an orbit!');
}
function node(s,k,m,step){
 const b=goal(m,step),i=S.info(s);
 if(s.burn){const a=s.burn.all,l=Math.max(0,s.burn.left),f=a?Math.max(0,Math.min(1,1-l/a)):1;let x=`${a<20?l.toFixed(1):num(l)} m/s to go`;
  if(k==='round')x+=` · low point ${i.pe<0?'in the ground':dist(i.pe)}`;else if(k==='raise'||k==='tli')x+=` · high point ${dist(i.ap)}`;else if(k==='round2')x+=` · low point ${dist(i.pe)}`;else if(k==='esc'||k==='win')x+=` · ${num(i.orb)} m/s, escape is ${num(i.esc)}`;else if(k==='catch'||k==='mcatch')x+=` · speed ${num(i.orb)} m/s`;
  return{k:'burn',i:'🔥',t:BURN[k]||'Engine on!',n:x,f}}
 const n=S.nodeInfo(s);if(!n)return null;const left=n.start-s.t;
 if(left<9)return{k:'turn',i:'🧭',t:'Turning the rocket to point the right way.',n:`Burn in ${Math.max(0,Math.ceil(left))} s`,f:null};
 if(k==='win'&&b&&left>7200){const a=lead(b,s.t),w=lead(b,s.node.t);return{k:'wait',i:'⏳',t:WAIT.win,n:`${cap(name(b))} is ${side(a)}. We need ${Math.round(Math.abs(w))}°${w<0!==a<0?(w<0?' behind':' ahead'):''}. Burn in ${dur(left)}`,f:undefined,to:n.start}}
 return{k:'wait',i:'⏳',t:WAIT[k]||'Coasting to the burn.',n:`Burn in ${dur(left)}`,f:undefined,to:n.start};
}
const SKIP={leave:()=>'We’re coasting to the edge of Earth’s {soi|gravity zone}. Earth’s pull gets weaker and weaker.',cruise:b=>b==='moon'?'Earth is still pulling on us, so we slow down as we climb to the Moon.':INNER[b]?'We’re falling toward the Sun, so we speed up! The closest spot of a path like this is its {perihelion|perihelion}.':'We’re climbing away from the Sun, so we slow down. The farthest spot of a path like this is its {aphelion|aphelion}.',
 swing:b=>`${cap(name(b))} is bending our path. The engine is off! This open curve is a {hyperbola|hyperbolic path}.`,photo:b=>`Falling to the {periapsis|low point}, where we pass closest to ${name(b)}.`,far:()=>'The engine is off. Earth still pulls, but it can’t stop us now.'};
function live(s,m,step,run){
 const st=m.steps[step],k=st?st.id==='round2'?'round2':kind(st):'';if(!st)return null;const i=S.info(s);
 if(s.status==='crash')return null;
 if(s.auto==='ascent')return ascent(s);
 if(s.auto==='land'){const h=`${dist(i.agl)} up · ${num(i.srf)} m/s`;
  if(!s.landPhase)return{k:'ready',i:'🧭',t:'Getting ready to land.',n:h,f:null};
  if(s.landPhase==='wait')return{k:'sun',i:'🌅',t:'We’re waiting for sunshine, so we can see where we land.',n:h,f:null};
  if(s.landPhase!=='brake')return{k:'drop',i:'🔥',t:'Burning {retrograde|backward} to drop out of orbit.',n:h,f:null};
  if(s.chute)return{k:'chute',i:'🪂',t:'Parachute open! But the air is too thin to stop us.',n:h,f:null};
  if(i.agl<300&&i.srf<60)return{k:'soft',i:'🐢',t:'Almost there! Nice and slow now.',n:h,f:null};
  if(s.thr>.02)return{k:'brake',i:'🔥',t:'Engine on! The lower we get, the slower we go.',n:h,f:null};
  if(s.body==='venus'&&i.srf<140&&i.alt<6e4)return{k:'sink',i:'🍯',t:'The air is so thick that we sink slowly, like a stone in honey.',n:h,f:null};
  if(S.BODY[s.body].air&&S.inAir(s))return{k:'air',i:'💨',t:'The air is slowing us down for free. The heat shield gets very hot!',n:h,f:null};
  return{k:'fall',i:'⬇️',t:'Falling, with the engine off. Soon we’ll slow down.',n:h,f:null}}
 if(s.auto==='aero')return{k:'aero',i:S.inAir(s)?'💨':'🔁',t:S.inAir(s)?'Dipping into the top of the air! It slows us down.':'Around we go again. Each dip lowers the high point.',n:`High point ${dist(i.ap)}`,f:null};
 if(s.auto==='node')return node(s,k,m,step)||null;
 if(s.warpTo!=null&&run)return{k:'skip',i:'⏩',t:(SKIP[k]||(()=>'Skipping ahead in time.'))(goal(m,step)),n:`${dur(s.warpTo-s.t)} to go · ${num(i.orb)} m/s`,f:undefined,to:s.warpTo};
 if(!st.act&&s.status==='fly'&&!m.free){const up=i.vv>0,h=`${dist(i.agl)} up · ${num(i.srf)} m/s`;
  if(st.id==='down')return s.chute>.5?{k:'chute',i:'🪂',t:'The parachute is open. Nice and slow!',n:h,f:null}:{k:'fall',i:'⬇️',t:i.alt>6e4?'Still above the air, and falling back.':'The air is slowing us down. That push is {drag|drag}.',n:h,f:null};
  if(st.id==='coast'||st.id==='space')return{k:'coast',i:up?'⬆️':'⬇️',t:S.engineOn(s)?'Engine on! Going up.':'Engine off, and still going up. Gravity slows us down bit by bit.',n:h+(isFinite(i.ap)?` · high point ${dist(i.ap)}`:''),f:Math.min(1,i.alt/6e4)}}
 return null;
}

// ---------- What changed ----------
const near=(s,b)=>S.path(s).find(g=>g.body===b);
function snap(s){const i=S.info(s),sun=S.BODY[s.body].up==='sun'||s.body==='earth'?S.V.len(V.add(s.v,S.pace(s.body,s.t))):s.body==='sun'?i.orb:0;
 return{t:s.t,body:s.body,ap:i.ap,pe:i.pe,v:i.orb,sun,alt:i.alt,dv:S.budget(s).reduce((a,x)=>a+x.dv,0)}}
const from=(x,y)=>`${x} → ${y}`,low=x=>x<0?'in the ground':dist(x),high=x=>!isFinite(x)||x<0?'open':dist(x);
function result(a,s,m,step){ // one line for the step that just finished
 const st=m.steps[step];if(!st||!a)return'';const k=st.id==='round2'?'round2':kind(st),z=snap(s),g=goal(m,step),n=g&&S.BODY[g]?name(g):'',used=a.dv-z.dv,cost=used>1?` It took ${num(used)} m/s of our speed budget.`:'';
 switch(k){
  case'up':return`We’re ${dist(z.alt)} up, above the thickest air.`;
  case'turn':return`Going ${num(z.v)} m/s, with a high point of ${dist(z.ap)}.`;
  case'round':return`Low point: ${from(low(a.pe),low(z.pe))}. That’s an orbit!`+cost;
  case'raise':return`High point: ${from(high(a.ap),high(z.ap))}.`+cost;
  case'round2':return`Low point: ${from(low(a.pe),low(z.pe))}.`+cost;
  case'esc':return`Speed: ${from(num(a.v),num(z.v))} m/s. Nothing can pull us back now!`+cost;
  case'tli':return`High point: ${from(high(a.ap),high(z.ap))}. That reaches the Moon!`+cost;
  case'trim':case'fix':{const e=near(s,g);return e?`Now we’ll pass ${dist(e.o.rp-S.BODY[g].R)} above ${n}.`+cost:''}
  case'win':return`Speed: ${from(num(a.v),num(z.v))} m/s. Earth can’t hold us!`+cost;
  case'leave':return`We’re a tiny planet now, going ${num(z.sun)} m/s around the Sun.`;
  case'cruise':return g==='moon'?'We made it to the Moon’s gravity zone.':a.sun&&s.vIn?`Speed around the Sun: ${from(num(a.sun),num(s.vIn))} m/s. We ${s.vIn<a.sun?'slowed down on the climb':'sped up as we fell'}.`:'';
  case'swing':return s.vIn?`Speed around the Sun: ${from(num(s.vIn),num(z.v))} m/s. No fuel used!`:'';
  case'catch':case'mcatch':return z.ap<Infinity?`Caught! Our orbit is ${low(z.pe)} by ${high(z.ap)}.`+cost:'';
  case'aero':return`High point: ${from(high(a.ap),high(z.ap))}, with almost no fuel!`;
  default:return''}
}
// a quick reader needs about half a second per word, and nobody wants to wait forever
const words=t=>t.replace(/\{\w+\|([^}]+)\}/g,'$1').split(/\s+/).length,reading=t=>Math.max(7,Math.min(22,Math.round(words(t)/2+3)));
const api={title,goal,live,snap,result,reading,lead,WAIT,BURN};
if(typeof module!=='undefined')module.exports=api;else root.GUIDE=api;
})(typeof window!=='undefined'?window:globalThis);
