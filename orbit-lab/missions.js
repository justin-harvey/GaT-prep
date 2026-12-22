// Orbit Lab missions, words and guesses. Text is written for about a second-grade reader.
// {id|text} makes a tappable word that opens its card.
(function(root){
'use strict';
const S=typeof module!=='undefined'?require('./sim.js'):root.SIM;
const WORDS={
 gravity:['Gravity','The pull that brings things together. Earth pulls you down to the ground. Far from Earth the pull gets weaker, but it never stops.'],
 thrust:['Thrust','The push from a rocket engine. Fire shoots out the back, so the rocket is pushed forward.'],
 throttle:['Throttle','The engine power control. 0% is off and 100% is full power.'],
 twr:['Push power (thrust-to-weight ratio)','How strong the push is next to the weight of the rocket. It must be more than 1 to lift off. About 1.5 works well.'],
 fuel:['Fuel (propellant)','What the engine burns. Fuel is heavy! Most of a rocket’s weight is fuel.'],
 stage:['Stage','One piece of a rocket with its own engine and fuel. When it’s empty we drop it, because a lighter rocket speeds up more easily.'],
 booster:['Booster','A small extra rocket strapped on the side to help at liftoff. Once lit, it can’t be turned off.'],
 deltav:['Speed budget (delta-v)','How much a rocket can change its speed with the fuel it has. Every trip costs some. It is like money for moving around space.'],
 thrifty:['Engine thrift (specific impulse)','How far an engine stretches its fuel. A high number means it sips. A low number means it gulps.'],
 payload:['Payload','The thing the rocket carries, like a satellite or a Moon lander.'],
 pad:['Launch pad','Where the rocket starts. Ours is on the Equator in Brazil. The Earth spins fastest there, which gives us a free push to the east.'],
 atmosphere:['Air (atmosphere)','The blanket of air around Earth. In this lab it ends at 60 km. Above that, nothing slows you down.'],
 drag:['Drag','Air pushing back on you when you move fast. Stick your hand in the wind to feel it!'],
 gravityturn:['Gravity turn','Tipping over slowly as you climb. You go up first to leave the thick air, then sideways to build speed for orbit.'],
 orbit:['Orbit','Going around a planet or moon again and again. You are always falling, but you go sideways so fast that you keep missing the ground.'],
 apoapsis:['High point (apoapsis)','The highest spot on your path. You move slowest there. Around Earth it is also called apogee.'],
 periapsis:['Low point (periapsis)','The lowest spot on your path. You move fastest there. If it’s below the air, you will come back down.'],
 prograde:['Forward (prograde)','The way you are already moving. Burn forward to speed up. The other side of your orbit goes higher.'],
 retrograde:['Backward (retrograde)','The opposite of the way you are moving. Burn backward to slow down. The other side of your orbit drops lower.'],
 normal:['North and south (normal and anti-normal)','Straight out of the side of your orbit. Burning this way tips the whole orbit.'],
 radial:['Out and in (radial)','Away from the planet or toward it. Burning this way slides your high and low points around. It is not a good way to go higher!'],
 inclination:['Orbit tilt (inclination)','How much an orbit leans. 0° goes around the Equator. 90° goes over the North and South Poles.'],
 burn:['Burn','Running the engine for a while to change your path.'],
 node:['Planned burn (maneuver node)','A burn you plan ahead of time. The dashed yellow line shows your new path before you use any fuel.'],
 circularize:['Make it round (circularize)','A burn at the high or low point that turns a stretched orbit into a circle.'],
 hohmann:['Two-burn move (Hohmann transfer)','The thrifty way to a higher orbit. Burn once to stretch the orbit, coast to the top, then burn again to make it round.'],
 period:['Lap time (orbital period)','How long one trip around takes. Higher orbits take longer.'],
 geo:['Parking orbit in the sky (geostationary orbit)','A spot so high that one lap takes exactly one Earth day. From the ground, the satellite seems to stand still.'],
 polar:['Pole-to-pole orbit (polar orbit)','An orbit over both poles. Earth turns underneath, so the satellite sees all of it.'],
 escape:['Escape speed (escape velocity)','The speed you need to coast away and never fall back.'],
 tli:['Moon burn (trans-lunar injection)','A long forward burn that stretches your orbit all the way to the Moon.'],
 soi:['Gravity zone (sphere of influence)','The space where one world’s pull matters most. Near the Moon, the Moon is in charge.'],
 encounter:['Meet-up (encounter)','When your path and the Moon arrive at the same place at the same time.'],
 trim:['Aim fix (course correction)','A tiny burn on the way. A small push early makes a big difference far away.'],
 capture:['Catch burn (orbit insertion)','Slowing down near the Moon so its gravity can catch you. If you don’t slow down, you fly right past.'],
 lander:['Lander','A small ship with legs. The Moon has no air, so parachutes don’t work. It must land on its engine.'],
 kepler:['Speed rule (Kepler’s second law)','Things in orbit speed up when they’re low and slow down when they’re high.'],
 navball:['Ball compass (navball)','The ball that shows which way your rocket points. Blue is sky. The other color is the ground.']
};
const km=x=>Math.round(x/1e3);
const I=s=>S.info(s);
const near=s=>S.path(s);
// put a burn on the map, skip ahead to it and let the helper fly it
const fly=(s,n)=>{if(!n)return'no';s.node=n;s.next=null;S.invalidate(s);const i=S.nodeInfo(s);s.auto='node';if(i.start-7>s.t+4)s.warpTo=i.start-7;return'ok'};
const skip=(s,t)=>{if(t>s.t&&t<Infinity)s.warpTo=t};

const launch=(ap)=>[
 {id:'go',say:'Your rocket is on the {pad|launch pad}. Press LAUNCH to light the engine. Its {thrust|push} must beat the pull of {gravity|gravity}!',ok:s=>s.status==='fly',act:['🚀 LAUNCH',s=>{s.thr=1;if(s.helper)s.auto='ascent';S.pressStage(s)}]},
 {id:'up',say:'Up we go! We climb first to get out of the thick {atmosphere|air}, because {drag|drag} slows us down.',hand:'Flying by hand: hold steady until 1 km, then tilt a little to the east. Try 80°.',ok:s=>S.airAlt(s)>9000},
 {id:'turn',say:`Now the rocket tips over. This is a {gravityturn|gravity turn}. Orbit is not about going up. It is about going sideways, very fast! We want a {apoapsis|high point} of ${km(ap)} km.`,hand:`Flying by hand: tilt to 45° by 14 km and 20° by 35 km. Turn the engine off when your high point says ${km(ap)} km.`,ok:s=>{const i=I(s);return i.ap>=ap*.985&&(!s.auto||s.auto!=='ascent')&&S.airAlt(s)>45e3}},
];
const round1=[
 {id:'round',say:'Engine off. We are coasting! But our {periapsis|low point} is still too low, so we would fall back down. At the high point, {burn|burn} {prograde|forward} to {circularize|make the orbit round}.',map:1,act:['✨ Fly this burn',s=>fly(s,S.plans.circle(s))],ok:s=>I(s).pe>62e3&&s.body==='earth'&&S.airAlt(s)>6e4&&!s.burn}
];
const raise=(h,word)=>[
 {id:'raise',say:`You are in {orbit|orbit}! Now let’s go higher. Burn forward here, and the other side of the orbit rises to ${km(h).toLocaleString()} km. ${word||'This is step one of a {hohmann|two-burn move}.'}`,map:1,act:['✨ Fly this burn',s=>fly(s,S.plans.height(s,h))],ok:s=>I(s).ap>h*.965&&!s.burn&&I(s).e<1},
 {id:'round2',say:'Coast up to the high point. Watch your speed drop as you climb: that is the {kepler|speed rule}. At the top, burn forward to make it round.',map:1,act:['✨ Fly this burn',s=>fly(s,S.plans.circle(s))],ok:s=>Math.abs(I(s).pe-h)<h*.05&&Math.abs(I(s).ap-h)<h*.05&&!s.burn}
];
const drop=(test,wrong)=>({id:'release',say:'This is the spot. Let the satellite go!',act:['🛰️ Release satellite',s=>S.release(s)],big:1,ok:s=>s.sats.some(test),bad:s=>s.sats.length&&!s.pay&&!s.sats.some(test)?wrong:''});
const satO=x=>S.orbit(x.r,x.v,S.BODY[x.body].mu,x.t),H=(x,h,tol)=>{const o=satO(x),R=S.BODY.earth.R;return x.body==='earth'&&Math.abs(o.ra-R-h)<h*tol&&Math.abs(o.rp-R-h)<h*tol};
const moonTrip=[
 {id:'tli',say:'Next stop, the Moon! We don’t aim at the Moon. We aim at where it will be. When the time is right, a long {tli|Moon burn} stretches our orbit all the way out there.',map:1,view:'all',act:['✨ Plan and fly the Moon burn',s=>fly(s,S.plans.moon(s))],ok:s=>s.body==='earth'&&!s.burn&&!s.node&&(I(s).ap>29e6||near(s).some(g=>g.body==='moon'))},
 {id:'trim',say:'We are on the way! Let’s do an {trim|aim fix}: one tiny burn so we pass close to the Moon, but not into it.',map:1,view:'all',act:['✨ Fix our aim',s=>fly(s,S.plans.trim(s))],ok:s=>{const g=near(s).find(x=>x.body==='moon');return g&&!s.burn&&!s.node&&g.o.rp-S.BODY.moon.R>9e3&&g.o.rp-S.BODY.moon.R<9e4}},
 {id:'ride',say:'Now we coast with the engine off. Earth’s pull slows us down, until we enter the Moon’s {soi|gravity zone}.',map:1,view:'all',act:['⏩ Skip ahead to the Moon',s=>{const g=near(s);skip(s,g[0].t1+4)}],ok:s=>s.body==='moon'},
 {id:'catch',say:'The Moon is pulling us in, faster and faster! At the low point, burn {retrograde|backward}. This {capture|catch burn} lets the Moon’s gravity hold us.',map:1,view:'moon',act:['✨ Fly the catch burn',s=>fly(s,S.plans.capture(s))],ok:s=>s.body==='moon'&&!s.burn&&I(s).e<.6&&I(s).pe>6e3&&I(s).ap<4e5}
];
// trips to other planets
const go=(s,n,trip)=>{if(n)s.trip={...trip,T:n.T};return fly(s,n)},gone=s=>!s.burn&&!s.node&&(s.body==='sun'||s.body==='earth'&&I(s).e>1);
const aimed=(s,b,lo,hi,side)=>{ // side: 1 or -1 when it matters which way around we go
 const g=near(s).find(x=>x.body===b),h=g&&g.o.rp-S.BODY[b].R;return s.body===b||!!g&&!s.burn&&!s.node&&h>lo&&h<hi&&(!side||g.o.W[1]*side>0)};
const base={e1:'bison',e2:'hawk',b:0};
// one leg of the Grand Tour: fix the aim, coast, take a picture, get thrown onward
const leg=(b,from,aim,coast,snap,out)=>{const n=S.BODY[b].name,g=S.GRAND.to[b],pe=g?g.pe:1.6e6,R=S.BODY[b].R;return[
 {id:'fix-'+b,say:aim,map:1,view:'solar',act:['✨ Fix our aim',s=>{if(from)s.trip={b,T:g?g.T:S.GRAND.Tend,pe,side:g?g.side:-1};return fly(s,S.plans.chain(s))}],ok:s=>{const h=s.trip&&s.trip.b===b?s.trip.pe:pe;return aimed(s,b,h-R*.4,h+R*(g?.4:3),g&&g.side)}},
 {id:'ride-'+b,say:coast,map:1,view:'solar',act:['⏩ Skip ahead to '+n,s=>skip(s,near(s)[0].t1+4)],ok:s=>s.body===b},
 {id:b+'-photo',say:snap,map:1,view:b,act:['📸 Fly by and take the picture',s=>skip(s,s.t+I(s).tPe+1)],ok:s=>s.body===b&&S.V.dot(s.r,s.v)>0},
 ...(out?[{id:'swing-'+b,say:out,map:1,view:b,act:['⏩ Swing around '+n,s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'&&S.V.len(s.r)>S.BODY[b].D*.9}]:[])]};
const MISSIONS=[
 {id:'hop',name:'Touch Space',icon:'🎈',line:'Fly up to space and float back down.',goal:'Go above 60 km, then land safely.',teach:'Thrust, gravity and coasting',
  design:{...base,f1:9,f2:2,pay:'capsule'},plan:{head:90,start:800,end:150000,ap:78000,curve:.8},need:[['Reach space',1950]],thrift:8,
  ask:'The engine turns off at 40 km while you zoom up. What happens next?',opts:['The rocket stops right there','It keeps coasting up, then falls','It drops down right away'],ans:1,why:'It kept coasting up, even with the engine off! Gravity slowed it down bit by bit, then pulled it back.',
  steps:[{...launch(78000)[0]},{...launch(78000)[1]},
   {id:'coast',say:'We tilt just a little on this trip. Watch your {apoapsis|high point} number. That is how high you will coast after the engine stops!',ok:s=>s.topAlt>42e3},
   {id:'space',say:'The engine is off, but we are still going up. Air ends at 60 km in this lab. Almost there!',ok:s=>s.topAlt>60e3},
   {id:'sep',say:'You touched space! ✨ Now {gravity|gravity} is winning. Let go of the empty rocket so the capsule can use its parachute.',act:['🪂 Let the capsule go',s=>{while(s.stages.length){if(s.stages.length>1||s.boost)S.pressStage(s);else S.release(s)}}],ok:s=>!s.stages.length},
   {id:'down',say:'Falling! The {drag|air} slows us, then the parachute opens near 2 km. You can speed up time with the arrows at the top.',ok:s=>s.status==='landed'}]},
 {id:'orbit',name:'Around the World',icon:'🌍',line:'Make your first orbit.',goal:'Make an orbit where even the low point is above the air.',teach:'Orbit, high point, low point',
  design:{...base,f1:16,f2:5,pay:'capsule'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3450]],thrift:14,
  ask:'What keeps a satellite up in orbit?',opts:['There is no gravity up there','Its engine is always on','It goes sideways so fast it keeps missing the ground'],ans:2,why:'Gravity still pulls hard at 80 km! You were falling the whole way around, but moving sideways fast enough to keep missing the Earth.',
  steps:[...launch(80000),...round1]},
 {id:'weather',name:'Weather Watcher',icon:'🌀',line:'Put a weather satellite 300 km up.',goal:'Release the satellite in a round orbit 300 km high.',teach:'The two-burn move',
  design:{...base,f1:18,f2:6,pay:'weather'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3450],['Go higher',310]],thrift:18,target:300000,start:1,
  ask:'You are in a round orbit and burn forward. Where does the orbit get higher?',opts:['Right where you are','On the opposite side','Nowhere'],ans:1,why:'The far side went up! A burn always changes the opposite side the most. That is why you needed a second burn at the top.',
  steps:[...launch(80000),...round1,...raise(300000),drop(x=>H(x,3e5,.07),'That orbit is not round and 300 km high yet.')]},
 {id:'mapper',name:'Map Maker',icon:'🗺️',line:'Fly over the North and South Poles.',goal:'Release a map satellite in an orbit tilted 80° to 100°.',teach:'Orbit tilt and launch direction',
  design:{...base,f1:18,f2:6,pay:'mapper'},plan:{head:90,start:800,end:42000,ap:100000},need:[['Reach orbit (north)',3600]],thrift:18,target:100000,inc:90,pick:'head',
  ask:'A map satellite needs to see the whole Earth. Which way should we launch?',opts:['East, with Earth’s spin','North, toward the pole','Straight up'],ans:1,why:'Launching north made an orbit over both poles. Earth turns underneath, so the satellite sees every place. It cost more fuel, because we lost the free push from Earth’s spin.',
  steps:[{...launch(1e5)[0],say:'Check your compass first. For a {polar|pole-to-pole orbit}, launch north. That is 0° or 360° on the compass. Try 356° to cancel Earth’s spin!',ok:s=>s.status==='fly',
    first:{label:'🧭 Turn the compass to 356°',need:s=>{const h=s.plan.head;return!(h>335||h<12||h>165&&h<195)},fix:s=>{s.plan.head=s.head=356},why:'Not yet! The compass points the wrong way for the poles.'}},...launch(100000).slice(1),{...round1[0]},{...drop(x=>{const o=satO(x);return o.inc>=80&&o.inc<=100&&o.rp-S.BODY.earth.R>66e3},'That orbit does not cross the poles. Launch closer to north next time.')}]},
 {id:'relay',name:'Sky Phone',icon:'📡',line:'Park a satellite over one spot, very high.',goal:'Release the satellite in a round orbit 3,579 km high.',teach:'Lap time and geostationary orbit',
  design:{...base,f1:23,f2:9,pay:'relay'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3450],['Go way higher',1180]],thrift:24,target:3579000,start:1,
  ask:'Satellite A is low. Satellite B is very high. Which takes longer to go around?',opts:['Low satellite A','High satellite B','They tie'],ans:1,why:'High satellites move slower and have farther to go. At this height one lap takes one whole Earth day, so the satellite stays over the same spot!',
  steps:[...launch(80000),...round1,...raise(3579000,'That is {geo|so high} that one lap takes a whole Earth day.'),drop(x=>H(x,3.579e6,.05),'That orbit is not round and 3,579 km high yet.')]},
 {id:'probe',name:'Goodbye, Earth',icon:'👋',line:'Go so fast you never come back.',goal:'Reach escape speed and fly past the Moon’s distance.',teach:'Escape speed',
  design:{...base,f1:21,f2:7,pay:'probe'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3450],['Escape',1030]],thrift:20,start:1,
  ask:'What do you need to leave Earth and never fall back?',opts:['Enough speed','To point straight up','To launch at night'],ans:0,why:'Speed is the key! Once you reach escape speed you can turn the engine off. Gravity keeps slowing you down, but it never quite stops you.',
  steps:[...launch(80000),...round1,
   {id:'esc',say:'Orbit reached! To leave for good we need {escape|escape speed}. Burn forward and watch the path. The loop stretches, then snaps open!',map:1,act:['✨ Fly the escape burn',s=>fly(s,S.plans.escape(s))],ok:s=>s.body==='earth'&&I(s).e>=1&&!s.burn},
   {id:'far',say:'The path does not come back any more. Engine off! Let’s coast past the Moon’s distance and wave goodbye.',map:1,view:'all',act:['⏩ Skip ahead',s=>{const x=S.crossing(near(s)[0].o,4.6e7,1,s.t);skip(s,x+5)}],ok:s=>s.body==='earth'&&S.V.len(s.r)>4.5e7&&I(s).e>=1}]},
 {id:'orbiter',name:'Moon Loop',icon:'🌙',line:'Send a satellite to circle the Moon.',goal:'Release the orbiter in an orbit around the Moon.',teach:'Meeting the Moon, aim fixes, catch burns',
  design:{...base,f1:21,f2:9,pay:'orbiter'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3450],['Moon burn',960],['Aim fix',50],['Catch burn',260]],thrift:22,start:1,
  ask:'The Moon is moving. Where should we aim?',opts:['Right at the Moon','Where the Moon will be','Behind the Moon'],ans:1,why:'The trip took about a day in this lab, and the Moon kept moving. You had to aim at the empty spot where it was going to be.',
  steps:[...launch(80000),...round1,...moonTrip,{...drop(x=>x.body==='moon'&&satO(x).e<1&&satO(x).rp>S.BODY.moon.R+5e3,'The orbiter needs a safe orbit around the Moon.'),say:'We are circling the Moon! Let the orbiter go.'}]},
 {id:'lander',name:'Moon Landing',icon:'🌕',line:'Land softly on the Moon.',goal:'Touch down on the Moon slower than 8 m/s.',teach:'Everything, plus landing on engine power',
  design:{...base,b:2,f1:24,f2:10,pay:'lander'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3500],['Moon burn',960],['Aim fix',50],['Catch burn',260],['Landing',700]],thrift:26,start:1,
  ask:'The Moon has no air. How can we slow down to land?',opts:['With a parachute','With wings','With the engine'],ans:2,why:'Parachutes and wings need air to push on. The Moon has none, so the lander slowed down on its engine the whole way.',
  steps:[...launch(80000),...round1,...moonTrip,
   {id:'undock',say:'Time for the {lander|lander}. Let go of Stage 2. The lander has its own small engine and four legs.',act:['✂️ Let go of Stage 2',s=>{while(s.stages.length>1)S.pressStage(s);s.thr=0}],ok:s=>s.stages.length===1&&s.stages[0].lander},
   {id:'land',say:'Burn backward to drop out of orbit. Then keep pointing backward and burn to slow down. Touch the ground at less than 8 m/s!',hand:'Flying by hand: pick “Backward”. Keep your speed under about 1/20 of your height. At 1,000 m, go slower than 50 m/s.',act:['✨ Helper, land for me',s=>{s.node=null;s.auto='land';s.warp=4}],ok:s=>s.status==='landed'&&s.body==='moon'}]},
 {id:'mars',name:'Mission to Mars',icon:'🔴',to:'mars',line:'Fly to another planet and land.',goal:'Touch down on Mars slower than 8 m/s.',teach:'Launch windows, planet trips and landing with air',
  design:{...base,b:2,f1:27,f2:12,pay:'lander'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3500],['Mars burn',1120],['Aim fixes',120],['Catch burn',650],['Landing',250]],thrift:32,start:1,
  ask:'Can we leave for Mars any day we like?',opts:['Yes, any day','No, Earth and Mars must line up','Only at night'],ans:1,why:'Both planets keep moving, so you had to wait for the launch window. A real one opens about every 26 months!',
  steps:[...launch(80000),...round1,
   {id:'win',say:'Mars is moving too, so we must wait for a {window|launch window}. That’s when the {phaseangle|phase angle} is right: Mars needs to be about 44° ahead of us. Then one long burn sends us on a {hohmann|Hohmann transfer} around the Sun!',map:1,view:'solar',act:['✨ Wait for the window, then go',s=>{const n=S.plans.planet(s);if(n)s.trip={b:'mars',T:n.T};return fly(s,n)}],ok:s=>!s.burn&&!s.node&&(s.body==='sun'||s.body==='earth'&&I(s).e>1)},
   {id:'leave',say:'We are leaving Earth’s {soi|gravity zone}. Soon the Sun will be in charge, and we’ll be a tiny planet of our own!',map:1,view:'solar',act:['⏩ Skip to the edge',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'},
   {id:'fix',say:'Now we go around the Sun. Mars is very far away, so let’s do an {trim|aim fix}. A tiny push now moves us thousands of kilometres by the time we get there.',map:1,view:'solar',act:['✨ Fix our aim',s=>fly(s,S.plans.fix(s))],ok:s=>{const g=near(s).find(x=>x.body==='mars');return s.body==='mars'||g&&!s.burn&&!s.node&&g.o.rp-S.BODY.mars.R>65e3&&g.o.rp-S.BODY.mars.R<4e5}},
   {id:'cruise',say:'Settle in! A real trip takes about 8 or 9 months. In this smaller lab it is about 82 days. Good thing we can skip ahead.',map:1,view:'solar',act:['⏩ Skip ahead to Mars',s=>skip(s,near(s)[0].t1+4)],ok:s=>s.body==='mars'},
   {id:'mcatch',say:'Hello, Mars! Its gravity is pulling us in. At the {periapsis|low point}, burn {retrograde|backward} so Mars can {capture|catch us}.',map:1,view:'mars',act:['✨ Fly the catch burn',s=>fly(s,S.plans.capture(s))],ok:s=>s.body==='mars'&&!s.burn&&I(s).e<.6&&I(s).pe>52e3},
   {id:'undock',say:'We are in orbit around Mars! Let go of Stage 2. The {lander|lander} has a heat shield, a parachute and a small engine.',act:['✂️ Let go of Stage 2',s=>{while(s.stages.length>1)S.pressStage(s);s.thr=0}],ok:s=>s.stages.length===1&&s.stages[0].lander},
   {id:'land',say:'Mars has thin air. {aerobraking|The air slows us} first, then a parachute opens. But the air is too thin to land on a parachute alone, so the engine does the last part!',hand:'Flying by hand: burn backward to dip into the air, then turn the engine off. The parachute opens by itself below 9 km. It lets go near 900 m. Then burn to slow down.',act:['✨ Helper, land for me',s=>{s.node=null;s.auto='land';s.warp=4}],ok:s=>s.status==='landed'&&s.body==='mars'}]},
 {id:'venus',name:'Venus Dive',icon:'🟡',to:'venus',line:'Brake with air, then sink through the clouds.',goal:'Aerobrake into orbit, then land on Venus slower than 8 m/s.',teach:'Flying toward the Sun and aerobraking',
  design:{...base,b:2,f1:25,f2:10,pay:'lander'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3500],['Venus burn',1090],['Aim fixes',100],['Small catch burn',290],['Landing',60]],thrift:28,start:1,
  ask:'Venus is closer to the Sun than we are. How do we get there?',opts:['Point at the Sun and burn','Leave out the back, to go slower around the Sun','Speed up as much as we can'],ans:1,why:'Earth is already racing around the Sun. By leaving out the back we moved slower than Earth, so the Sun pulled our path inward to Venus!',
  steps:[...launch(80000),...round1,
   {id:'win',say:'To fall inward to Venus, we must go slower around the Sun than Earth does. So we speed up around Earth, but leave out the back door, behind Earth. First we wait for the {window|launch window}, when Venus is about 54° behind us.',map:1,view:'solar',act:['✨ Wait for the window, then go',s=>go(s,S.plans.planet(s,'venus',1.3e5),{b:'venus',pe:1.3e5})],ok:gone},
   {id:'leave',say:'Watch the map. Our new path dips in toward the Sun. The closer we get, the faster we go.',map:1,view:'solar',act:['⏩ Skip to the edge',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'},
   {id:'fix',say:'Time for an {trim|aim fix}, so we pass just above the air of Venus.',map:1,view:'solar',act:['✨ Fix our aim',s=>fly(s,S.plans.fix(s))],ok:s=>aimed(s,'venus',75e3,4e5)},
   {id:'cruise',say:'We are falling toward the Sun and speeding up. A real trip to Venus takes about 5 months.',map:1,view:'solar',act:['⏩ Skip ahead to Venus',s=>skip(s,near(s)[0].t1+4)],ok:s=>s.body==='venus'},
   {id:'mcatch',say:'A full {capture|catch burn} would take a lot of fuel. Let’s be clever! We burn just enough to be caught in a long, stretched orbit.',map:1,view:'venus',act:['✨ Fly the small catch burn',s=>fly(s,S.plans.capture(s,8e6))],ok:s=>s.body==='venus'&&!s.burn&&!s.node&&I(s).e<.95},
   {id:'aero',say:'Now for {aerobraking|aerobraking}. Each lap, we dip into the top of the air for a moment. The air slows us, and our {apoapsis|high point} drops. Watch the orbit shrink, almost for free!',hand:'Flying by hand: at the high point, burn backward a tiny bit so the low point is about 48 to 52 km. Point forward in the air. When the high point is under 300 km, go to it and burn forward to lift the low point above 70 km.',map:1,view:'venus',act:['✨ Aerobrake for me',s=>{s.node=null;s.auto='aero'}],ok:s=>s.body==='venus'&&!s.burn&&!s.node&&s.auto!=='aero'&&I(s).ap<4.5e5&&I(s).pe>71e3},
   {id:'undock',say:'The air saved us about 700 m/s of {deltav|delta-v}! Now let go of Stage 2.',act:['✂️ Let go of Stage 2',s=>{while(s.stages.length>1)S.pressStage(s);s.thr=0}],ok:s=>s.stages.length===1&&s.stages[0].lander},
   {id:'land',say:'The air on Venus is about 90 times heavier than ours at the ground. It’s so thick that we don’t need a parachute. We’ll sink like a stone in honey!',hand:'Flying by hand: burn backward to dip into the air, then turn the engine off and wait. Give a little push near the ground.',act:['✨ Helper, land for me',s=>{s.node=null;s.auto='land';s.warp=4}],ok:s=>s.status==='landed'&&s.body==='venus'}]},
 {id:'mercury',name:'Mercury Slingshot',icon:'⚫',to:'mercury',line:'Use Venus to throw us to Mercury.',goal:'Fly past Mercury and take its picture.',teach:'Gravity assists',
  design:{...base,b:2,f1:25,f2:9,pay:'probe'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3500],['Venus burn',1310],['Aim fixes',200]],thrift:27,start:1,
  ask:'How can flying past Venus help us reach Mercury?',opts:['We can fill up with fuel there','Venus’s gravity bends our path for free','The clouds push us along'],ans:1,why:'That was a gravity assist! Venus pulled on us as we flew by. We lost speed around the Sun, so we fell in to Mercury. Mariner 10 did this first, in 1974.',
  steps:[...launch(80000),...round1,
   {id:'win',say:'Mercury is deep down near the Sun. Going straight there takes too much fuel. So we’ll use a {assist|gravity assist} from Venus! Earth, Venus and Mercury must all line up.',map:1,view:'solar',act:['✨ Wait for the window, then go',s=>go(s,S.plans.sling(s),{b:'venus',pe:S.SLING.pe,side:S.SLING.side})],ok:gone},
   {id:'leave',say:'This path cuts across the orbit of Venus. We won’t stop there. We’re just swinging by!',map:1,view:'solar',act:['⏩ Skip to the edge',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'},
   {id:'fix',say:'Aim matters a lot here. We must pass in front of Venus at just the right height. A small {trim|aim fix} does it.',map:1,view:'solar',act:['✨ Fix our aim',s=>fly(s,S.plans.fix(s))],ok:s=>aimed(s,'venus',S.SLING.pe-7e4,S.SLING.pe+7e4,S.SLING.side)},
   {id:'cruise',say:'Here comes Venus! Watch your speed around the Sun before and after we pass.',map:1,view:'solar',act:['⏩ Skip ahead to Venus',s=>{s.vSun=S.V.len(S.path(s)[0]&&S.stateAt(s,near(s)[0].t1-1).v);skip(s,near(s)[0].t1+4)}],ok:s=>s.body==='venus'},
   {id:'swing',say:'We’re going too fast to be caught. This open curve is a {hyperbola|hyperbolic path}. Venus bends it, and that slows us down around the Sun. No fuel needed!',map:1,view:'venus',act:['⏩ Swing around Venus',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'&&s.trip&&S.V.len(s.r)<S.BODY.venus.D*1.05},
   {id:'fix2',say:'It worked! Our path now drops all the way to Mercury. One more {trim|aim fix} to pass close by.',map:1,view:'solar',act:['✨ Fix our aim',s=>{s.trip={b:'mercury',T:S.SLING.Tm,pe:2e5,side:-1};return fly(s,S.plans.fix(s))}],ok:s=>aimed(s,'mercury',5e4,2.5e6)},
   {id:'cruise2',say:'Down we go! The Sun is pulling hard, and we’re speeding up again. That is the {kepler|speed rule}.',map:1,view:'solar',act:['⏩ Skip ahead to Mercury',s=>skip(s,near(s)[0].t1+4)],ok:s=>s.body==='mercury'},
   {id:'photo',say:'Mercury! We’ll be closest at the {periapsis|low point}. Get the camera ready!',map:1,view:'mercury',act:['📸 Fly by and take the picture',s=>skip(s,s.t+I(s).tPe+1)],ok:s=>s.body==='mercury'&&S.V.dot(s.r,s.v)>0}]},
 {id:'jupiter',name:'Jupiter Deep Dive',icon:'🟠',to:'jupiter',line:'Get caught by the biggest planet.',goal:'Put an orbiter around Jupiter.',teach:'The Oberth effect',
  design:{...base,e2:'rhino',b:2,f1:27,f2:14,pay:'orbiter'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3500],['Jupiter burn',2010],['Aim fix',150],['Catch burn',220]],thrift:34,start:1,
  ask:'We need one burn to get caught by Jupiter. Where does it work best?',opts:['Far away, where it is calm','At the low point, where we fly fastest','Anywhere is the same'],ans:1,why:'That is the Oberth effect! Deep down we were moving very fast, so each bit of fuel changed our energy much more. Far from Jupiter, the same job takes many times more fuel.',
  steps:[...launch(80000),...round1,
   {id:'win',say:'Jupiter is five times farther from the Sun than we are. That takes a big burn at just the right {window|launch window}!',map:1,view:'solar',act:['✨ Wait for the window, then go',s=>go(s,S.plans.planet(s,'jupiter',3.4e6),{b:'jupiter',pe:3.4e6})],ok:gone},
   {id:'leave',say:'Look how far our path reaches! We’ll cross the path of Mars and keep going.',map:1,view:'solar',act:['⏩ Skip to the edge',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'},
   {id:'fix',say:'Jupiter is a long way off, so a tiny mistake now would be a huge miss later. Time for an {trim|aim fix}.',map:1,view:'solar',act:['✨ Fix our aim',s=>fly(s,S.plans.fix(s))],ok:s=>aimed(s,'jupiter',5e5,2e7)},
   {id:'cruise',say:'As we climb away from the Sun, we slow down more and more. A real trip like this takes almost 3 years.',map:1,view:'solar',act:['⏩ Skip ahead to Jupiter',s=>skip(s,near(s)[0].t1+4)],ok:s=>s.body==='jupiter'},
   {id:'mcatch',say:'Jupiter is pulling us in, faster and faster. We wait until the {periapsis|low point} to burn. Down there a small burn does a big job. That’s the {oberth|Oberth effect}!',map:1,view:'jupiter',act:['✨ Fly the catch burn',s=>fly(s,S.plans.capture(s,1e9))],ok:s=>s.body==='jupiter'&&!s.burn&&!s.node&&I(s).e<1},
   {id:'release-photo',say:'Caught! We’re in a long, stretched orbit around the biggest planet. Let the orbiter go and take a picture!',act:['🛰️ Release and take a picture',s=>S.release(s)],big:1,ok:s=>s.sats.some(x=>x.body==='jupiter')}]},
 {id:'saturn',name:'Saturn Express',icon:'🪐',to:'saturn',line:'Let Jupiter throw you to the rings.',goal:'Fly past Saturn and photograph its rings.',teach:'Using a planet to speed up',
  design:{...base,e2:'rhino',b:2,f1:27,f2:14,pay:'probe'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3500],['Jupiter burn',2010],['Aim fixes',350]],thrift:34,start:1,
  ask:'Venus slowed us down when we passed in front of it. What happens if we pass behind Jupiter?',opts:['Jupiter speeds us up','Jupiter slows us down too','Nothing changes'],ans:0,why:'Passing behind a planet lets it pull us along the way it’s going, so we steal a tiny bit of its motion. Jupiter is so heavy it doesn’t even notice! The Voyager probes did this in 1979.',
  steps:[...launch(80000),...round1,
   {id:'win',say:'Saturn is almost twice as far as Jupiter. We’ll get there with a {assist|gravity assist}! First, a big burn toward Jupiter.',map:1,view:'solar',act:['✨ Wait for the window, then go',s=>go(s,S.plans.grand(s),{b:'jupiter',pe:S.GRAND.pe,side:S.GRAND.side})],ok:gone},
   {id:'leave',say:'Our path only just reaches Jupiter. Without help, we’d fall back toward the Sun.',map:1,view:'solar',act:['⏩ Skip to the edge',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'},
   {id:'fix',say:'We must pass behind Jupiter at just the right distance. An {trim|aim fix} now saves lots of fuel later.',map:1,view:'solar',act:['✨ Fix our aim',s=>fly(s,S.plans.fix(s))],ok:s=>aimed(s,'jupiter',S.GRAND.pe-3e6,S.GRAND.pe+3e6,S.GRAND.side)},
   {id:'cruise',say:'Remember our speed around the Sun as we get there. It’s about to change!',map:1,view:'solar',act:['⏩ Skip ahead to Jupiter',s=>skip(s,near(s)[0].t1+4)],ok:s=>s.body==='jupiter'},
   {id:'swing',say:'Here comes the slingshot! Jupiter bends our path and drags us along with it.',map:1,view:'jupiter',act:['⏩ Swing around Jupiter',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'&&S.V.len(s.r)>S.BODY.jupiter.D*.9&&!!s.vIn},
   {id:'fix2',say:'Whoosh! Now our path reaches way out past Saturn. One more {trim|aim fix} to meet it.',map:1,view:'solar',act:['✨ Fix our aim',s=>{s.trip={b:'saturn',T:S.GRAND.to.saturn.T,pe:9.5e6,side:-1};return fly(s,S.plans.fix(s))}],ok:s=>aimed(s,'saturn',7.6e6,4e7)},
   {id:'cruise2',say:'It’s a long, quiet ride. Out here the Sun looks small, and each planet is very far from the next.',map:1,view:'solar',act:['⏩ Skip ahead to Saturn',s=>skip(s,near(s)[0].t1+4)],ok:s=>s.body==='saturn'},
   {id:'photo',say:'Look at those rings! They are made of ice and rock. We’ll pass just outside them. Camera ready!',map:1,view:'saturn',act:['📸 Fly by and take the picture',s=>skip(s,s.t+I(s).tPe+1)],ok:s=>s.body==='saturn'&&S.V.dot(s.r,s.v)>0}]},
 {id:'grand',name:'The Grand Tour',icon:'🌟',to:'neptune',line:'Four giant planets in one flight.',goal:'Fly past Jupiter, Saturn, Uranus and Neptune, and photograph them all.',teach:'Chaining gravity assists, like Voyager 2',
  design:{...base,e2:'rhino',b:2,f1:28,f2:15,pay:'probe'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3500],['Jupiter burn',2010],['Aim fixes',250]],thrift:34,start:1,
  ask:'Voyager 2 set off in 1977 to visit four giant planets. Why was that a special time?',opts:['The Sun was cooler that year','The giant planets were lined up just right','Rockets were bigger back then'],ans:1,why:'The four giants lined up so that each one could throw Voyager 2 on to the next. That happens only about once every 176 years! Voyager 2 is still the only ship to visit Uranus and Neptune.',
  steps:[...launch(80000),...round1,
   {id:'win',say:'This is the big one! Jupiter, Saturn, Uranus and Neptune are lined up. Each will throw us to the next with a {assist|gravity assist}. It all starts with one big burn.',map:1,view:'solar',act:['✨ Wait for the window, then go',s=>go(s,S.plans.grand(s),{b:'jupiter',pe:S.GRAND.pe,side:S.GRAND.side})],ok:gone},
   {id:'leave',say:'Goodbye, Earth! We won’t be coming back from this trip.',map:1,view:'solar',act:['⏩ Skip to the edge',s=>skip(s,near(s)[0].t1+900)],ok:s=>s.body==='sun'},
   ...leg('jupiter',null,'First, aim for the right spot behind Jupiter. A small {trim|aim fix} is all we need.','First stop, Jupiter! It pulls us in faster and faster.','The biggest planet of all. Get the camera ready!','Hold on! Jupiter throws us toward Saturn.'),
   ...leg('saturn','jupiter','We’re much faster now. Fix our aim for Saturn.','We are coasting to the ringed planet.','Saturn! We’ll fly by just outside its bright rings.','Now Saturn’s turn. It bends our path toward Uranus.'),
   ...leg('uranus','saturn','No ship but Voyager 2 has gone this way. Fix our aim for Uranus.','This part took Voyager 2 more than 4 years. It’s cold and dark out here.','Uranus is tipped over on its side! See how its thin rings stand up?','One more throw. Uranus sends us to the last planet.'),
   ...leg('neptune','uranus','Neptune is 30 times farther from the Sun than Earth is. One last {trim|aim fix}!','The longest ride of all. A radio message from here takes about 4 hours to reach Earth.','Neptune, the last planet! It’s deep blue, with the fastest winds of all.')]},
 {id:'free',name:'Free Flight',icon:'🧪',line:'Build any rocket. Go anywhere.',goal:'No goal. Try things!',teach:'Whatever you like',free:1,
  design:{...base,f1:24,f2:9,b:2,pay:'weather'},plan:{head:90,start:800,end:42000,ap:80000},need:[['Reach orbit',3450]],start:1,steps:[{...launch(80000)[0]},{id:'free',say:'It’s all yours! Open 📐 Plan to try burns. Release satellites anywhere you like. They stay in your sky.',ok:()=>false}]}
];
const WHY={bend:['The rocket bent!','You were going very fast in thick air and turned too sharply. The wind pushed on the side of the rocket. Point close to the way you are moving until you are above 40 km.'],
 fast:['Too fast!','You hit the ground too quickly. Start slowing down sooner, and keep pointing backward.'],side:['It tipped over!','You were sliding sideways when you touched down. Slow the sideways motion first.'],
 tilt:['It fell over!','The lander was leaning too far. Point straight up just before you land.'],gas:['No ground here!','This planet is made of gas. There is nothing to land on, so the ship just sank into the clouds. Keep your low point well above them.'],legs:['No legs!','This part of the rocket has no landing legs. Only the capsule and the Moon lander can land.']};
const api={WORDS,MISSIONS,WHY,fly,skip};
if(typeof module!=='undefined')module.exports=api;else root.LAB=api;
})(typeof window!=='undefined'?window:globalThis);
