// The Real Cockpit: the panel of a Cessna 172S Skyhawk with round dials, drawn part by part, and what every part does.
// Where each part sits comes from the airplane's own handbook (Pilot's Operating Handbook, Model 172S, Figure 7-2, Instrument Panel), and so do the names and jobs.
// The drawing is ours. All places are in the handbook drawing's own units, four to one: x 0 to 1784 from the left edge of the panel to the right, y down.
// skyhawk.js runs the page. To add a part: draw it in art(), then list it in PARTS with a c (circle: x, y, r) or a b (box: x, y, w, h).
(()=>{
'use strict';
const INK='#130d2b',D=Math.PI/180,X=px=>(px-252)*4,Y=px=>(px-270)*4;
const DIAL={asi:[332.5,308],ai:[371.8,308],alt:[411,308],tc:[332.5,349.5],dg:[371.8,349.5],vsi:[411,349.5],tach:[411,392.8],nav1:[451,308],nav2:[451,349.5],adfind:[451,392.8]},SMALL={fuelq:[270,344.5],egt:[298,344.5],oil:[270,376.5],vac:[298,376.5]};
for(const o of[DIAL,SMALL])for(const k in o)o[k]=[X(o[k][0]),Y(o[k][1])];
const R=66,r=48;

// ---------- The areas of the cockpit ----------
const ZONES=[
 {id:'flight',name:'Flight dials',sub:'What the plane is doing',b:[X(312),Y(277),X(433)-X(312),Y(412)-Y(277)],c:'#2F80ED'},
 {id:'engine',name:'Engine dials',sub:'Is the engine happy?',b:[X(252),Y(293),X(315)-X(252),Y(414)-Y(293)],c:'#e8710a'},
 {id:'switches',name:'Switches',sub:'Power and lights',b:[X(252),Y(418),X(417)-X(252),Y(478)-Y(418)],c:'#b0252f'},
 {id:'knobs',name:'Knobs',sub:'Power, flaps and air',b:[X(436),Y(419),X(606)-X(436),Y(463)-Y(419)],c:'#1f8a53'},
 {id:'way',name:'Finding the way',sub:'Radios and maps',b:[X(431),Y(238),X(549)-X(431),Y(412)-Y(238)],c:'#6a3fb5'},
 {id:'right',name:'Right side',sub:'In front of the co-pilot',b:[X(552),Y(292),X(700)-X(552),Y(464)-Y(292)],c:'#0f7f8c'},
 {id:'seats',name:'Between the seats',sub:'Gas and trim',b:[X(414),Y(464),X(529)-X(414),Y(705)-Y(464)],c:'#8a5a34'},
 {id:'steer',name:'Steering',sub:'Hands and feet',b:[X(292),Y(352),X(452)-X(292),Y(614)-Y(352)],c:'#c2185b'}];
// the outline of each area on the whole cockpit, so they don't overlap. In the handbook's own units
const EDGES={flight:[[317,278],[432.5,278],[432.5,412],[361,412],[361,389],[317,389]],engine:[[255,296],[314,296],[314,391.5],[358.500,391.5],[358.5,413],[255,413]],switches:[[255,421.5],[415,421.5],[415,477],[255,477]],knobs:[[437,421.5],[602,421.5],[602,461],[437,461]],way:[[435.5,239],[549,239],[549,413],[435.5,413]],right:[[554,294],[695,294],[695,461],[604.5,461],[604.5,417],[554,417]],seats:[[415,465],[528,465],[528,760],[415,760]]};
for(const z of ZONES)if(EDGES[z.id])z.e=EDGES[z.id].map(p=>[X(p[0]),Y(p[1])]);

// ---------- Every part ----------
// n: the real name. a: what to call it in “Point to the…”. say: how to say it. t: what it does. q: a question that means this part. was: its name in Captain Waffle's plane
const SW=(px,o)=>({z:'switches',b:[X(px)-17,Y(442),34,58],...o}),dial=(z,k,o)=>({z,c:[...(DIAL[k]||SMALL[k]),DIAL[k]?R+4:r+4],...o});
const PARTS={
asi:dial('flight','asi',{n:'Airspeed indicator',was:'SPEED',t:'How fast we fly through the air, in knots. Green is normal. Never go past the red line!',q:'Which dial shows how fast we fly?'}),
ai:dial('flight','ai',{n:'Attitude indicator',was:'HORIZON',t:'Blue is sky and brown is ground. It shows if our wings tip, or if the nose points up or down.',q:'Which dial shows the sky and the ground?'}),
alt:dial('flight','alt',{n:'Altimeter',say:'al-TIM-uh-ter',was:'HEIGHT',t:'How high we are above the sea. It works like a clock. The long hand counts hundreds of feet, and the short hand counts thousands.',q:'Which dial shows how high we are?'}),
tc:dial('flight','tc',{n:'Turn coordinator',say:'koh-OR-din-ay-ter',t:'The little plane tips when we turn. The ball shows if the turn is smooth. Keep the ball in the middle!',q:'Which dial has a ball that should stay in the middle?'}),
dg:dial('flight','dg',{n:'Heading indicator',was:'COMPASS',t:'Which way the nose points. Pilots set it to match the magnetic compass. Its other name is directional gyro.',q:'Which dial shows which way the nose points?'}),
vsi:dial('flight','vsi',{n:'Vertical speed indicator',t:'How fast we go up or down. Needle above zero? We’re climbing! Below zero? We’re coming down.',q:'Which dial shows how fast we climb?'}),
tach:dial('flight','tach',{n:'Tachometer',say:'ta-KOM-uh-ter',was:'ENGINE',t:'How fast the engine spins the propeller. It counts turns each minute.',q:'Which dial shows how fast the propeller spins?'}),
ann:{z:'flight',b:[X(383),Y(279.5),X(417)-X(383),Y(289.5)-Y(279.5)],n:'Warning lights',say:'Pilots say “annunciator panel”: uh-NUN-see-ay-ter',t:'Red and amber words light up when something needs help, like low fuel or low oil.',q:'Where do warnings light up?'},
clock:{z:'engine',b:[X(286),Y(300.5),X(310)-X(286),Y(324.5)-Y(300.5)],n:'Clock and outside temperature',t:'The time, and how cold the air is outside. Very cold, wet clouds can put ice on a plane.',q:'What shows the time?'},
fuelq:dial('engine','fuelq',{n:'Fuel gauges',was:'FUEL',t:'Two needles, one for each wing. That’s where the gas tanks are! Pilots also look inside the tanks before they fly.',q:'Which dial shows how much gas is left?'}),
egt:dial('engine','egt',{n:'Exhaust heat and fuel flow',say:'EGT means exhaust gas temperature',t:'One needle shows how hot the engine’s exhaust is. The other shows how fast the engine drinks gas.',q:'Which dial shows how fast the engine drinks gas?'}),
oil:dial('engine','oil',{n:'Oil temperature and pressure',t:'Oil keeps the engine slippery and cool. This shows if the oil is too hot, or not pushing hard enough.',q:'Which dial checks the engine’s oil?'}),
vac:dial('engine','vac',{n:'Vacuum gauge and ammeter',say:'AM-ee-ter',t:'Vacuum pumps spin the gyros inside some dials. The ammeter shows if the battery is charging.',q:'Which dial shows if the battery is charging?'}),
avcb:{z:'engine',b:[X(261),Y(394.5),X(357)-X(261),Y(411)-Y(394.5)],n:'Radio circuit breakers',t:'These buttons guard the radios. If too much electricity flows, a button pops out and shuts it off.',q:'Which buttons guard the radios?'},
ign:{z:'switches',c:[X(276),Y(439),50],n:'Ignition switch',was:'START',t:'The key goes here! It clicks to OFF, R, L, BOTH and START. Pilots fly with it on BOTH.',q:'Where does the key go?'},
master:{z:'switches',b:[X(293.5),Y(429),X(304.5)-X(293.5),Y(451)-Y(429)],n:'Master switch',t:'Turns on the electricity. One half is the battery. The other half is the alternator, which keeps the battery full.',q:'Which switch turns on the electricity?'},
cbs:{z:'switches',b:[X(304.8),Y(424.5),X(394)-X(304.8),Y(435.5)-Y(424.5)],n:'Circuit breakers',t:'Each button guards one thing, like the flaps. If too much electricity flows, the button pops out and shuts it off.',q:'Which buttons pop out if too much electricity flows?'},
pump:SW(309,{n:'Fuel pump switch',t:'An extra electric pump that pushes gas to the engine. It helps when the engine is starting.',q:'Which switch pushes gas to the engine?'}),
bcn:SW(318,{n:'Beacon switch',say:'BEE-kun',t:'A flashing red light on the tail. It tells everyone to stay back, because the engine is on or about to start!',q:'Which switch flashes a red light on the tail?'}),
land:SW(327,{n:'Landing light switch',t:'A bright light, like a car’s headlight. It shows the runway when we land.',q:'Which light helps us see the runway?'}),
taxi:SW(336,{n:'Taxi light switch',t:'Lights up the ground when we drive around the airport. Pilots call that taxiing.',q:'Which light do we use to drive around the airport?'}),
navl:SW(344.7,{n:'Navigation lights switch',t:'Red on the left wing, green on the right wing, and white on the tail. They show others which way we’re going.',q:'Which switch lights the red and green wing tips?'}),
strobe:SW(353.4,{n:'Strobe lights switch',say:'strohb',t:'Super bright flashes on the wing tips, so other planes can see us.',q:'Which switch makes super bright flashes?'}),
pitot:SW(362.3,{n:'Pitot heat switch',say:'PEE-toe',t:'The airspeed dial needs a little tube under the wing that feels the wind. This warms the tube so ice can’t block it.',q:'Which switch keeps ice out of the little wind tube?'}),
avm:{z:'switches',b:[X(366),Y(429),X(376.5)-X(366),Y(449)-Y(429)],n:'Avionics master switch',say:'ay-vee-ON-iks',t:'Turns on all the radios at once. It stays off while the engine starts.',q:'Which switch turns on all the radios?'},
brake:{z:'switches',b:[X(302),Y(463.5),X(369)-X(302),Y(474.5)-Y(463.5)],n:'Parking brake',t:'A handle under the panel. Pull it and turn it, and the wheels can’t roll while we’re parked.',q:'What keeps the wheels from rolling when we park?'},
dim1:{z:'knobs',c:[X(449),Y(436),28],n:'Radio and panel light dimmer',t:'At night, turn this to make the radios and the panel brighter or dimmer.',q:'Which knob dims the radio lights?'},
dim2:{z:'knobs',c:[X(449),Y(456),28],n:'Glareshield light dimmer',say:'The glareshield is the hood over the dials',t:'At night, this lights the panel from above, and the part between the seats.',q:'Which knob lights the panel from above?'},
throttle:{z:'knobs',c:[X(474),Y(436),36],n:'Throttle',was:'THROTTLE',t:'The big black knob. Push it in for more power. Pull it out for less.',q:'Which knob gives the engine more power?'},
alts:{z:'knobs',c:[X(486.5),Y(456),24],n:'Alternate static air',say:'STAT-ik',t:'Some dials feel the outside air through a tiny hole. If ice blocks the hole, pull this to use inside air.',q:'What do we pull if ice blocks the tiny air hole?'},
mix:{z:'knobs',c:[X(499),Y(436),36],n:'Mixture',a:'mixture knob',t:'The red knob with bumps. It sets how much gas mixes with air. Pull it all the way out to stop the engine.',q:'Which red knob has bumps?'},
flaps:{z:'knobs',b:[X(540.5),Y(428),X(561)-X(540.5),Y(455)-Y(428)],n:'Flap switch',t:'Lowers the flaps on the back of the wings, so we can fly slowly and land. It stops at 10, 20 and 30 degrees.',q:'What lowers the flaps so we can land slowly?'},
heat:{z:'knobs',c:[X(594),Y(429),28],n:'Cabin heat',a:'cabin heat knob',t:'Pull it out for warm air, like the heater in a car.',q:'Brrr! What do we pull for warm air?'},
air:{z:'knobs',c:[X(594),Y(446.5),28],n:'Cabin air',a:'cabin air knob',t:'Pull it out for fresh air from outside.',q:'What do we pull for fresh air?'},
comp:{z:'way',b:[X(476),Y(243),X(504)-X(476),Y(262)-Y(243)],n:'Magnetic compass',t:'A magnet floats inside and always points north. It needs no electricity at all!',q:'What shows north with no electricity?'},
nav1:dial('way','nav1',{n:'Navigation indicator 1',t:'Two needles show our path through the sky. If they make a plus sign, we’re right on it! It can guide us down to a runway.',q:'Which dial has two needles that make a plus sign?'}),
nav2:dial('way','nav2',{n:'Navigation indicator 2',t:'A second path finder. Needle in the middle? We’re on the path. Needle to the left? The path is to our left.',q:'Which dial has just one path needle?'}),
adfind:dial('way','adfind',{n:'ADF bearing indicator',say:'ADF means automatic direction finder',t:'Its arrow points right at a radio station on the ground, like a finger showing the way.',q:'Which arrow points at a radio station?'}),
audio:{z:'way',b:[X(478),Y(284),X(546)-X(478),Y(298)-Y(284)],n:'Audio panel',t:'Picks which radio the pilot hears, and which one the pilot talks on.',q:'What picks which radio we hear?'},
gps:{z:'way',b:[X(478),Y(299),X(546)-X(478),Y(321)-Y(299)],n:'GPS',say:'global positioning system',t:'Listens to satellites in space to find out where we are, like the map on a phone.',q:'What listens to satellites in space?'},
com1:{z:'way',b:[X(478),Y(322.5),X(546)-X(478),Y(344)-Y(322.5)],n:'Nav/Com radio 1',t:'“Com” is for talking to the people in the control tower. “Nav” hears signals that show the way.',q:'Which radio do we use first to talk to the tower?'},
com2:{z:'way',b:[X(478),Y(345.5),X(546)-X(478),Y(367.5)-Y(345.5)],n:'Nav/Com radio 2',t:'A second radio, just like the one above it. It’s a spare, and it can listen to another station.',q:'Which one is the spare talking radio?'},
adf:{z:'way',b:[X(478),Y(369),X(546)-X(478),Y(382)-Y(369)],n:'ADF receiver',t:'Tunes in the station that the ADF arrow points to.',q:'What tunes in the station for the ADF arrow?'},
xpdr:{z:'way',b:[X(478),Y(383.5),X(546)-X(478),Y(402)-Y(383.5)],n:'Transponder',say:'tran-SPON-der',t:'Sends a four-number code to radar, so people on the ground know which dot is us.',q:'What sends our four-number code to radar?'},
elt:{z:'right',b:[X(647),Y(298),X(665)-X(647),Y(318)-Y(298)],n:'ELT switch',say:'emergency locator transmitter',t:'If a plane has an emergency, the ELT sends out a radio call so helpers can find it.',q:'What helps rescuers find the plane?'},
hobbs:{z:'right',b:[X(646),Y(321),X(666)-X(646),Y(332.5)-Y(321)],n:'Hour meter',t:'Counts how many hours the engine has run, so mechanics know when to check it.',q:'What counts the engine’s hours?'},
glove:{z:'right',b:[X(605),Y(421),X(677.5)-X(605),Y(455.5)-Y(421)],n:'Glove box',t:'A place for papers, sunglasses and snacks. Just like in a car!',q:'Where can we keep our snacks?'},
hub2:{z:'right',c:[X(576.8),Y(385.5),44],n:'Co-pilot’s yoke spot',t:'A second yoke goes here. Both yokes move together, so a teacher can help a new pilot.',q:'Where does the teacher’s yoke go?'},
trim:{z:'seats',b:[X(420),Y(465),X(445)-X(420),Y(577)-Y(465)],n:'Trim wheel',t:'Roll it to help hold the nose up or down, so the pilot’s arms don’t get tired. Roll forward for nose down.',q:'What helps so our arms don’t get tired?'},
mic:{z:'seats',b:[X(482),Y(479),X(513)-X(482),Y(556)-Y(479)],n:'Hand microphone',t:'An extra microphone for the radio. Most pilots talk with a headset, but this one is here just in case.',q:'What do we talk into if our headset breaks?'},
port:{z:'seats',c:[X(507),Y(589),30],n:'Power port',t:'A plug for small things, like a phone charger. It can be in a different spot in some Skyhawks.',q:'Where can we plug in a phone charger?'},
shut:{z:'seats',c:[X(494),Y(641.5),38],n:'Fuel shutoff valve',t:'Pushed in, gas can flow. In an emergency, pull it out to stop all the gas.',q:'What stops all the gas in an emergency?'},
sel:{z:'seats',b:[X(422),Y(675),X(521)-X(422),Y(695)-Y(675)],n:'Fuel selector',t:'Picks which wing tank feeds the engine: LEFT, RIGHT or BOTH. It’s on BOTH for takeoff and landing.',q:'What picks the left tank or the right tank?'},
yoke:{z:'steer',b:[X(371.8)-250,Y(366),500,196],hole:1,n:'Yoke',was:'YOKE',t:'Turn it to tip the wings. Pull it to point the nose up. Push it to point the nose down.',q:'What tips the wings and points the nose?'},
ptt:{z:'steer',c:[X(371.8)-214,Y(364),30],n:'Push-to-talk button',t:'Hold it to talk on the radio. Let go to listen.',q:'What do we press to talk on the radio?'},
ped:{z:'steer',b:[X(309),Y(558),X(405)-X(309),Y(603)-Y(558)],n:'Rudder pedals',was:'PEDALS',t:'Push with your feet to swing the rudder on the tail. On the ground, they steer the front wheel.',q:'What moves the rudder?'},
toe:{z:'steer',b:[X(309),Y(536),X(405)-X(309),Y(557)-Y(536)],n:'Toe brakes',t:'Press the tops of the pedals with your toes to stop the wheels.',q:'What do our toes press to stop?'}
};
for(const k in PARTS)PARTS[k].id=k;

// ---------- Drawing ----------
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;'),f=v=>+v.toFixed(1),pt=(x,y,q,a)=>[f(x+Math.sin(a*D)*q),f(y-Math.cos(a*D)*q)];
const T=(x,y,s,t,o='')=>`<text x="${f(x)}" y="${f(y)}" font-size="${s}" text-anchor="middle" dominant-baseline="central" ${o.includes('fill=')?'':'fill="#f4f5f7"'} ${o}>${esc(t)}</text>`;
const box=(x,y,w,h,q,c,o='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${q}" fill="${c}" ${o}/>`,ring=(x,y,q,c,o='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${q}" fill="${c}" ${o}/>`,line=(a,b,c,w)=>`<path d="M${a}L${b}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const arc=(x,y,q,a,b,c,w)=>`<path d="M${pt(x,y,q,a)}A${q} ${q} 0 ${b-a>180?1:0} 1 ${pt(x,y,q,b)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const EDGE=`stroke="${INK}" stroke-width="4"`,face=(x,y,q=R)=>ring(x,y,q+5,'#3a3d47',EDGE)+ring(x,y,q-3,'#14161c'),W='#f4f5f7';
const tick=(x,y,q,a,l,w=3,c=W)=>line(pt(x,y,q,a),pt(x,y,q-l,a),c,w);
// a needle that can move: id, middle, length, resting angle
const hand=(id,x,y,l,a,o={})=>`<g class="nd" id="nd-${id}" style="transform-origin:${f(x)}px ${f(y)}px;transform:rotate(${a}deg)" data-a="${a}"><path d="M${f(x-(o.w||4))} ${f(y+(o.t??12))}L${f(x-(o.w||4)*.8)} ${f(y-l+10)}L${f(x)} ${f(y-l)}L${f(x+(o.w||4)*.8)} ${f(y-l+10)}L${f(x+(o.w||4))} ${f(y+(o.t??12))}Z" fill="${o.c||W}"/></g>`;
const cap=(x,y,q=7)=>ring(x,y,q,'#2a2d36','stroke="#6b6f7d" stroke-width="2"');
const rose=(x,y,q,s,lab,id,a=0)=>`<g class="nd" ${id?`id="nd-${id}"`:''} style="transform-origin:${f(x)}px ${f(y)}px;transform:rotate(${a}deg)" data-a="${a}">`+Array.from({length:36},(_,i)=>tick(x,y,q,i*10,i%3?6:10,i%3?2:3)).join('')+lab.map((t,i)=>{const b=i*360/lab.length,p=pt(x,y,q-s,b);return`<text x="${p[0]}" y="${p[1]}" font-size="${/[NESW]/.test(t)?17:13}" text-anchor="middle" dominant-baseline="central" fill="#f4f5f7" transform="rotate(${b} ${p[0]} ${p[1]})">${t}</text>`}).join('')+'</g>',NUM=['N','3','6','E','12','15','S','21','24','W','30','33'];
const spd=v=>28+(v-40)*1.86,vs=v=>270+v*8.6,rp=v=>-130+v*7.43; // knots, hundreds of feet a minute, hundreds of turns

function dials(){let s='';let[x,y]=DIAL.asi;s+=face(x,y)+arc(x,y,R-8,spd(48),spd(129),'#2fb463',6)+arc(x,y,R-8,spd(129),spd(163),'#ffd23f',6)+arc(x,y,R-15,spd(40),spd(85),'#ffffff',5)+tick(x,y,R-3,spd(163),16,5,'#ff3b30');for(let v=40;v<=200;v+=10)s+=tick(x,y,R-4,spd(v),v%20?7:11,2);for(let v=40;v<=200;v+=20){const p=pt(x,y,R-29,spd(v));s+=T(p[0],p[1],v>90?12:13,v)}s+=T(x,y-17,8,'AIRSPEED')+T(x,y+20,9,'KNOTS')+hand('asi',x,y,R-14,spd(40)-24)+cap(x,y);
 [x,y]=DIAL.ai;s+=face(x,y)+`<clipPath id="aiC"><circle cx="${f(x)}" cy="${f(y)}" r="${R-13}"/></clipPath>`+ring(x,y,R-5,'#3aa0ee')+`<path d="M${f(x-R+5)} ${f(y)}A${R-5} ${R-5} 0 0 0 ${f(x+R-5)} ${f(y)}Z" fill="#8a5a34"/>`;for(const a of[-60,-30,-20,-10,0,10,20,30,60])s+=tick(x,y,R-4,a,a%30?6:9,3);
 s+=`<g clip-path="url(#aiC)"><g class="nd" id="nd-ai" style="transform-origin:${f(x)}px ${f(y)}px;transform:rotate(0deg)" data-a="0">`+box(x-120,y-120,240,120,0,'#55b4f7')+box(x-120,y,240,120,0,'#9b6a3e')+box(x-120,y-2,240,4,0,W)+[-20,-10,10,20].map(v=>box(x-(v%20?11:19),y-v*1.35-1.5,(v%20?11:19)*2,3,0,W)).join('')+`</g></g><path d="M${f(x-34)} ${f(y)}h20l7 8M${f(x+34)} ${f(y)}h-20l-7 8" stroke="#ff8c1a" stroke-width="6" fill="none"/>`+ring(x,y,4,'#ff8c1a')+`<path d="M${f(x)} ${f(y-R+12)}l-7 13h14z" fill="#ff8c1a"/>`+ring(x,y+R+1,8,'#2a2d36',EDGE);
 [x,y]=DIAL.alt;s+=face(x,y);for(let i=0;i<50;i++)s+=tick(x,y,R-4,i*7.2,i%5?6:11,i%5?2:3);for(let i=0;i<10;i++){const p=pt(x,y,R-24,i*36);s+=T(p[0],p[1],17,i)}s+=T(x,y-19,9,'ALTITUDE')+box(x+17,y-8,27,15,2,'#000','stroke="#888" stroke-width="1.5"')+T(x+31,y,10,'29.9')+hand('alt2',x,y,28,36,{w:7})+hand('alt',x,y,R-13,180,{w:4})+cap(x,y)+ring(x-R+6,y+R-6,9,'#2a2d36',EDGE);
 [x,y]=DIAL.tc;s+=face(x,y)+T(x,y-34,9,'TURN COORDINATOR')+tick(x,y,R-6,90,12,4)+tick(x,y,R-6,270,12,4)+tick(x,y,R-6,110,12,4)+tick(x,y,R-6,250,12,4)+T(x-41,y+28,12,'L')+T(x+41,y+28,12,'R')+`<g class="nd" id="nd-tc" style="transform-origin:${f(x)}px ${f(y)}px;transform:rotate(0deg)" data-a="0"><path d="M${f(x-46)} ${f(y-2)}h40v-9h12v9h40v5h-40a6 6 0 0 1-12 0h-40z" fill="${W}"/></g>`+`<path d="M${f(x-25)} ${f(y+23)}q25 12 50 0v13q-25 12-50 0z" fill="#dfe8c8" stroke="#888" stroke-width="1.5"/>`+line([f(x-8),f(y+27)],[f(x-8),f(y+42)],INK,2)+line([f(x+8),f(y+27)],[f(x+8),f(y+42)],INK,2)+`<g class="nd" id="nd-ball" style="transform:translateX(0px)" data-x="0">${ring(x,y+35,6.5,'#111')}</g>`+T(x,y+50,8,'2 MIN');
 [x,y]=DIAL.dg;s+=face(x,y)+rose(x,y,R-6,20,NUM,'dg',-62)+`<path d="M${f(x)} ${f(y-28)}l5 14 20 12v6l-20-6-2 16 8 6v5l-11-3-11 3v-5l8-6-2-16-20 6v-6l20-12z" fill="#ff8c1a"/>`+`<path d="M${f(x)} ${f(y-R+16)}l-6-13h12z" fill="#ff8c1a"/>`+ring(x-R+6,y+R-6,9,'#2a2d36',EDGE)+ring(x+R-6,y+R-6,9,'#c0392b',EDGE);
 [x,y]=DIAL.vsi;s+=face(x,y);for(let v=-20;v<=20;v++)s+=tick(x,y,R-4,vs(v),v%5?6:11,v%5?2:3);for(const v of[-20,-15,-10,-5,0,5,10,15,20]){const p=pt(x,y,R-24,vs(v));if(Math.abs(v)<20)s+=T(p[0],p[1],13,Math.abs(v))}s+=T(x+22,y,14,'20')+T(x-20,y-13,8,'UP')+T(x-18,y+14,8,'DOWN')+T(x+16,y-16,7,'100 FEET')+T(x+16,y+17,7,'PER MIN')+hand('vsi',x,y,R-14,270)+cap(x,y);
 [x,y]=DIAL.tach;s+=face(x,y)+arc(x,y,R-8,rp(19),rp(27),'#2fb463',6)+tick(x,y,R-3,rp(27),16,5,'#ff3b30');for(let v=0;v<=35;v++)s+=tick(x,y,R-4,rp(v),v%5?6:11,v%5?2:3);for(let v=0;v<=35;v+=5){const p=pt(x,y,R-25,rp(v));s+=T(p[0],p[1],14,v)}s+=T(x,y-16,9,'RPM × 100')+box(x-23,y+20,46,14,2,'#000','stroke="#888" stroke-width="1.5"')+T(x,y+27.500,11,'0 1 7 2')+hand('tach',x,y,R-14,rp(0))+cap(x,y);
 [x,y]=DIAL.nav1;s+=face(x,y)+rose(x,y,R-6,17,NUM)+ring(x,y,34,'#20232c')+[-2,-1,1,2].map(i=>ring(x+i*11,y,2.500,W)+ring(x,y+i*11,2.500,W)).join('')+`<g class="nd" id="nd-nav1" style="transform:translateX(-14px)" data-x="-14">${box(x-2,y-31,4,62,0,'#ffd23f')}</g><g class="nd" id="nd-gs" style="transform:translateY(-9px)" data-y="-9">${box(x-31,y-2,62,4,0,'#ffd23f')}</g>`+ring(x-R+6,y+R-6,9,'#2a2d36',EDGE);
 [x,y]=DIAL.nav2;s+=face(x,y)+rose(x,y,R-6,17,NUM)+ring(x,y,34,'#20232c')+[-2,-1,1,2].map(i=>ring(x+i*11,y,2.500,W)).join('')+`<g class="nd" id="nd-nav2" style="transform:translateX(12px)" data-x="12">${box(x-2,y-31,4,62,0,'#ffd23f')}</g>`+T(x+20,y-14,8,'TO')+ring(x-R+6,y+R-6,9,'#2a2d36',EDGE);
 [x,y]=DIAL.adfind;s+=face(x,y)+rose(x,y,R-6,20,NUM)+`<g class="nd" id="nd-adfind" style="transform-origin:${f(x)}px ${f(y)}px;transform:rotate(58deg)" data-a="58"><path d="M${f(x)} ${f(y-32)}l9 17h-6v46h-6v-46h-6z" fill="#ffd23f"/></g>`+cap(x,y,5)+T(x,y+22,9,'ADF')+ring(x-R+6,y+R-6,9,'#2a2d36',EDGE);
 // the four small dials have two needles each
 const two=(id,a,b,t,lo)=>{const[x,y]=SMALL[id];return face(x,y,r)+arc(x,y,r-9,215,325,W,2)+arc(x,y,r-9,35,145,W,2)+arc(x,y,r-9,lo?238:250,310,'#2fb463',5)+arc(x,y,r-9,50,lo?122:110,'#2fb463',5)+(lo?arc(x,y,r-9,215,226,'#ff3b30',5)+arc(x,y,r-9,134,145,'#ff3b30',5):id==='oil'?tick(x,y,r-5,319,11,4,'#ff3b30')+tick(x,y,r-5,41,11,4,'#ff3b30'):'')+T(x,y-28,9,t)+T(x-13,y+29,8,a)+T(x+13,y+29,8,b)+hand(id+'L',x-9,y,29,290,{w:3,t:5})+hand(id+'R',x+9,y,29,70,{w:3,t:5})+ring(x-9,y,4,'#555')+ring(x+9,y,4,'#555')};
 s+=two('fuelq','L','R','FUEL',1)+two('egt','EGT','GPH','EGT/FLOW')+two('oil','TEMP','PRESS','OIL')+two('vac','VAC','AMP','VAC/AMP');return s}
function shot(){let s='';const led=(x,y,t,n=20,c='#ff9a3c')=>T(x,y,n,t,`fill="${c}" class="led"`),but=(x,y,w=17,h=9)=>box(x-w/2,y-h/2,w,h,2,'#d9dbe2'),kn=(x,y,q=11)=>ring(x,y,q,'#2a2d36','stroke="#777c8c" stroke-width="2.500"')+line([f(x),f(y-q+2)],[f(x),f(y-q/3)],W,2.500),unit=k=>{const[x,y,w,h]=PARTS[k].b;return box(x,y,w,h,4,'#1d2027',EDGE)};
 s+=box(X(477),Y(278),X(547)-X(477),Y(416)-Y(278),3,'#3a3d47',EDGE);
 {const[x,y,w,h]=PARTS.audio.b;s+=unit('audio')+kn(x+w-22,y+h/2)+kn(x+80,y+h/2,9);for(let i=0;i<4;i++)s+=but(x+118+i*28,y+18)+but(x+118+i*28,y+36);for(const[i,c]of['#3aa0ee','#ffb347','#f4f5f7'].entries())s+=ring(x+18+i*17,y+28,6,c)}
 {const[x,y,w,h]=PARTS.gps.b;s+=unit('gps')+box(x+44,y+10,w-108,48,3,'#07140c')+led(x+118,y+24,'KPWM  12.4 NM',15,'#6dff9b')+led(x+118,y+44,'GPS   118 KT',15,'#6dff9b')+kn(x+22,y+58,13)+kn(x+w-30,y+58,15);for(let i=0;i<8;i++)s+=but(x+56+i*20,y+74,14,8)}
 for(const[k,a,b]of[['com1','120.90','117.10'],['com2','121.90','108.40']]){const[x,y,w,h]=PARTS[k].b;s+=unit(k)+box(x+8,y+8,w-16,30,3,'#160b04')+led(x+40,y+24,a,15)+led(x+102,y+24,'121.70',15)+led(x+170,y+24,b,15)+led(x+232,y+24,'110.30',15)+box(x+w/2-1,y+10,2,26,0,'#5a4030')+T(x+30,y+52,10,'COM')+T(x+166,y+52,10,'NAV')+kn(x+108,y+62,15)+kn(x+w-28,y+62,15)+but(x+68,y+64)+but(x+202,y+64)}
 {const[x,y,w,h]=PARTS.adf.b;s+=unit('adf')+box(x+8,y+8,w-70,24,3,'#160b04')+led(x+56,y+21,'366',18)+led(x+152,y+21,'00:14',18)+T(x+28,y+42,9,'ADF')+kn(x+w-32,y+27,14);for(let i=0;i<5;i++)s+=but(x+62+i*26,y+42)}
 {const[x,y,w,h]=PARTS.xpdr.b;s+=unit('xpdr')+box(x+34,y+10,w-104,34,3,'#160b04')+led(x+80,y+28,'FL055',17)+led(x+160,y+28,'1200',22)+kn(x+w-34,y+28,15);for(let i=0;i<8;i++)s+=but(x+26+i*24,y+60,17,10)+T(x+26+i*24,y+60,8,i,'fill="#111"')}
 return s}
function panel(){const L=X(252),Rr=X(698),top=Y(276),mid=Y(420),bot=Y(462);let s='';
 // the nose and the sky, seen through the windshield
 s+=box(-1200,-900,4200,1012,0,'#4aa3f0')+box(-1200,-190,4200,470,0,'url(#sky)')+`<path d="M-1200 110H3000V280H-1200Z" fill="#79c26a"/><path d="M-240 110q300-40 560-8t620-10 560 6 524-4V130H-240Z" fill="#5aa85a"/><path d="M420 120q60-52 240-60h464q180 8 240 60z" fill="#f4f1ea" ${EDGE}/><path d="M880-900h24V262h-24z" fill="#e9e6df" ${EDGE}/>`;
 // the hood over the panel
 s+=`<path d="M-26 ${f(mid)}V${f(Y(312))}Q-6 ${f(Y(276))} 250 ${f(Y(269))}H1330Q1730 ${f(Y(276))} 1810 ${f(Y(330))}V${f(mid)}Z" fill="#3b3a44" ${EDGE}/>`;
 s+=`<path id="metal" d="M${L} ${mid}V${f(Y(318))}Q${L+10} ${f(Y(282))} ${f(X(312))} ${top}H${f(X(566))}Q${f(X(690))} ${f(Y(282))} ${Rr-8} ${f(Y(328))}V${mid}Z" fill="url(#metalG)" ${EDGE}/>`+box(L,mid,Rr-L+4,bot-mid,4,'url(#metalL)',EDGE);
 s+=line([X(417),mid],[X(417),bot],INK,3)+line([X(434),Y(277)],[X(434),mid],'#8f8b84',3)+line([X(312),Y(277)],[X(312),Y(372)],'#8f8b84',3)+line([X(312),Y(372)],[X(434),Y(372)],'#8f8b84',3);
 for(const[a,b]of[[316,281],[430,281],[316,369],[430,369],[258,408],[322,416],[425,416],[470,281],[470,416],[553,281],[553,416],[600,281],[690,340],[690,372],[660,416],[620,416],[269,424],[269,458],[285,424],[411,424],[411,458]])s+=ring(X(a),Y(b),5.500,'#8d8a83','stroke="#5a5850" stroke-width="1.500"')+line([X(a)-3,Y(b)-3],[X(a)+3,Y(b)+3],'#4a4842',1.500);
 // warning lights
 {const[x,y,w,h]=PARTS.ann.b;s+=box(x,y,w,h,4,'#1a1015',EDGE)+T(x+37,y+13,9,'L LOW FUEL R','fill="#ffb02e"')+T(x+104,y+13,9,'OIL PRESS','fill="#ff4d3d"')+T(x+34,y+29,10,'L VAC R','fill="#ffb02e"')+T(x+100,y+29,10,'VOLTS','fill="#ff4d3d"')}
 {const[x,y,w,h]=PARTS.clock.b;s+=box(x,y,w,h,8,'#24262e',EDGE)+ring(x+w/2,y+h/2,40,'#c9d6b0','stroke="#0b0c10" stroke-width="5"')+T(x+w/2,y+h/2-11,17,'68°F','fill="#1b2410" class="led"')+T(x+w/2,y+h/2+11,19,'10:24','fill="#1b2410" class="led"')}
 s+=dials()+shot();
 {const[x,y,w,h]=PARTS.avcb.b;s+=box(x,y,w,h,5,'#d8d4cb',EDGE);['TRANSP','GPS','NAV 1','NAV 2','ADF','AUTO'].forEach((t,i)=>{const a=x+36+i*36;s+=T(a,y+13,7.500,t,`fill="${INK}"`)+ring(a,y+33,11,'#23252d',EDGE)+T(a,y+33,9,'5')});s+=T(x+w-62,y+34,11,'AVIONICS',`fill="${INK}"`)}
 // where the yokes go in
 for(const a of[371.8,576.8])s+=ring(X(a),Y(385.5),38,'#6e6b66',EDGE)+ring(X(a),Y(385.5),17,'#d7d5cf',EDGE);
 // ---- the bottom row, left side
 {const[x,y]=PARTS.ign.c;s+=['OFF','R','L','BOTH','START'].map((t,i)=>{const p=pt(x,y,i>2?41:43,-90+i*42);return T(p[0]-(i>2?3:0),p[1]+2,9,t,`fill="${INK}"`)}).join('')+ring(x,y+4,26,'#c9c9cf',EDGE)+`<g transform="rotate(-90 ${f(x)} ${f(y+4)})">${box(x-4,y-30,8,54,3,'#f0c24a',EDGE)}</g>`}
 const rock=(k,c,t,u)=>{const[x,y,w,h]=PARTS[k].b;return box(x-3,y+4,w+6,h-20,4,'#22242b',EDGE)+box(x+1,y+8,w/2-2,h-28,3,c,'stroke="#0008" stroke-width="2"')+box(x+w/2+1,y+8,w/2-2,h-28,3,c,'stroke="#0008" stroke-width="2"')+box(x+1,y+8,w/2-2,(h-28)/2,3,'#ffffff33')+box(x+w/2+1,y+8,w/2-2,(h-28)/2,3,'#ffffff33')+T(x+w/2,y-5,9,t,`fill="${INK}"`)+T(x+w/2,y+h-8,8.500,u,`fill="${INK}"`)};
 s+=rock('master','#d62839','MASTER','ALT BAT')+rock('avm','#f3f1ea','AVIONICS','MASTER');
 [[309,'FLAP','10'],[318,'INST','5'],[327,'BUS 1','15'],[336,'BUS 2','15'],[344.7,'TURN','5'],[353.4,'LTS','5'],[380.5,'ALT','5'],[389.5,'WARN','5']].forEach(([a,t,n])=>{s+=T(X(a),Y(426.8),8,t,`fill="${INK}"`)+ring(X(a),Y(431.4),11,'#23252d',EDGE)+T(X(a),Y(431.4),9,n)});
 s+=`<path d="M${X(315)} ${Y(440)}v-5h${X(356.5)-X(315)}v5" fill="none" stroke="${INK}" stroke-width="2"/>`+box(X(335.700)-22,Y(438.750)-6,44,12,0,'#b7b2a8')+T(X(335.700),Y(438.750),9.500,'LIGHTS',`fill="${INK}"`);
 for(const[k,t]of[['pump','PUMP'],['bcn','BCN'],['land','LAND'],['taxi','TAXI'],['navl','NAV'],['strobe','STRB'],['pitot','PITOT']]){const[x,y,w,h]=PARTS[k].b,m=x+w/2;s+=T(m,y+6,8.500,t,`fill="${INK}"`)+ring(m,y+30,12,'#8d8a83',EDGE)+box(m-4,y+24,8,26,4,'#e6e6ea',EDGE)}
 {const[x,y,w,h]=PARTS.brake.b;s+=box(x+30,y-14,18,20,2,'#8d8a83',EDGE)+box(x+w-48,y-14,18,20,2,'#8d8a83',EDGE)+box(x,y+2,w,h-4,9,'#24262e',EDGE)+T(x+w/2,y+h/2,13,'PARKING BRAKE')}
 // ---- the bottom row, right side
 const push=(k,c,o={})=>{const[x,y,q]=PARTS[k].c;return ring(x,y,q-3,o.b||'#8d8a83',EDGE)+(o.bump?Array.from({length:12},(_,i)=>{const p=pt(x,y,q-7,i*30);return ring(p[0],p[1],5.500,c,'stroke="#0007" stroke-width="2"')}).join(''):'')+ring(x,y,q-9,c,'stroke="#0007" stroke-width="3"')+ring(x-q*.2,y-q*.22,q*.2,'#ffffff55')},lab=(px,py,l)=>l.map((t,i)=>T(X(px),Y(py)+i*11,9.500,t,`fill="${INK}"`)).join('');
 s+=push('dim1','#23252d')+push('dim2','#23252d')+push('throttle','#16171d',{b:'#c9c9cf'})+push('mix','#d62839',{b:'#c9c9cf',bump:1})+push('alts','#23252d')+push('heat','#23252d')+push('air','#23252d')+lab(449,425.8,['RADIO/PANEL'])+lab(449,446.3,['GLARESHIELD'])+lab(474,424.3,['THROTTLE'])+lab(499,424.3,['MIXTURE'])+lab(474.5,454.5,['ALT STATIC','AIR'])+lab(580.5,427.5,['CABIN','HT'])+lab(580.5,445,['CABIN','AIR']);
 {const[x,y,w,h]=PARTS.flaps.b;s+=box(x,y,w,h,5,'#d8d4cb',EDGE)+T(x+w/2+9,y+10,9,'WING FLAPS',`fill="${INK}" textLength="54"`);['0°','10°','20°','30°'].forEach((t,i)=>{s+=T(x+13,y+28+i*22,10,t,`fill="${INK}"`)});s+=`<path d="M${f(x+42)} ${f(y+22)}v22h8v22h8v28" fill="none" stroke="#23252d" stroke-width="9" stroke-linejoin="round"/>`+box(x+26,y+20,42,15,5,'#f3f1ea',EDGE)}
 {const[x,y,w,h]=PARTS.glove.b;s+=box(x,y,w,h,10,'#a9a49a',EDGE)+ring(x+w/2,y+26,13,'#8d8a83',EDGE)+line([x+w/2,y+17],[x+w/2,y+35],INK,3)}
 {const[x,y,w,h]=PARTS.elt.b;s+=box(x+8,y+14,w-16,h-26,5,'#23252d',EDGE)+box(x+16,y+22,w-32,h-42,4,'#d62839')+T(x+w/2,y+5,11,'ELT',`fill="${INK}"`)+T(x+w/2,y+h-4,8,'ARM',`fill="${INK}"`)}
 {const[x,y,w,h]=PARTS.hobbs.b;s+=box(x,y,w,h,4,'#23252d',EDGE)+box(x+8,y+12,w-16,22,2,'#f4f5f7')+T(x+w/2,y+23.500,15,'01724',`fill="${INK}" class="led"`)}
 s+=T(X(605),Y(300),15,'SKYHAWK',`fill="#5a5850" letter-spacing="3"`);
 // ---- between the seats
 const px=X(418),pw=X(525)-X(418),py=bot;s+=box(px,py,pw,Y(758)-py,6,'#a39d92',EDGE)+line([px,Y(569)],[px+pw,Y(569)],INK,3)+line([px,Y(665)],[px+pw,Y(665)],INK,3);
 {const x=X(433),w=40,y0=Y(467),h=Y(576)-y0;s+=box(X(420),Y(476),X(445)-X(420),Y(577)-Y(476),6,'#8d877c',EDGE)+box(x,y0,w,h,18,'#23252d',EDGE);for(let i=0;i<13;i++)s+=box(x+4,y0+10+i*33,w-8,22,8,'#4a4d58');s+=box(X(423),Y(500),12,Y(556)-Y(500),6,'#f4f5f7',EDGE)+box(X(423)-3,Y(530),18,10,3,'#ff8c1a',EDGE)+T(X(424.500),Y(489),9,'NOSE DN',`fill="#fff"`)+T(X(424.500),Y(566),9,'NOSE UP',`fill="#fff"`)}
 {const x=X(497.500),y=Y(481);s+=`<path d="M${x-58} ${y}h116l-26 ${Y(555)-y}h-64z" fill="#8d877c" ${EDGE}/>`+box(x-32,y-2,64,104,16,'#23252d',EDGE)+[0,1,2,3].map(i=>box(x-18,y+20+i*13,36,5,2,'#6b6f7d')).join('')+box(x+28,y+34,12,34,4,'#d62839',EDGE)+`<path d="M${x} ${y+102}q-46 60 0 96t-10 92" fill="none" stroke="#23252d" stroke-width="9"/>`}
 {const[x,y,q]=PARTS.port.c;s+=ring(x,y,q-4,'#23252d',EDGE)+ring(x,y,10,'#6b6f7d')+T(x-68,y,12,'12 V',`fill="${INK}"`)}
 {const[x,y]=PARTS.shut.c;s+=box(X(425),Y(625),X(484)-X(425),Y(649)-Y(625),8,'#d8d4cb',EDGE)+T(X(454.500),Y(633),15,'FUEL SHUTOFF',`fill="#b0252f"`)+T(X(454.500),Y(641.500),13,'PULL OFF',`fill="#b0252f"`)+ring(x,y,35,'#8d8a83',EDGE)+ring(x,y,27,'#d62839','stroke="#0007" stroke-width="3"')+ring(x-8,y-8,7,'#ffffff66')}
 {const[x,y,w,h]=PARTS.sel.b,m=x+w/2;s+=box(x,y,w,h,8,'#d8d4cb',EDGE)+T(x+48,y+h/2+4,17,'LEFT',`fill="${INK}"`)+T(x+w-52,y+h/2+4,17,'RIGHT',`fill="${INK}"`)+T(m+62,y+16,14,'BOTH',`fill="${INK}"`)+ring(m,y+h/2,31,'#23252d',EDGE)+box(m-9,y-10,18,h+4,8,'#d62839',EDGE)}
 // ---- pedals, for the pilot and the co-pilot
 for(const c of[357,586])for(const k of[-1,1]){const x=X(c)+k*92-70,y=Y(538);s+=box(x+56,y-70,28,70,4,'#6e6b66',EDGE)+box(x,y,140,250,14,'#4a4d58',EDGE)+box(x+10,y+8,120,64,10,'#6b6f7d',EDGE);for(let i=0;i<5;i++)s+=box(x+16,y+96+i*29,108,13,5,'#23252d')}
 // ---- the compass hangs in front of the windshield
 {const[x,y,w,h]=PARTS.comp.b;s+=box(x,y,w,h,14,'#23252d',EDGE)+box(x+10,y+16,w-20,36,6,'#f4f5f7')+`<g class="nd" id="nd-comp" style="transform:translateX(0px)" data-x="0">`+['33','N','3'].map((t,i)=>T(x+w/2+(i-1)*34,y+30,17,t,`fill="${t==='N'?'#d62839':INK}"`)).join('')+`</g>`+line([x+w/2,y+38],[x+w/2,y+52],'#d62839',3)}
 return s}
// the yoke is drawn by itself, because it hides what is behind it
function yoke(){const x=X(371.8),y=Y(385.5);return`<g id="yokeG"><path d="M${x-26} ${y-6}h52v52h-52z" fill="#8d8a83" ${EDGE}/><path d="M${x-222} ${y-84}C${x-262} ${y+20} ${x-196} ${y+100} ${x-92} ${y+94}C${x-40} ${y+90} ${x-44} ${y+74} ${x} ${y+74}S${x+40} ${y+90} ${x+92} ${y+94}C${x+196} ${y+100} ${x+262} ${y+20} ${x+222} ${y-84}" fill="none" stroke="${INK}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x-222} ${y-84}C${x-262} ${y+20} ${x-196} ${y+100} ${x-92} ${y+94}C${x-40} ${y+90} ${x-44} ${y+74} ${x} ${y+74}S${x+40} ${y+90} ${x+92} ${y+94}C${x+196} ${y+100} ${x+262} ${y+20} ${x+222} ${y-84}" fill="none" stroke="#2f323c" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/>`+box(x-70,y+36,140,76,20,'#2f323c',EDGE)+box(x-46,y+52,92,42,8,'#f4f5f7',EDGE)+T(x,y+73,17,'MAP CLIP',`fill="${INK}"`)+ring(x-214,y-86,17,'#d62839',EDGE)+'</g>'}
const svg=()=>`<svg id="cock" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The cockpit of a Cessna 172 Skyhawk"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa3f0"/><stop offset="1" stop-color="#d9f1ff"/></linearGradient><linearGradient id="metalG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6d2c9"/><stop offset="1" stop-color="#c2bdb3"/></linearGradient><linearGradient id="metalL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#beb9af"/><stop offset="1" stop-color="#aea99e"/></linearGradient></defs><rect x="-1200" y="-190" width="4200" height="4200" fill="#57525f"/><g id="art">${panel()}</g>${yoke()}<g id="over"></g></svg>`;

// what a dial does when he taps it: needle, where it goes (degrees, or x and y to slide)
const MOVE={asi:[['asi',{a:spd(110)}]],ai:[['ai',{a:-24}]],alt:[['alt',{a:180+470}],['alt2',{a:36+47}]],tc:[['tc',{a:20}],['ball',{x:9}]],dg:[['dg',{a:-172}]],vsi:[['vsi',{a:vs(8)}]],tach:[['tach',{a:rp(24)}]],nav1:[['nav1',{x:0}],['gs',{y:0}]],nav2:[['nav2',{x:-18}]],adfind:[['adfind',{a:-40}]],fuelq:[['fuelqL',{a:228}],['fuelqR',{a:132}]],egt:[['egtL',{a:314}],['egtR',{a:46}]],oil:[['oilL',{a:312}],['oilR',{a:52}]],vac:[['vacL',{a:270}],['vacR',{a:100}]],comp:[['comp',{x:26}]]};
window.SKYHAWK={PARTS,ZONES,MOVE,svg,WHOLE:[-60,-90,1904,1010],TALL:[-60,-90,1904,1900]};
})();
