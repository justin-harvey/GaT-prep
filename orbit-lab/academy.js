// Orbit Lab academy: seven milestones, each with study cards and a terminology test.
// No page code in here except small SVG pictures, so tests.js can check every question.
(function(root){
'use strict';
const L=typeof module!=='undefined'?require('./missions.js'):root.LAB;
// New words. Same shape as LAB.WORDS: [title, what it means]
Object.assign(L.WORDS,{
 apogee:['Apogee','The high point of an orbit around Earth. “Gee” comes from the Greek word for Earth, like in geology. Apoapsis is the word for any world.'],
 perigee:['Perigee','The low point of an orbit around Earth. Periapsis is the word for any world.'],
 apolune:['Apolune','The high point of an orbit around the Moon. “Lune” means Moon.'],
 perilune:['Perilune','The low point of an orbit around the Moon.'],
 aphelion:['Aphelion','The spot where a planet is farthest from the Sun. “Helion” comes from the Greek word for Sun.'],
 perihelion:['Perihelion','The spot where a planet is closest to the Sun. Earth gets there in early January!'],
 eccentricity:['Eccentricity','A number for how stretched an orbit is. 0 is a perfect circle. Close to 1 is a long, skinny oval. At 1 or more, the path is open and you never come back.'],
 semimajor:['Semi-major axis','Half of the longest line across an orbit. It tells you how big the orbit is. A bigger orbit always has a longer lap.'],
 trueanomaly:['True anomaly','An angle that tells where you are on your orbit. It is 0° at the low point and 180° at the high point.'],
 ascnode:['Ascending node','The spot where a tilted orbit crosses the Equator going north. The spot where it crosses going south is the descending node.'],
 planechange:['Plane change','A burn sideways to your orbit that changes its tilt. It uses a lot of fuel, so pilots do it where they move slowly, or launch in the right direction to begin with.'],
 phaseangle:['Phase angle','The angle between you and the place you are chasing, measured from the world you both go around. It tells you when to burn.'],
 window:['Launch window','The time when everything lines up for a trip. A good window to Mars comes about every 26 months. Miss it, and you wait!'],
 oberth:['Oberth effect','A burn adds more energy when you are already moving fast. That is why big burns are done at the low point.'],
 assist:['Gravity assist','Flying close behind or in front of a moving planet to speed up or slow down, using almost no fuel. The Voyager probes did this to reach the outer planets.'],
 aerobraking:['Aerobraking','Dipping into the top of a planet’s air to slow down. The air does the work, so you save fuel.'],
 rendezvous:['Rendezvous','Meeting another ship in space. You need the same place, the same time and the same speed. Say it “RON-day-voo”.'],
 rocketeq:['Rocket equation','The math of fuel. More fuel gives more speed, but fuel is heavy, so each extra tonne helps a little less. That is why rockets have stages.'],
 kepler1:['Kepler’s first law','Orbits are ovals (ellipses). The world you go around is not in the middle. It sits at a special spot called a focus.'],
 kepler3:['Kepler’s third law','Bigger orbits have longer laps. The rule is exact: the lap time squared grows like the orbit size cubed.'],
 visviva:['Vis-viva equation','One formula that gives your speed anywhere on an orbit. It needs only your distance and the size of the orbit.'],
 hyperbola:['Hyperbolic path','An open path that never closes into a loop. You are on one whenever you go faster than escape speed.'],
 lagrange:['Lagrange point','One of five spots where the pull of two worlds lets a small ship keep pace with them. The Webb telescope circles near one.'],
 maxq:['Max Q','The moment on the way up when the air pushes hardest on the rocket. After that the air is thinner and the push drops.'],
 mercury:['Mercury','Planet 1. The smallest planet and the closest to the Sun. It zips around the Sun in just 88 days.'],
 venus:['Venus','Planet 2. The hottest planet. Its thick clouds trap heat like a blanket.'],
 earth:['Earth','Planet 3. Our home, and the only place we know of with living things.'],
 mars:['Mars','Planet 4. The Red Planet. It is rusty, and it has the tallest volcano we know of, Olympus Mons.'],
 jupiter:['Jupiter','Planet 5. The biggest planet. Its Great Red Spot is a storm wider than Earth.'],
 saturn:['Saturn','Planet 6. It has bright, wide rings made of ice and rock.'],
 uranus:['Uranus','Planet 7. It is tipped over so far that it spins on its side.'],
 neptune:['Neptune','Planet 8. The farthest planet from the Sun. It is deep blue, very cold and very windy.']
});
// Test facts: n = the real name, c = a clue that never uses the name, x = words too close to offer as wrong answers
const Q={
 gravity:{n:'gravity',c:'The pull that brings things together'},thrust:{n:'thrust',c:'The push from a rocket engine'},throttle:{n:'throttle',c:'The control that sets engine power from 0% to 100%'},
 fuel:{n:'propellant',c:'What a rocket engine burns, and most of a rocket’s weight'},stage:{n:'stage',c:'One piece of a rocket that is dropped when it’s empty'},booster:{n:'booster',c:'An extra rocket strapped on the side to help at liftoff'},
 payload:{n:'payload',c:'The thing a rocket carries, like a satellite'},atmosphere:{n:'atmosphere',c:'The blanket of air around a planet'},drag:{n:'drag',c:'Air pushing back on something that moves fast'},twr:{n:'thrust-to-weight ratio',c:'How strong the push is next to how heavy the rocket is'},
 orbit:{n:'orbit',c:'Going around a world again and again, falling but always missing the ground'},apoapsis:{n:'apoapsis',c:'The highest point of an orbit around any world',x:['apogee','apolune','aphelion']},periapsis:{n:'periapsis',c:'The lowest point of an orbit around any world',x:['perigee','perilune','perihelion']},
 apogee:{n:'apogee',c:'The highest point of an orbit around Earth',x:['apoapsis']},perigee:{n:'perigee',c:'The lowest point of an orbit around Earth',x:['periapsis']},prograde:{n:'prograde',c:'The direction you are already moving'},retrograde:{n:'retrograde',c:'The opposite of the way you are moving'},
 inclination:{n:'inclination',c:'How much an orbit leans away from the Equator'},gravityturn:{n:'gravity turn',c:'Tipping over slowly during launch to build sideways speed'},
 burn:{n:'burn',c:'Running the engine for a while to change your path',x:['node']},node:{n:'maneuver node',c:'A burn you plan on the map ahead of time',x:['burn']},deltav:{n:'delta-v',c:'How much a rocket can change its speed with the fuel it has'},normal:{n:'normal',c:'Straight out of the north side of an orbit around Earth’s Equator'},radial:{n:'radial',c:'Straight toward or away from the world you go around'},
 circularize:{n:'circularize',c:'To turn a stretched orbit into a round one'},hohmann:{n:'Hohmann transfer',c:'The thrifty two-burn way to move to a higher orbit'},period:{n:'orbital period',c:'How long one trip around takes'},eccentricity:{n:'eccentricity',c:'A number for how stretched an orbit is'},thrifty:{n:'specific impulse',c:'How far an engine stretches its fuel'},
 escape:{n:'escape velocity',c:'The speed you need to coast away and never fall back'},soi:{n:'sphere of influence',c:'The space where one world’s pull matters most'},tli:{n:'trans-lunar injection',c:'The long burn that sends you toward the Moon'},encounter:{n:'encounter',c:'When your path and a moon or planet meet at the same time'},trim:{n:'course correction',c:'A tiny burn on the way to fix your aim'},
 capture:{n:'orbit insertion',c:'Slowing down near a world so its gravity can hold you'},apolune:{n:'apolune',c:'The highest point of an orbit around the Moon',x:['apoapsis']},perilune:{n:'perilune',c:'The lowest point of an orbit around the Moon',x:['periapsis']},geo:{n:'geostationary orbit',c:'So high that one lap takes a whole day, so you stay over one spot'},polar:{n:'polar orbit',c:'An orbit that passes over the North and South Poles'},
 semimajor:{n:'semi-major axis',c:'Half of the longest line across an orbit'},trueanomaly:{n:'true anomaly',c:'The angle from the low point to where you are now'},ascnode:{n:'ascending node',c:'Where a tilted orbit crosses the Equator going north'},planechange:{n:'plane change',c:'A sideways burn that changes how much an orbit leans'},oberth:{n:'Oberth effect',c:'Burning while you move fast adds more energy'},
 rocketeq:{n:'rocket equation',c:'The math that shows why each extra tonne of fuel helps a little less'},kepler1:{n:'Kepler’s first law',c:'Orbits are ovals, with the world at a focus'},kepler:{n:'Kepler’s second law',c:'You move fastest when low and slowest when high'},kepler3:{n:'Kepler’s third law',c:'The bigger the path around the Sun, the longer the lap',x:['period']},visviva:{n:'vis-viva equation',c:'A formula for your speed at any spot on an orbit'},
 phaseangle:{n:'phase angle',c:'The angle between you and the place you are chasing'},window:{n:'launch window',c:'The time when everything lines up for a trip'},assist:{n:'gravity assist',c:'Flying close to a moving planet to change speed with almost no fuel'},aerobraking:{n:'aerobraking',c:'Dipping into the top of the air to slow down'},rendezvous:{n:'rendezvous',c:'Meeting another ship: same place, same time, same speed'},
 hyperbola:{n:'hyperbolic path',c:'An open curve that never closes into a loop'},lagrange:{n:'Lagrange point',c:'One of five spots where a small ship can keep pace with two worlds'},aphelion:{n:'aphelion',c:'Where a planet is farthest from the Sun'},perihelion:{n:'perihelion',c:'Where a planet is closest to the Sun'},maxq:{n:'max Q',c:'The moment during launch when air pushes hardest on the rocket',x:['drag']},
 mercury:{n:'Mercury',c:'The smallest planet, and the closest to the Sun'},venus:{n:'Venus',c:'The hottest planet, wrapped in thick clouds'},earth:{n:'Earth',c:'The only place we know of with living things'},mars:{n:'Mars',c:'The rusty Red Planet with the tallest volcano we know of'},jupiter:{n:'Jupiter',c:'The biggest planet, with a storm called the Great Red Spot'},saturn:{n:'Saturn',c:'The planet with the bright, wide rings of ice and rock'},uranus:{n:'Uranus',c:'The planet that spins on its side'},neptune:{n:'Neptune',c:'The farthest planet from the Sun, deep blue and very windy'}
};

// ---------- Pictures ----------
const K='#130d2b',txt=(x,y,t,s=17,c='#fff')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="${c}">${t}</text>`;
const wrap=(b,d,h=200)=>`<svg class="pic" viewBox="0 0 360 ${h}" role="img" aria-label="${d}"><rect width="360" height="${h}" rx="10" fill="#1d1350"/>${[[24,30],[330,22],[300,170],[60,176],[180,14],[344,120],[14,110]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="#fff"/>`).join('')}${b}</svg>`;
const pin=(x,y,t)=>`<g data-pick="${t}"><circle cx="${x}" cy="${y}" r="15" fill="#FFD93D" stroke="${K}" stroke-width="3"/>${txt(x,y+1,t,17,K)}</g>`;
const world=(x,y,r,c='#2FA0E8',c2='#5fbb4a')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${K}" stroke-width="3"/>${c2?`<path d="M${x-r*.7} ${y-r*.1}q${r*.2} ${-r*.6} ${r*.7} ${-r*.45}q${r*.3} ${r*.4} ${-r*.1} ${r*.6}q${-r*.4} ${r*.35} ${-r*.6} ${-r*.15}z" fill="${c2}"/>`:''}`;
const ov='fill="none" stroke="#6fe3ff" stroke-width="4"',arrow=(x,y,dx,dy,c='#ff9f5a')=>{const l=Math.hypot(dx,dy),u=dx/l,v=dy/l,X=x+dx,Y=y+dy;return`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="5"/><path d="M${X+u*11} ${Y+v*11}L${X-v*8} ${Y+u*8}L${X+v*8} ${Y-u*8}z" fill="${c}"/>`};
// oval with the world at the right-hand focus: low point on the right, high point on the left
const oval=(pins,c,c2)=>`<ellipse cx="180" cy="100" rx="140" ry="78" ${ov}/>${world(296,100,15,c,c2)}${pins.map(p=>pin(...p)).join('')}`;
const PC={mercury:['#b9a99a','#9c8a7b'],venus:['#f0cf8a','#e2b365'],earth:['#2FA0E8','#5fbb4a'],mars:['#e0703f','#b9502c'],jupiter:['#e9c59a','#c08a5d'],saturn:['#f2d58e','#d4ab5c'],uranus:['#9fe5e8','#7fcfd6'],neptune:['#3f6fe8','#2c50bd']};
function planet(id,x,y,r){const[a,b]=PC[id],k='c'+id+Math.round(x),band=(o,h,c)=>`<rect x="${x-r}" y="${y+o*r}" width="${2*r}" height="${h*r}" fill="${c}"/>`;let s='',back='',front='';
 if(id==='jupiter')s=band(-.62,.2,b)+band(-.2,.26,b)+band(.34,.18,b)+`<ellipse cx="${x+r*.35}" cy="${y+r*.28}" rx="${r*.26}" ry="${r*.16}" fill="#d9482f"/>`;
 else if(id==='saturn'){s=band(-.35,.18,b)+band(.2,.16,b);const g=(p)=>`<path d="M${x-r*2} ${y}A${r*2} ${r*.55} 0 0 ${p} ${x+r*2} ${y}" fill="none" stroke="${K}" stroke-width="${r*.42}"/><path d="M${x-r*2} ${y}A${r*2} ${r*.55} 0 0 ${p} ${x+r*2} ${y}" fill="none" stroke="#ffe9b0" stroke-width="${r*.27}"/>`;back=g(1);front=g(0)}
 else if(id==='uranus'){s=`<rect x="${x-r*.18}" y="${y-r}" width="${r*.3}" height="${2*r}" fill="${b}"/>`;const g=p=>`<path d="M${x} ${y-r*1.6}A${r*.35} ${r*1.6} 0 0 ${p} ${x} ${y+r*1.6}" fill="none" stroke="#e8fbff" stroke-width="2.5"/>`;back=g(0);front=g(1)}
 else if(id==='neptune')s=band(-.4,.12,b)+`<ellipse cx="${x-r*.25}" cy="${y+r*.25}" rx="${r*.3}" ry="${r*.15}" fill="${b}"/>`+band(.6,.06,'#cfe0ff');
 else if(id==='mars')s=`<ellipse cx="${x+r*.2}" cy="${y+r*.15}" rx="${r*.55}" ry="${r*.24}" fill="${b}"/><circle cx="${x-r*.4}" cy="${y-r*.3}" r="${r*.17}" fill="${b}"/><ellipse cx="${x}" cy="${y-r}" rx="${r*.45}" ry="${r*.2}" fill="#fff"/>`;
 else if(id==='mercury')s=[[-.35,-.25,.22],[.3,.1,.28],[-.15,.5,.16],[.25,-.55,.14]].map(p=>`<circle cx="${x+p[0]*r}" cy="${y+p[1]*r}" r="${p[2]*r}" fill="${b}"/>`).join('');
 else if(id==='venus')s=`<path d="M${x-r} ${y-r*.3}q${r*.5} ${-r*.35} ${r} 0t${r} 0v${r*.25}q${-r*.5} ${r*.3} ${-r} 0t${-r} 0z" fill="${b}"/>`+band(.4,.16,b);
 else return world(x,y,r);
 return`${back}<clipPath id="${k}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><g clip-path="url(#${k})">${s}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${K}" stroke-width="3"/>${front}`}
const NINE=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'],PX=[58,86,117,147,190,247,296,334],PR=[6,9,10,8,24,15,12,11];
const sun=`<circle cx="-26" cy="80" r="62" fill="#FFD93D" stroke="${K}" stroke-width="3"/>`;
const family=(hide=-1)=>wrap(sun+NINE.map((p,i)=>i===hide?`<circle cx="${PX[i]}" cy="80" r="${Math.max(13,PR[i])}" fill="#ff5d7a" stroke="#fff" stroke-width="3"/>${txt(PX[i],81,'?',19)}`:planet(p,PX[i],80,PR[i])).join('')+NINE.map((p,i)=>txt(PX[i],132,i+1,15)).join(''),hide<0?'The eight planets in order from the Sun':'The planets in order from the Sun. Number '+(hide+1)+' is hidden.',160);
const pics={
 points:()=>wrap(oval([[341,100,'A'],[180,22,'B'],[40,100,'C'],[180,178,'D']]),'A stretched orbit around Earth. A is the end nearest Earth, C is the far end, B and D are in between.'),
 moonpoints:()=>wrap(oval([[341,100,'A'],[180,22,'B'],[40,100,'C'],[180,178,'D']],'#c9c4dc',''),'A stretched orbit around the Moon. A is the end nearest the Moon, C is the far end.'),
 sunpoints:()=>wrap(oval([[341,100,'A'],[180,22,'B'],[40,100,'C'],[180,178,'D']],'#FFD93D',''),'A planet’s oval path around the Sun, drawn extra stretched. A is the end nearest the Sun, C is the far end.'),
 ways:()=>wrap(`<path d="M20 160Q180 20 340 160" ${ov}/>${world(180,214,42)}${arrow(180,90,52,0)}${arrow(180,90,-52,0,'#ffd93d')}${arrow(180,90,0,-40,'#7dffb0')}${arrow(180,90,0,40,'#e08bff')}<rect x="170" y="80" width="20" height="20" rx="4" fill="#E63946" stroke="${K}" stroke-width="3"/>${pin(262,90,'A')}${pin(98,90,'B')}${pin(180,24,'C')}${pin(216,132,'D')}${arrow(296,96,20,15,'#6fe3ff')}`,'A ship moving to the right along its orbit. A points ahead, B points behind, C points away from Earth, D points at Earth.'),
 tilt:()=>wrap(`${world(180,100,52)}<ellipse cx="180" cy="100" rx="52" ry="11" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5"/><g transform="rotate(-38 180 100)"><path d="M60 100A120 26 0 0 1 300 100" ${ov} opacity=".45"/><path d="M60 100A120 26 0 0 0 300 100" ${ov}/></g><path d="M180 100H344" stroke="#fff" stroke-width="2" stroke-dasharray="4 5"/><path d="M294 100A114 114 0 0 0 270 30" fill="none" stroke="#FFD93D" stroke-width="5"/>${txt(312,62,'?',26,'#FFD93D')}`,'An orbit that leans away from the Equator, with the angle between them marked'),
 nodes:()=>wrap(`${world(180,100,34)}<path d="M20 100H340" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6"/>${txt(48,116,'Equator',13)}<path d="M36 100C70 10 140 10 180 100S290 190 324 100" ${ov} opacity="0"/><g transform="rotate(-24 180 100)"><ellipse cx="180" cy="100" rx="128" ry="50" ${ov}/></g>${pin(262,100,'A')}${pin(98,100,'B')}${arrow(270,78,12,-30)}${arrow(90,122,-12,30)}${txt(306,34,'north',14)}${txt(58,180,'south',14)}`,'A tilted orbit crossing the dashed Equator line twice. At A the ship is going north. At B it is going south.'),
 transfer:()=>wrap(`<circle cx="180" cy="100" r="42" ${ov}/><circle cx="180" cy="100" r="88" ${ov}/><path d="M222 100A65 60.8 0 0 0 92 100" fill="none" stroke="#FFD93D" stroke-width="4" stroke-dasharray="8 6"/>${world(180,100,17)}${pin(222,100,'A')}${pin(92,100,'B')}`,'A small round orbit and a big round orbit, joined by a dashed half oval from A to B'),
 shapes:()=>wrap(`<circle cx="66" cy="86" r="36" ${ov}/>${world(66,86,10)}<ellipse cx="180" cy="86" rx="56" ry="20" ${ov}/>${world(228,86,8)}<path d="M340 30Q256 86 340 142" ${ov}/>${world(312,86,9)}${pin(66,164,'A')}${pin(180,164,'B')}${pin(304,164,'C')}`,'Three paths. A is a circle, B is a long oval, C is an open curve.'),
 axis:()=>wrap(`${oval([])}<path d="M180 100H40" stroke="#FFD93D" stroke-width="5"/><circle cx="180" cy="100" r="5" fill="#FFD93D"/>${txt(110,82,'?',24,'#FFD93D')}`,'An oval orbit with a yellow line from its middle to the far end'),
 angle:()=>wrap(`${oval([])}<path d="M296 100H320" stroke="#fff" stroke-width="3"/><path d="M296 100L222 25" stroke="#fff" stroke-width="3"/><path d="M314 100A18 18 0 0 0 283 87" fill="none" stroke="#FFD93D" stroke-width="5"/><rect x="212" y="15" width="19" height="19" rx="4" fill="#E63946" stroke="${K}" stroke-width="3"/>${txt(322,70,'?',24,'#FFD93D')}`,'An oval orbit. An angle is marked from the low point to the ship, measured at Earth.'),
 zones:()=>wrap(`${world(70,100,34)}<circle cx="266" cy="100" r="64" fill="#c9a6ff33" stroke="#c9a6ff" stroke-width="3" stroke-dasharray="8 6"/>${world(266,100,14,'#c9c4dc','')}<path d="M96 70Q160 20 222 54" ${ov}/>`,'Earth, and the Moon with a dashed circle around it. A ship’s path enters the circle.'),
 chase:()=>wrap(`<circle cx="160" cy="100" r="84" ${ov} opacity=".5"/>${world(160,100,20)}<path d="M160 100H190" stroke="#fff" stroke-width="3"/><path d="M160 100L104 38" stroke="#fff" stroke-width="3"/><circle cx="160" cy="100" r="44" ${ov}/><rect x="195" y="90" width="19" height="19" rx="4" fill="#E63946" stroke="${K}" stroke-width="3"/>${world(101,40,13,'#c9c4dc','')}<path d="M182 100A24 24 0 0 0 143 82" fill="none" stroke="#FFD93D" stroke-width="5"/>${txt(172,60,'?',24,'#FFD93D')}`,'A ship close to Earth and the Moon farther out, with the angle between them marked at Earth'),
 family:()=>family(),...Object.fromEntries(NINE.map((p,i)=>['hide_'+p,()=>family(i)])),...Object.fromEntries(NINE.map(p=>['see_'+p,()=>wrap(planet(p,180,80,p==='saturn'?42:p==='uranus'?44:56),'A drawing of a planet',160)]))
};
const CARD={apoapsis:'points',periapsis:'points',apogee:'points',perigee:'points',apolune:'moonpoints',perilune:'moonpoints',aphelion:'sunpoints',perihelion:'sunpoints',prograde:'ways',retrograde:'ways',radial:'ways',inclination:'tilt',ascnode:'nodes',hohmann:'transfer',eccentricity:'shapes',hyperbola:'shapes',semimajor:'axis',trueanomaly:'angle',soi:'zones',phaseangle:'chase',...Object.fromEntries(NINE.map(p=>[p,'see_'+p]))};
const CAP={apoapsis:'C is the high point.',periapsis:'A is the low point.',apogee:'C is the apogee.',perigee:'A is the perigee.',apolune:'C is the apolune.',perilune:'A is the perilune.',aphelion:'C is the aphelion. Real planet orbits are much rounder.',perihelion:'A is the perihelion. Real planet orbits are much rounder.',prograde:'A is prograde.',retrograde:'B is retrograde.',radial:'C is radial out. D is radial in.',inclination:'The marked angle is the inclination.',ascnode:'A is the ascending node. B is the descending node.',hohmann:'Burn at A, coast along the dashes, then burn again at B.',eccentricity:'A is 0. B is close to 1. C is more than 1.',hyperbola:'C is hyperbolic.',semimajor:'The yellow line is the semi-major axis.',trueanomaly:'The marked angle is the true anomaly.',soi:'The dashed circle is the Moon’s sphere of influence.',phaseangle:'The marked angle is the phase angle.'};

// ---------- Milestones ----------
// ask: [question, answers (right one first), why, picture, word it tests]
const D=['A','B','C','D'],pick=(r,...o)=>[r,...o];
const LEVELS=[
 {id:'rocket',icon:'🚀',name:'Rocket Rookie',about:'Rocket parts and pushes',fly:['hop'],words:['gravity','thrust','throttle','fuel','stage','booster','payload','atmosphere','drag','twr'],ask:[
  ['A rocket’s thrust-to-weight ratio is 0.8. What happens when you press LAUNCH?',['It stays on the pad','It lifts off slowly','It zooms into orbit'],'It must be more than 1 to lift off. At 0.8, the weight wins.',0,'twr'],
  ['Why do rockets drop empty stages?',['A lighter rocket speeds up more easily','To make room for people','To make the rocket look smaller'],'Empty tanks are just extra weight.',0,'stage'],
  ['Where is drag the strongest?',['Low down, where the air is thick','High up, where the air is thin','In space'],'More air means more push back on the rocket.',0,'drag'],
  ['The engine is at 50%. Which control do you use to get full power?',['Throttle','Payload','Atmosphere'],'The throttle sets engine power.',0,'throttle'],
  ['A rocket is carrying a weather satellite. The satellite is the…',['payload','booster','propellant'],'The payload is the thing you want to deliver.',0,'payload']]},
 {id:'orbit',icon:'🌍',name:'Orbit Flyer',about:'Apogee, perigee and which way is which',fly:['orbit','mapper'],words:['orbit','apoapsis','periapsis','apogee','perigee','prograde','retrograde','inclination','gravityturn'],ask:[
  ['This orbit goes around Earth. Which letter is the apogee?',pick('C','A','B','D'),'The apogee is the spot farthest from Earth.','points','apogee',1],
  ['This orbit goes around Earth. Which letter is the perigee?',pick('A','B','C','D'),'The perigee is the spot closest to Earth.','points','perigee',1],
  ['The ship is moving to the right. Which arrow is prograde?',pick('A','B','C','D'),'Prograde is the way you are already moving.','ways','prograde',1],
  ['The ship is moving to the right. Which arrow is retrograde?',pick('B','A','C','D'),'Retrograde points back the way you came.','ways','retrograde',1],
  ['What is the marked angle called?',['Inclination','Apogee','Prograde'],'Inclination is how much an orbit leans.','tilt','inclination'],
  ['You burn prograde at the perigee. What happens?',['The apogee gets higher','The perigee gets lower','The orbit tilts'],'A burn changes the opposite side the most.','points','apogee'],
  ['Where in the orbit does a ship move fastest?',['Perigee','Apogee','The same everywhere'],'Low means fast. High means slow.','points','perigee']]},
 {id:'planets',icon:'🪐',name:'Planet Spotter',about:'The eight planets, in order',fly:[],words:NINE,ask:[
  ...NINE.map((p,i)=>[`Which planet is number ${i+1} from the Sun?`,[p,...[1,-1,2,-2,3].map(k=>NINE[i+k]).filter(Boolean).slice(0,3)].map(x=>Q[x].n),`The order is Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.`,'hide_'+p,p]),
  ...['mars','jupiter','saturn','uranus'].map(p=>['Which planet is this?',[p,...NINE.filter(x=>x!==p&&x!=='earth').slice(p==='jupiter'?1:3,p==='jupiter'?4:6)].map(x=>Q[x].n),L.WORDS[p][1],'see_'+p,p]),
  ['Which list is in the right order, starting at the Sun?',['Mercury, Venus, Earth, Mars','Venus, Mercury, Mars, Earth','Earth, Mars, Venus, Mercury'],'These four are the small, rocky planets.',0,'mercury'],
  ['Which of these is a dwarf planet, not one of the eight planets?',['Pluto','Mars','Mercury'],'Pluto has been called a dwarf planet since 2006.',0,'neptune'],
  ['Which planets are the giants?',['Jupiter, Saturn, Uranus and Neptune','Mercury, Venus, Earth and Mars','Mars, Earth, Venus and Jupiter'],'The four outer planets are giants. You can’t stand on them, because they have no solid ground.','family','jupiter']]},
 {id:'burns',icon:'🔥',name:'Burn Planner',about:'Changing your orbit on purpose',fly:['weather','relay'],words:['burn','node','deltav','normal','radial','circularize','hohmann','period','eccentricity','thrifty'],ask:[
  ['This two-burn move from A to B is called a…',['Hohmann transfer','gravity turn','polar orbit'],'Burn at A to stretch the orbit, then at B to make it round.','transfer','hohmann'],
  ['Which path has an eccentricity of 0?',pick('A','B','C'),'A perfect circle has an eccentricity of 0.','shapes','eccentricity',1],
  ['You are at the apogee and want a round orbit. Which way do you burn?',['Prograde','Retrograde','Radial in'],'Speeding up at the high point lifts the low point.','points','circularize'],
  ['Which burn tips your orbit?',['Normal','Prograde','Retrograde'],'Normal points out of the side of your orbit.',0,'normal'],
  ['Which arrow is radial out?',pick('C','A','B','D'),'Radial out points away from Earth.','ways','radial',1],
  ['A trip costs 1,000 m/s and your rocket has 800 m/s left. What are you short of?',['Delta-v','Eccentricity','Orbital period'],'Delta-v is your speed budget.',0,'deltav']]},
 {id:'moon',icon:'🌙',name:'Moon Navigator',about:'Leaving Earth and getting caught',fly:['probe','orbiter','lander'],words:['escape','soi','tli','encounter','trim','capture','apolune','perilune','geo','polar'],ask:[
  ['What is the dashed circle around the Moon?',['Its sphere of influence','Its atmosphere','Its perilune'],'Inside it, the Moon’s pull matters most.','zones','soi'],
  ['This orbit goes around the Moon. Which letter is the perilune?',pick('A','B','C','D'),'The perilune is the spot closest to the Moon.','moonpoints','perilune',1],
  ['This orbit goes around the Moon. Which letter is the apolune?',pick('C','A','B','D'),'The apolune is the spot farthest from the Moon.','moonpoints','apolune',1],
  ['You reach the Moon but never slow down. What happens?',['You fly right past','You land softly','You start to orbit'],'You need an orbit insertion burn to be caught.',0,'capture'],
  ['Which orbit is best for a satellite that must see the whole Earth?',['Polar orbit','Geostationary orbit','An orbit around the Equator'],'Earth turns underneath a polar orbit, so the satellite sees everything.',0,'polar'],
  ['Why does a geostationary satellite seem to stand still?',['Its lap takes as long as Earth’s spin','Its engine holds it there','There is no gravity up there'],'It turns with the ground below it.',0,'geo']]},
 {id:'science',icon:'🔭',name:'Orbit Scientist',about:'Advanced: the laws and math of orbits',adv:1,fly:['jupiter','relay','mapper'],words:['kepler1','kepler','kepler3','semimajor','trueanomaly','ascnode','planechange','oberth','rocketeq','visviva'],ask:[
  ['Which letter is the ascending node?',pick('A','B'),'At the ascending node the ship crosses the Equator going north.','nodes','ascnode',1],
  ['What is the yellow line called?',['Semi-major axis','True anomaly','Ascending node'],'It is half of the longest line across the orbit.','axis','semimajor'],
  ['What is the marked angle called?',['True anomaly','Inclination','Semi-major axis'],'It goes from the low point to the ship.','angle','trueanomaly'],
  ['What is the true anomaly at the high point?',['180°','0°','90°'],'It starts at 0° at the low point. Halfway around is 180°.','angle','trueanomaly'],
  ['You want the most energy from one big burn. Where do you do it?',['At the low point','At the high point','It doesn’t matter'],'That is the Oberth effect: burn where you move fastest.','points','oberth'],
  ['Where is a plane change cheapest?',['Where you move slowly','Where you move fast','On the launch pad'],'Turning a slow ship takes less delta-v than turning a fast one.',0,'planechange'],
  ['You double your fuel. Does your delta-v double?',['No, it goes up by less than that','Yes, exactly double','No, it goes down'],'Some of the new fuel is used up just pushing the rest of the fuel.',0,'rocketeq'],
  ['Neptune’s path is much bigger than Earth’s. What does Kepler’s third law tell you?',['Neptune’s year is much longer','Neptune’s year is shorter','Their years are the same'],'One Neptune year is about 165 Earth years!',0,'kepler3']]},
 {id:'deep',icon:'🌌',name:'Deep Space Captain',about:'Advanced: how to reach other planets',adv:1,fly:['mars','venus','mercury','saturn'],words:['phaseangle','window','assist','aerobraking','rendezvous','hyperbola','lagrange','aphelion','perihelion','maxq'],ask:[
  ['What is the marked angle called?',['Phase angle','Inclination','True anomaly'],'It tells you when to start chasing.','chase','phaseangle'],
  ['Which path is hyperbolic?',pick('C','A','B'),'It is open and never closes into a loop. Its eccentricity is more than 1.','shapes','hyperbola',1],
  ['This planet goes around the Sun. Which letter is the aphelion?',pick('C','A','B','D'),'The aphelion is the spot farthest from the Sun.','sunpoints','aphelion',1],
  ['This planet goes around the Sun. Which letter is the perihelion?',pick('A','B','C','D'),'The perihelion is the spot closest to the Sun.','sunpoints','perihelion',1],
  ['Why can’t we leave for Mars on any day we like?',['Earth and Mars have to line up first','Mars is only there in summer','Rockets only work in spring'],'The launch window to Mars opens about every 26 months.',0,'window'],
  ['How did Voyager 2 get enough speed to reach Neptune?',['Gravity assists from planets','A giant fuel tank','Aerobraking'],'It swung past Jupiter, Saturn and Uranus on the way.',0,'assist'],
  ['Could you use aerobraking at our Moon?',['No, it has no air to slow you down','Yes, it works anywhere','Only on the dark side'],'Aerobraking needs an atmosphere.',0,'aerobraking'],
  ['Two ships are at the same place but one is much faster. Is that a rendezvous?',['No, their speeds must match too','Yes, place is all that matters','Yes, if they wave'],'You need the same place, the same time and the same speed.',0,'rendezvous']]}
];
const COUNT=10,PASS=8;
const cap=t=>t[0].toUpperCase()+t.slice(1);
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length;i-->1;){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const far=(w,id)=>!(Q[w].x||[]).includes(id)&&!(Q[id].x||[]).includes(w);
// one test: ten questions, up to five of them situations or pictures. Words missed before come first.
function makeTest(l,missed=[],r=Math.random){
 const isM=w=>missed.includes(w)?0:1,out=[],used={};
 const asks=shuffle(l.ask,r).sort((a,b)=>isM(a[4])-isM(b[4]));
 for(const a of asks){if(out.length>=5)break;if(used[a[4]])continue;used[a[4]]=1;out.push({q:a[0],opts:a[5]?a[1].slice().sort():shuffle(a[1],r),a:a[1][0],why:a[2],pic:a[3]||'',w:a[4],letters:!!a[5]})}
 const ws=shuffle(l.words,r).sort((a,b)=>(used[a]?1:0)-(used[b]?1:0)||isM(a)-isM(b));let flip=r()<.5;
 for(const w of ws){if(out.length>=COUNT)break;const o=shuffle(l.words.filter(x=>x!==w&&far(w,x)),r).slice(0,3);
  if(flip)out.push({q:`Which word fits? “${Q[w].c}.”`,opts:shuffle([w,...o],r).map(x=>cap(Q[x].n)),a:cap(Q[w].n),why:L.WORDS[w][1],pic:'',w});
  else out.push({q:l.id==='planets'?`What is ${Q[w].n} known for?`:`What does “${Q[w].n}” mean?`,opts:shuffle([w,...o],r).map(x=>Q[x].c),a:Q[w].c,why:L.WORDS[w][1],pic:'',w});flip=!flip}
 return shuffle(out,r);
}
// facts for the planet tour. Sizes and gravity are from NASA's planetary fact sheet, rounded.
// w: how much 50 pounds on Earth would weigh there. trip: the thriftiest one-way trip from Earth (a Hohmann transfer).
const TOUR=[
 {id:'sun',n:'The Sun',tag:'A star, not a planet',size:'109 Earths wide',day:'About 25 days at its middle',year:'',w:1354,kind:'Star',fact:'The Sun holds more than 99% of everything in the solar system. All eight planets go around it.'},
 {id:'mercury',n:'Mercury',tag:'Planet 1',size:'About a third as wide as Earth',day:'176 Earth days, noon to noon',year:'88 Earth days',trip:'3½ months',w:19,kind:'Rocky',fact:'One day here is longer than one year! The big tan circle is Caloris Basin, a giant crater.'},
 {id:'venus',n:'Venus',tag:'Planet 2',size:'Almost as wide as Earth',day:'117 Earth days, noon to noon',year:'225 Earth days',trip:'5 months',w:45,kind:'Rocky',fact:'It’s hot enough to melt lead, and it spins backward. Thick clouds hide the ground.'},
 {id:'earth',n:'Earth',tag:'Planet 3',size:'12,756 km wide',day:'24 hours',year:'365 days',w:50,kind:'Rocky',fact:'Home! It is the only place we know of with oceans on top and living things.'},
 {id:'mars',n:'Mars',tag:'Planet 4',size:'About half as wide as Earth',day:'24 hours 40 minutes',year:'687 Earth days',trip:'8½ months',w:19,kind:'Rocky',fact:'The long dark crack is Valles Marineris, a canyon as long as the United States is wide. Look for the rovers!'},
 {id:'jupiter',n:'Jupiter',tag:'Planet 5',size:'11 Earths wide',day:'About 10 hours',year:'12 Earth years',trip:'2¾ years',w:118,kind:'Gas giant',fact:'The Great Red Spot is a storm wider than Earth. The four big moons were first seen by Galileo in 1610.'},
 {id:'saturn',n:'Saturn',tag:'Planet 6',size:'9 Earths wide, without the rings',day:'About 11 hours',year:'29 Earth years',trip:'6 years',w:46,kind:'Gas giant',fact:'The rings are countless chunks of ice and rock, and very thin. There is a six-sided storm at the north pole!'},
 {id:'uranus',n:'Uranus',tag:'Planet 7',size:'4 Earths wide',day:'About 17 hours',year:'84 Earth years',trip:'16 years',w:44,kind:'Ice giant',fact:'It’s tipped on its side, so its thin rings go up and over. Only Voyager 2 has ever visited.'},
 {id:'neptune',n:'Neptune',tag:'Planet 8',size:'Almost 4 Earths wide',day:'About 16 hours',year:'165 Earth years',trip:'31 years',w:56,kind:'Ice giant',fact:'It has the fastest winds in the solar system. People worked out where it was with math before they saw it!'}];
const api={LEVELS,TOUR,Q,pics,CARD,CAP,makeTest,COUNT,PASS,cap,pic:k=>pics[k]?pics[k]():''};
if(typeof module!=='undefined')module.exports=api;else root.ACADEMY=api;
})(typeof window!=='undefined'?window:globalThis);
