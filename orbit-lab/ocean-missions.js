// Ocean Lab words, voyages and tests. {id|words} in the text turns into a tap-to-learn word.
(function(root){
'use strict';
const S=typeof module!=='undefined'?require('./ocean-sim.js'):root.SEA,{NM,NOGO,wrap,norm}=S;
// id: [name, what the card says, short meaning for the tests]
const WORDS={
 bow:['Bow','The front of a boat. It rhymes with “cow.”','the front of a boat'],
 stern:['Stern','The back of a boat. That’s where Captain Waffle stands.','the back of a boat'],
 port:['Port','The left side of a boat when you face the front. “Port” and “left” both have four letters!','the left side when you face the front'],
 starboard:['Starboard','The right side of a boat when you face the front. Long ago, boats were steered with a board on the right side.','the right side when you face the front'],
 mast:['Mast','The tall pole that holds up the sails.','the tall pole that holds the sails'],
 boom:['Boom','The pole along the bottom of the big sail. Duck when it swings!','the pole along the bottom of the big sail'],
 sheet:['Sheet','A rope that pulls the sail in or lets it out. It sounds like bed sheets, but it’s a rope!','the rope that pulls the sail in or out'],
 trim:['Trim','Moving the sail to the best spot for the wind. Let it out until it flaps, then pull it in until it just stops.','to set the sail just right for the wind'],
 luff:['Luffing','When a sail flaps like a flag. The wind slips past and doesn’t push.','when the sail flaps and doesn’t push'],
 rudder:['Rudder','A flat board under the back of the boat. Turn it and the water pushes the back around.','the board under the back that steers the boat'],
 keel:['Keel','A heavy fin under the boat. It stops the boat from sliding sideways, and it stops the wind from tipping her over.','the heavy fin that stops the boat sliding sideways'],
 lift:['Lift','Wind bends around a curved sail and pulls the boat along. An airplane wing works the same way!','the pull of wind bending around a curved sail'],
 nogo:['No-go zone','The slice of directions that point too close to the wind. No sailboat can sail straight into the wind.','directions too close to the wind to sail'],
 closehauled:['Close-hauled','Sailing as close to the wind as you can, with the sail pulled in tight.','sailing as close to the wind as you can'],
 beamreach:['Beam reach','Sailing with the wind coming straight over the side. It’s easy and fast!','sailing with the wind straight from the side'],
 running:['Running','Sailing with the wind behind you, with the sail let far out.','sailing with the wind behind you'],
 tack:['Tack','Turning the front of the boat through the wind, so the wind blows on the other side. Many tacks make a zigzag.','to turn the bow through the wind'],
 jibe:['Jibe','Turning the back of the boat through the wind. The boom swings across fast, so watch your head!','to turn the stern through the wind'],
 heel:['Heel','When the wind leans a boat over. A little is fine. Too much slows her down.','when the wind leans the boat over'],
 reef:['Reef','Making the sail smaller when the wind gets strong. (A coral reef is something else!)','to make the sail smaller in strong wind'],
 swell:['Swell','Long, smooth hills of water. A storm makes them, and they can roll across a whole ocean, even to places with no wind at all.','long smooth waves from a storm, even a far one'],
 knot:['Knot','How sailors say speed. One knot is one nautical mile in an hour. Sailors once counted real knots on a rope!','one nautical mile in one hour'],
 nauticalmile:['Nautical mile','A sea mile. It’s a little longer than a land mile. Sixty of them make one degree of latitude.','a sea mile, a bit longer than a land mile'],
 heading:['Heading','The way the front of your boat points, in compass degrees.','the way the front of the boat points'],
 bearing:['Bearing','The compass direction from you to something you can see or find on the chart.','the compass direction from you to a thing'],
 compass:['Compass','It shows which way is north. North is 0°, east is 90°, south is 180° and west is 270°.','a tool that shows which way is north'],
 chart:['Chart','A map of the sea. Sailors draw their course on it.','a map of the sea'],
 buoy:['Buoy','A floating marker that is tied to the sea floor. Say “BOO-ee” or “boy.”','a floating marker in the water'],
 lighthouse:['Lighthouse','A tall tower with a bright light. It helps sailors find the way and stay off the rocks.','a tower with a light that guides boats'],
 current:['Current','Water that flows through the sea like a slow river. It carries your boat along with it.','sea water that flows like a river'],
 drift:['Drift','When a current carries you off your line, even though you point the right way.','being carried off your line by moving water'],
 leeway:['Leeway','When the wind pushes the boat a little sideways.','the wind pushing a boat sideways'],
 fix:['Fix','Finding the spot where you really are. Two bearing lines that cross give you a fix.','the exact spot where you are'],
 deadreckoning:['Dead reckoning','Working out where you are from your speed, your heading and the time. Small mistakes add up each day.','finding your place from speed, heading and time'],
 latitude:['Latitude','How far north or south you are. The Equator is 0° and the North Pole is 90° north.','how far north or south you are'],
 longitude:['Longitude','How far east or west you are. The line at 0° goes through Greenwich in London.','how far east or west you are'],
 equator:['Equator','The line around the middle of the Earth. Its latitude is 0°.','the line around the middle of the Earth'],
 polaris:['North Star','Its name is Polaris. It sits almost straight above the North Pole, so it hardly moves. Its height in the sky is your latitude!','the star that sits above the North Pole'],
 dipper:['Big Dipper','Seven bright stars that look like a big spoon. The two stars at the end of the cup point to the North Star.','seven stars that help you find the North Star'],
 sextant:['Sextant','A tool that measures how high a star or the Sun is. You slide the star down until it touches the edge of the sea.','a tool that measures how high a star is'],
 chronometer:['Sea clock','Its real name is a marine chronometer. It keeps the time of a faraway place, so sailors can find their longitude.','a clock sailors use to find longitude'],
 gps:['GPS','Satellites that tell you exactly where you are. A receiver needs to hear at least four of them.','satellites that tell you where you are'],
 tradewinds:['Trade winds','Steady winds that blow toward the west on both sides of the Equator. Sailing ships used them to cross the ocean.','steady winds that blow west near the Equator'],
 westerlies:['Westerlies','Winds that blow from west to east, farther from the Equator. Winds are named for where they come from.','winds that blow from west to east'],
 doldrums:['Doldrums','A calm belt near the Equator. Ships could wait there for days with no wind.','a belt near the Equator with little wind'],
 gyre:['Gyre','A giant circle of currents in an ocean. In the North Atlantic it turns the same way as clock hands.','a giant circle of ocean currents'],
 gulfstream:['Gulf Stream','A strong, warm current that runs north along the United States and then across the Atlantic toward Europe.','a strong warm current in the Atlantic'],
 barometer:['Barometer','A tool that feels the weight of the air. When its needle falls fast, a storm may be coming.','a tool that warns you of storms'],
 beaufort:['Beaufort scale','Numbers for how strong the wind is, from 0 for calm to 12 for a hurricane. Say “BOH-fert.”','numbers from 0 to 12 for how strong wind is']
};
const near=(s,p,m)=>S.toward(s,p).m<m,kn=s=>s.u/S.KN,at=s=>Math.abs(s.twa||0),mark=G=>G.mark;
const m0=x=>Math.round(x).toLocaleString('en-US'),far=m=>m<950?`${m0(m)} m`:m<30*NM?`${(m/1000).toFixed(1)} km`:`${m0(m/NM)} sea miles`;
const sail=(s,o)=>Object.assign(s,{helm:'route',crew:true,up:Math.max(s.up,1),tack:0},o);
const go=(name,p,o={})=>({mark:Object.assign({name},p),ok:s=>near(s,p,p.r||22),help:s=>sail(s,{route:[{...p}]}),far:1,...o});

// ---------- Islands for each voyage. x is east and y is north, in meters ----------
const HOME={kind:'island',x:-150,y:-70,r:72,h:24,seed:9,name:'Home Island',toys:[{kind:'town',at:[25,.80],turn:70,s:.9},{kind:'light',at:[120,.5]}]};
const FAR1={kind:'island',x:420,y:330,r:80,h:34,seed:4},FAR2={kind:'rock',x:-380,y:420,r:48,h:42,seed:12};
const HARBOR={name:'harbor',list:[{kind:'island',x:40,y:560,r:150,h:62,seed:6,name:'Land!',toys:[{kind:'town',at:[272,.78],s:1.3},{kind:'light',at:[215,.72]},{kind:'church',at:[290,.6],s:1.2}]},{kind:'dock',x:30,y:392},{kind:'buoy',x:62,y:352,color:'#ffd93d'},{kind:'rock',x:-210,y:470,r:36,h:26,seed:3}]};
const BEACH=[{kind:'island',x:40,y:560,r:170,h:58,seed:12,name:'Land!'},{kind:'buoy',x:62,y:340,color:'#ffd93d'},{kind:'rock',x:-190,y:450,r:34,h:24,seed:3},{kind:'rock',x:240,y:420,r:26,h:18,seed:9}];
const landfall=(s,G,name,lay)=>{const w=s.tw||{kn:13},c=lay?null:api.CITY&&api.CITY[name],h=c?c.sail??c.face:0;Object.assign(s,{sw:null,sea:null,mode:'bay',x:0,y:0,h,u:2.5,lat:s.lat,wx:null,wind:{from:c&&c.wind||S.norm(h+250),kn:c&&c.wind?14:S.clamp(w.kn,11,15)},cur:{to:90,kn:0},dr:null,warp:1,route:[],helm:'course',want:h,crew:true,reef:0,up:1,t:Math.floor(s.t/86400)*86400+(c&&c.hour||9.5)*3600});G.setLayout(lay||(c?'city:'+name:'harbor'));G.landName=name;G.track=[]};

const M=[
{id:'first',icon:'⛵',name:'First Sail',goal:'Catch the wind and sail to the yellow buoy.',f:'The wind blows from the side, so she can go!',
 start:{h:90,wind:{from:0,kn:10},sheet:88,t:10*3600},lay:[HOME,FAR1,FAR2,{kind:'buoy',x:210,y:0,color:'#ffd93d'}],view:{yaw:.42,pitch:.14,dist:22,mode:'chase'},
 steps:[
  {id:'boat',t:'Meet your boat',say:'Welcome aboard! The front of the boat is the {bow|bow}. The back is the {stern|stern}. Face the front: left is {port|port} and right is {starboard|starboard}.',act:['👍 Got it!',()=>{}],parts:1},
  {id:'hoist',t:'Hoist the sail',say:'No sail, no go! Pull the sail up the {mast|mast}.',act:['⬆️ Hoist the sail',(s,G)=>G.hoist()],ok:s=>s.up>.95,done:'The sail is up!'},
  {id:'trim',t:'Catch the wind',say:'The sail is {luff|flapping}! It’s out too far, so the wind slips past. Slide the {sheet|sail rope} toward PULL IN until it stops flapping.',ok:s=>S.trim(s).k==='good'&&s.u>1.1,hold:2,glow:'sheet',help:s=>{s.crew=true},live:s=>({i:s.luff>.3?'🏳️':'💨',t:S.trim(s).k==='flap'?'Flap, flap! Pull in more.':S.trim(s).k==='tight'?'Now it’s in too tight. Let it out a little.':'The sail is full! She’s speeding up.',f:S.trim(s).f}),done:s=>`The wind is pushing! We’re going ${kn(s).toFixed(1)} {knot|knots}.`},
  {id:'steer',t:'Steer to the buoy',say:'You’re sailing! Now steer to the yellow {buoy|buoy}. Hold a steering button, or tap where you want to go on the round dial.',glow:'steer',...go('Yellow buoy',{x:210,y:0}),done:'You reached the buoy!'},
  {id:'stop',t:'Stop the boat',say:'How do you stop with no brakes? Turn the bow to point right at the wind. The wind comes from the NORTH.',ok:s=>s.u<.75&&at(s)<38,help:s=>{s.helm='course';s.want=0},live:s=>({i:'🛑',t:at(s)>45?'Keep turning toward north.':'Pointing at the wind. She’s slowing down.',n:`Speed ${kn(s).toFixed(1)} knots`}),done:'She stopped. No boat can sail straight into the wind.'}],
 ask:['Why did the boat stop when it pointed right at the wind?',['The sail only flaps, so nothing pushes','The water got too deep','The rudder fell off'],'Pointing at the wind is the {nogo|no-go zone}. The sail flaps like a flag and can’t push.']},

{id:'points',icon:'💨',name:'All Around the Wind',goal:'Learn which way a sailboat can go, and which way it can’t.',f:'Turn the boat, then trim the sail to match.',
 start:{h:90,wind:{from:0,kn:12},sheet:48,up:1,u:2,t:11*3600},lay:[HOME,FAR1,FAR2],view:{mode:'top',dist:19},nogo:1,
 steps:[
  {id:'beam',t:'Wind from the side',say:'We’re looking down from the sky. The wind blows from the top. Sail across it, to the east. This is a {beamreach|beam reach}: easy and fast!',ok:s=>at(s)>72&&at(s)<112&&S.trim(s).k==='good'&&s.u>2,hold:4,help:s=>{s.crew=true;s.helm='course';s.want=90},done:s=>`Beam reach: ${kn(s).toFixed(1)} knots.`},
  {id:'run',t:'Wind from behind',say:'Now turn away from the wind, to the south. This is {running|running}. Let the sail far OUT, like opening a door.',ok:s=>at(s)>150&&S.trim(s).k==='good'&&s.u>1.3,hold:4,glow:'sheet',help:s=>{s.crew=true;s.helm='course';s.want=172},done:s=>`Running: ${kn(s).toFixed(1)} knots, with the sail way out.`},
  {id:'close',t:'Close to the wind',say:'Next, turn toward the wind, to the northeast. Stay just outside the red zone, and pull the sail IN tight. This is {closehauled|close-hauled}.',ok:s=>at(s)>NOGO-1&&at(s)<64&&S.trim(s).k==='good'&&s.u>1.5,hold:4,glow:'sheet',help:s=>{s.crew=true;s.helm='course';s.want=52},done:s=>`Close-hauled: ${kn(s).toFixed(1)} knots. She {heel|leans over}!`},
  {id:'nogo',t:'Into the red zone',say:'Now try something silly. Point right into the red {nogo|no-go zone} and see what happens!',ok:s=>at(s)<32&&s.u<1.3,help:s=>{s.helm='course';s.want=0},done:'Flap! Nothing pushes in the red zone.'},
  {id:'out',t:'Get going again',say:'You’re stuck, but every sailor gets stuck sometimes. Turn away from the wind until the sail fills up.',ok:s=>at(s)>47&&s.u>1.7,hold:1,help:s=>{s.crew=true;s.helm='course';s.want=75},done:'The sail filled and she’s moving again!'}],
 ask:['The wind blows from the north. Which way can a sailboat NOT go?',['Straight north','East','South'],'North is right at the wind. That’s the {nogo|no-go zone}.']},

{id:'tack',icon:'⚡',name:'Zigzag Upwind',goal:'Reach a buoy that sits right where the wind comes from.',f:'You can’t go straight there, so go zig and then zag.',
 start:{h:70,wind:{from:0,kn:12},crew:true,up:1,u:2.4,t:9*3600},lay:[HOME,{...FAR1,x:470,y:200},FAR2,{kind:'buoy',x:0,y:230,color:'#ff7a1f'}],view:{mode:'top',dist:26},nogo:1,
 steps:[
  {id:'look',t:'A tricky spot',say:'The orange buoy is straight upwind, in the red {nogo|no-go zone}. We can’t point at it. But we can sail a zigzag! Captain Waffle will {trim|trim the sail} for you.',act:['⚡ Let’s zigzag!',()=>{}],markOnly:{name:'Orange buoy',x:0,y:230}},
  {id:'zig',t:'Zig',say:'Steer to the northeast, just outside the red zone.',mark:{name:'Orange buoy',x:0,y:230},ok:s=>s.twa<-NOGO+2&&s.twa>-64&&s.u>1.7,hold:5,help:s=>{s.crew=true;s.helm='course';s.want=50},done:'That’s the zig. The wind blows on your left side.'},
  {id:'zag',t:'Tack!',say:'Now {tack|tack}! Turn left, right through the red zone, until you point northwest. Keep turning until the sail fills on the other side.',mark:{name:'Orange buoy',x:0,y:230},ok:s=>s.twa>NOGO-2&&s.twa<80&&s.u>1.3,hold:2,help:s=>{s.crew=true;s.helm='course';s.want=308},done:'You tacked! The sail swung to the other side.'},
  {id:'up',t:'Zigzag to the buoy',say:'Keep zigzagging until you reach the buoy. Tack when the buoy is straight out to your side.',...go('Orange buoy',{x:0,y:230,r:24,wide:75}),done:s=>`You made it with ${s.tacks} tack${s.tacks===1?'':'s'}!`},
  {id:'jibe',t:'Turn for home',say:'Home is behind you, with the wind. Turn away from the wind, past south, until the {boom|boom} swings across. That’s a {jibe|jibe}. Watch your head!',ok:(s,G)=>G.jibed,help:s=>{s.crew=true;s.helm='course';s.want=s.twa<0?215:145},done:'Whoosh! That was a jibe.'}],
 ask:['How does a sailboat get to a place that is straight upwind?',['It zigzags by tacking','It goes straight there, slowly','It sails backward'],'Each {tack|tack} gets you a bit closer to the wind.']},

{id:'compass',icon:'🧭',name:'Lost in the Fog',goal:'Find a hidden island with just a chart and a compass.',f:'You can’t see it, but the chart knows where it is.',
 start:{h:0,wind:{from:285,kn:12},crew:true,up:1,u:2,fog:1,t:8*3600},lay:[{kind:'island',x:300,y:400,r:62,h:28,seed:4,name:'Foggy Island',toys:[{kind:'light',at:[225,.70],s:1.25}]},HOME,{kind:'buoy',x:236,y:318,color:'#e63946'}],view:{yaw:.35,pitch:.15,dist:22,mode:'chase'},
 steps:[
  {id:'plot',t:'Plot a course',say:'Fog! We can’t see Foggy Island. Open the {chart|chart}, then tap the red buoy next to the island.',glow:'chart',ok:(s,G)=>G.goal&&Math.hypot(G.goal.x-236,G.goal.y-318)<60,help:(s,G)=>G.setGoal({x:236,y:318}),done:(s,G)=>`The {bearing|bearing} is ${m0(S.toward(s,G.goal).to)}°. That’s the way to go.`},
  {id:'head',t:'Follow the compass',say:(s,G)=>`Turn until your {heading|heading} says about ${m0(S.toward(s,{x:236,y:318}).to)}°. North is 0° and east is 90°, so that’s in between.`,ok:s=>Math.abs(wrap(s.h-S.toward(s,{x:236,y:318}).to))<7,hold:3,help:s=>{s.helm='course';s.want=S.toward(s,{x:236,y:318}).to},live:s=>{const d=wrap(S.toward(s,{x:236,y:318}).to-s.h);return{i:'🧭',t:Math.abs(d)<7?'Perfect! Hold it there.':d>0?'Turn right a bit more.':'Turn left a bit more.',n:`Heading ${m0(s.h)}°`}},done:'You’re on course.'},
  {id:'trust',t:'Trust your compass',say:'Keep that heading. All you can see is fog, but the {compass|compass} knows the way. Watch for the {lighthouse|lighthouse}!',...go('Red buoy',{x:236,y:318,r:24}),hideFar:150,done:'There it is! You found a hidden island.'}],
 ask:['Your chart says the island is straight east. What should your compass heading say?',['90°','0°','180°'],'North is 0°, and east is a quarter turn to the right: 90°.']},

{id:'current',icon:'🌊',name:'The Sneaky Current',goal:'Cross moving water without missing the buoy.',f:'Point at the buoy and watch what happens.',
 start:{h:0,wind:{from:270,kn:12},crew:true,up:1,u:3,cur:{to:90,kn:2.6},t:14*3600},lay:[{...HOME,x:-230},{...FAR1,x:330,y:560},{kind:'buoy',x:0,y:420,color:'#e63946'},{kind:'rocks',x:150,y:330}],view:{yaw:.22,pitch:.2,dist:25,mode:'chase'},flow:1,
 steps:[
  {id:'aim',t:'Point at the buoy',say:'The red buoy is straight north. Point right at 0° and hold it. Easy, right? But the water here is moving!',mark:{name:'Red buoy',x:0,y:420},ok:s=>s.y>135,begin:s=>{s.helm='course';s.want=0},help:s=>{s.helm='course';s.want=0},live:s=>({i:'🌊',t:'We point north, but look at our path!',n:`Pushed ${m0(Math.max(0,s.x))} m to the east so far`,f:s.y/135}),done:s=>`We slid ${m0(s.x)} m sideways! That’s {drift|drift}.`},
  {id:'why',t:'What happened?',say:'A {current|current} is like a moving walkway. It carries us east while we sail north. So we have to aim a little UPSTREAM, to the left of the buoy.',mark:{name:'Red buoy',x:0,y:420},act:['💡 I get it!',()=>{}]},
  {id:'crab',t:'Aim upstream',say:'Turn left until the green PATH arrow on the dial points at the buoy. The boat points one way and travels another!',mark:{name:'Red buoy',x:0,y:420},ok:s=>Math.abs(wrap(s.cog-S.toward(s,{x:0,y:420}).to))<6,hold:4,help:s=>sail(s,{route:[{x:0,y:420}]}),live:s=>{const d=wrap(S.toward(s,{x:0,y:420}).to-s.cog);return{i:'🦀',t:Math.abs(d)<6?'That’s it! We go sideways like a crab.':d<0?'Turn left a bit more.':'Turn right a bit.',n:`We point ${m0(s.h)}° and travel ${m0(s.cog)}°`}},done:'Now the current and the sail work together.'},
  {id:'go',t:'Sail to the buoy',say:'Keep your PATH on the buoy, all the way there.',...go('Red buoy',{x:0,y:420}),done:'You beat the sneaky current!'}],
 ask:['A current pushes you to the right. Where should you point?',['A bit left of the target','Right at the target','A bit right of the target'],'Aim upstream, and the {current|current} carries you onto the target.']},

{id:'fix',icon:'📍',name:'Where Are We?',goal:'Find your own spot on the chart, using only your eyes and a compass.',f:'Two things you can see are enough.',
 start:{h:20,wind:{from:250,kn:11},crew:true,up:0,u:0,anchor:true,t:10*3600,x:20,y:-10},lay:[{kind:'island',x:-250,y:300,r:66,h:30,seed:4,toys:[{kind:'light',at:[300,.4],s:1.5}]},{kind:'island',x:340,y:230,r:74,h:22,seed:15,toys:[{kind:'mill',at:[215,.35],s:2},{kind:'town',at:[200,.8],turn:-70}]},{kind:'island',x:150,y:-330,r:64,h:24,seed:22,toys:[{kind:'church',at:[100,.4],s:1.7}]},{kind:'rocks',x:150,y:120},{kind:'buoy',x:235,y:185,color:'#ffd93d'}],view:{mode:'deck',deck:0,tilt:.05},lost:1,sights:[{name:'Lighthouse',x:-233,y:277},{name:'Windmill',x:319,y:215},{name:'Church',x:145,y:-305}],
 steps:[
  {id:'b1',t:'Take a bearing',say:'We’re at {anchor|anchor}, but where? The chart doesn’t show us! Drag to look around. Put the lighthouse, windmill or church in the middle, then take its {bearing|bearing}.',act:['🎯 Take a bearing',(s,G)=>G.bearing()],keep:1,ok:(s,G)=>G.bear.length>0,help:(s,G)=>G.bearing(0),done:(s,G)=>`The ${G.bear[0].name.toLowerCase()} is at ${m0(G.bear[0].b)}°. We’re somewhere on that line.`},
  {id:'b2',t:'Take another one',say:'One line isn’t enough. We could be anywhere on it! Find a different landmark and take its bearing too.',act:['🎯 Take a bearing',(s,G)=>G.bearing()],keep:1,ok:(s,G)=>G.bear.length>1,help:(s,G)=>G.bearing(1),done:(s,G)=>`The ${G.bear[1].name.toLowerCase()} is at ${m0(G.bear[1].b)}°. Now we have two lines!`},
  {id:'cross',t:'Cross the lines',say:'Open the chart. Your two lines cross at just one spot. Tap it. That’s us! Sailors call it a {fix|fix}.',glow:'chart',ok:(s,G)=>G.found,help:(s,G)=>{G.found=true},done:'You found us! That’s a fix.'},
  {id:'go',t:'Sail to the harbor',say:'Now we know the way. Go to the yellow buoy by the windmill, and stay away from the rocks!',begin:s=>{s.anchor=false;s.up=1;s.helm='course';s.want=s.h},...go('Yellow buoy',{x:235,y:185}),help:s=>sail(s,{route:[...(s.x<175?[{x:190,y:70,r:28}]:[]),{x:235,y:185}]}),done:'Safe in the harbor.'}],
 ask:['How many bearing lines do you need to find your spot?',['At least two','Just one','None'],'One line only tells you a row of places. Two lines cross at one spot, and that’s your {fix|fix}.']},

{id:'stars',icon:'🌟',name:'Follow the North Star',goal:'Sail to Bermuda, a tiny island, with only a star to guide you.',f:'One star tells you how far north you are.',
 start:{mode:'ocean',lat:27,lon:-59.5,h:350,u:3,up:1,crew:true,t:25.2*3600,sky0:128,wx:{t0:-1e9,t1:1e12,kn:14,from:125},helm:'course',want:350},lay:[],view:{mode:'deck',deck:.12,tilt:.5},
 steps:[
  {id:'find',t:'Find the North Star',say:'It’s night, with no land in sight. Find the {dipper|Big Dipper}, a giant spoon. The two stars at the end of its cup point to the {polaris|North Star}.',star:1,act:['⭐ Found it!',()=>{}]},
  {id:'sight',t:'Measure the star',say:'The North Star’s height tells you your {latitude|latitude}. Measure it with the {sextant|sextant}.',star:1,act:['📐 Use the sextant',(s,G)=>G.sextant()],keep:1,ok:(s,G)=>G.sight!=null,help:(s,G)=>{G.takeSight(s.lat)},done:(s,G)=>`The star is ${G.sight.toFixed(0)}° high, so we’re at latitude ${G.sight.toFixed(0)}° north.`},
  {id:'north',t:'Sail north',say:'Bermuda is at 32° north. So sail north until the star is 32° high. Time will go fast.',begin:(s,G)=>{sail(s,{route:[{lat:32.3,lon:-60.2}]});G.fast()},ok:s=>s.lat>32.05,help:(s,G)=>{sail(s,{route:[{lat:32.3,lon:-60.2}]});G.fast()},live:s=>({i:'⭐',t:'The farther north we go, the higher the star climbs.',n:`Star ${s.lat.toFixed(1)}° high · we need 32°`,f:(s.lat-27)/5.05}),done:'The star is 32° high. We’re exactly as far north as Bermuda!'},
  {id:'west',t:'Turn left and keep the star',say:'Now turn west. Keep the star at the same height, and you’ll run right into the island. Old sailors crossed oceans this way!',begin:(s,G)=>{sail(s,{route:[{lat:32.3,lon:-64.6,r:9*NM}]});G.fast()},mark:{name:'Bermuda',lat:32.3,lon:-64.7},ok:s=>near(s,{lat:32.3,lon:-64.7},16*NM),help:(s,G)=>{sail(s,{route:[{lat:32.3,lon:-64.6,r:9*NM}]});G.fast()},live:s=>({i:'🏝️',t:'Same star height, all the way west.',n:`${far(S.toward(s,{lat:32.3,lon:-64.7}).m)} to go`,f:(-60.2-s.lon)/4.3}),done:'Land ho! You found one tiny island in a huge ocean.'},
  {id:'land',t:'Sail into the harbor',say:'Bring her in to the yellow buoy.',begin:(s,G)=>landfall(s,G,'Bermuda'),...go('Yellow buoy',{x:62,y:352,r:24}),done:'Welcome to Bermuda!'}],
 ask:['The North Star is 40° high in the sky. Where are you?',['At latitude 40° north','At latitude 40° south','At the North Pole'],'The star’s height is your {latitude|latitude}. At the North Pole it’s straight up, at 90°.']},

{id:'storm',icon:'⛈️',name:'Storm Coming!',goal:'Keep the boat safe when the wind gets wild.',f:'More wind, less sail.',
 start:{h:30,open:1,wind:{from:330,kn:12},crew:true,up:1,u:3,t:15*3600,helm:'course',want:30},lay:[],view:{yaw:.8,pitch:.18,dist:22,mode:'chase'},blow:1,
 steps:[
  {id:'glass',t:'The needle is falling',say:'Look at the sky! The {barometer|barometer} is falling fast. That means a storm is on the way. Real sailors get ready early.',act:['🧥 Life jackets on!',(s,G)=>{G.blow={to:23,rate:.7}}]},
  {id:'reef1',t:'Make the sail smaller',say:'The wind is growing, and she {heel|leans} too far. Take in a {reef|reef} to make the sail smaller.',glow:'reef',ok:s=>s.reef>=1,help:s=>{s.reef=1},live:s=>{const f=S.force12(s.wind.kn);return{i:'💨',t:Math.abs(s.heel)>22?'She’s leaning a lot!':'The wind is getting stronger.',n:`Wind ${m0(s.wind.kn)} knots · {beaufort|Beaufort} ${f.n}, ${f.name.toLowerCase()}`}},done:s=>`Less sail, less lean. She still goes ${kn(s).toFixed(1)} knots!`},
  {id:'reef2',t:'Smaller still',say:'Here comes the worst of it! The waves are as tall as a house. Take in the second reef.',glow:'reef',begin:(s,G)=>{G.blow={to:33,rate:.9}},ok:s=>s.reef>=2&&s.wind.kn>27,help:s=>{s.reef=2},live:s=>{const f=S.force12(s.wind.kn);return{i:'🌧️',t:f.sea+'!',n:`Wind ${m0(s.wind.kn)} knots, Beaufort ${f.n} · waves ${(s.waves||0).toFixed(0)} m tall`}},done:'A tiny sail is plenty in a big wind.'},
  {id:'ride',t:'Ride the waves',say:'Don’t let the big waves hit your side. Turn to the southeast, so the wind and waves come from behind, a little to one side.',ok:s=>at(s)>112&&at(s)<168&&s.reef>=1,hold:12,help:s=>{s.helm='course';s.want=norm(s.wind.from+140)},live:(s,G)=>({i:'🌊',t:at(s)>112&&at(s)<168?(s.surf>.35?'Whee! She’s surfing down a wave!':'Good! Up and over, up and over.'):'Turn away from the wind.',n:`Waves ${(s.waves||0).toFixed(0)} m tall`,f:(G.held||0)/12}),done:'You rode out the storm!'},
  {id:'calm',t:'Blue sky again',say:'The storm has passed, but look: big, smooth hills of water keep rolling in. That’s {swell|swell}. Waves last longer than the wind! Let the full sail out again.',glow:'reef',begin:(s,G)=>{G.blow={to:12,rate:2.4}},ok:s=>s.reef===0&&s.wind.kn<17,help:s=>{if(s.wind.kn<17)s.reef=0;else s.wantFull=true},live:s=>({i:'🌤️',t:s.wind.kn<17?'Safe now! Let the reefs out.':'Wait for the wind to drop.',n:`Wind ${m0(s.wind.kn)} knots · swell still ${(s.waves||0).toFixed(0)} m tall`}),done:'Full sail and blue sky!'}],
 ask:['The wind is getting much stronger. What should you do?',['Take in a reef','Put up more sail','Point straight at the wind and wait'],'A {reef|reef} makes the sail smaller, so the boat stays safe and still goes fast.']},

{id:'atlantic',icon:'🌍',name:'Cross the Atlantic',goal:'Sail 2,700 sea miles from the Canary Islands to Antigua.',f:'Two ways to go. The winds decide which is better.',big:1,
 start:{mode:'ocean',lat:27.6,lon:-15.95,h:220,u:2,up:1,crew:true,t:9*3600,t0:9*3600,sky0:40,water:40,helm:'course',want:220,dr:{lat:27.6,lon:-15.95,err:0}},lay:[],view:{yaw:.45,pitch:.13,dist:23,mode:'chase'},
 steps:[
  {id:'plan',t:'Pick your way',say:'The arrows on the chart show the wind. Look south: the {tradewinds|trade winds} blow steadily to the west there. Which way will you go?',chart:1,mark:{name:'Antigua',lat:17.05,lon:-61.7},pick:[['↙️ South first, then west',(s,G)=>{G.way='south';sail(s,{route:[{lat:19,lon:-22,r:60*NM},{lat:17.05,lon:-61.55}]});G.fast()}],['➡️ Straight there',(s,G)=>{G.way='straight';sail(s,{route:[{lat:17.05,lon:-61.55}]});G.fast()}]],help:0},
  {id:'off',t:'Out to sea',say:'And we’re off! No land for weeks. We sail all day and all night, and we take turns sleeping.',mark:{name:'Antigua',lat:17.05,lon:-61.7},ok:s=>S.days(s)>4.4&&!G_day(s),live:s=>ocean(s),done:s=>`${m0(s.dist/NM)} sea miles behind us.`},
  {id:'star',t:'How far north are we?',say:(s)=>`We’ve been guessing our place from speed and heading. That’s {deadreckoning|dead reckoning}. Our guess could be off by ${m0(s.dr?s.dr.err:0)} miles! Measure the {polaris|North Star}.`,star:1,begin:(s,G)=>{G.slow();G.see('star')},act:['📐 Use the sextant',(s,G)=>G.sextant()],keep:1,ok:(s,G)=>G.sight!=null,clear:1,help:(s,G)=>{G.takeSight(s.lat)},done:(s,G)=>`Latitude ${G.sight.toFixed(1)}° north. Now we know how far north we are.`},
  {id:'clock',t:'How far west are we?',say:s=>`The Sun is highest at noon. Our {chronometer|sea clock} keeps London time, and it says ${hour(s)} at OUR noon. The Earth turns 15° every hour. How far west are we?`,begin:(s,G)=>{G.noon()},quiz:s=>{const h=Math.round(-s.lon/15*2)/2;return{h,opts:[`${h} hours × 15 = ${Math.round(h*15)}° west`,`${h}° west`,`${Math.round(h*15)+30}° west`]}},help:(s,G)=>{G.takeLon()},ok:(s,G)=>G.lonOK,done:s=>`About ${m0(-s.lon)}° west. Star and clock together: that’s a {fix|fix}!`},
  {id:'sail',t:'Day after day',say:'The trade winds push us along. Watch for dolphins!',mark:{name:'Antigua',lat:17.05,lon:-61.7},begin:(s,G)=>{G.fast()},ok:s=>S.toward(s,{lat:17.05,lon:-61.55}).m<1500*NM,live:s=>ocean(s),help:(s,G)=>{if(s.helm!=='route')sail(s,{route:[{lat:17.05,lon:-61.55}]});G.fast()},done:'Almost halfway!'},
  {id:'hills',t:'Hills of water',say:'Whoa! Giant, smooth waves, but not much wind. A storm far away made them days ago, and they rolled all the way here. Sailors call this {swell|swell}. Hang on and ride it!',begin:(s,G)=>{G.slow();G.day();s.sw={H:6,from:330};s.sea.H=Math.max(s.sea.H,2.5)},ok:s=>s.sea.H>4.8,hold:14,live:(s,G)=>({i:'🌊',t:s.surf>.3?'Whee! Down we go!':s.surf<-.3?'Up, up, up we climb…':'Over the top!',n:`Swell ${s.sea.H.toFixed(1)} m tall · ${s.sea.H>4.6?'taller than a giraffe':'and growing'}`,f:Math.min(1,s.sea.H/12+(G.held||0)/28)}),done:'The sea can be wild even under a blue sky.'},
  {id:'on',t:'Keep going west',say:'The swell is getting smaller. On we go, with the trade winds behind us.',mark:{name:'Antigua',lat:17.05,lon:-61.7},begin:(s,G)=>{s.sw=null;if(s.helm!=='route')sail(s,{route:[{lat:17.05,lon:-61.55}]});G.fast()},ok:s=>S.toward(s,{lat:17.05,lon:-61.55}).m<1100*NM,live:s=>ocean(s),help:(s,G)=>{if(s.helm!=='route')sail(s,{route:[{lat:17.05,lon:-61.55}]});G.fast()},done:'More than halfway!'},
  {id:'squall',t:'A squall!',say:'A dark cloud! A quick storm is coming, called a squall. Take in a {reef|reef}, fast!',glow:'reef',begin:(s,G)=>{G.slow();G.day();s.wx={t0:s.t-11000,t1:s.t+30000,kn:31};s.sw={H:4.5}},ok:s=>s.reef>=1,help:s=>{s.reef=1},live:s=>({i:'⛈️',t:'The wind is howling!',n:`Wind ${m0(s.tw?s.tw.kn:0)} knots · waves ${(s.waves||0).toFixed(0)} m`}),done:'Just in time! And the rain filled our water tank.'},
  {id:'last',t:'The last stretch',say:'The squall is gone. Let the full sail out again, and look for land.',mark:{name:'Antigua',lat:17.05,lon:-61.7},glow:'reef',begin:(s,G)=>{s.wx=null;s.sw=null;s.water=Math.min(40,s.water+8);if(s.helm!=='route'||!s.route.length)sail(s,{route:[{lat:17.05,lon:-61.55}]});G.fast()},ok:s=>S.toward(s,{lat:17.05,lon:-61.7}).m<24*NM,live:s=>ocean(s),help:(s,G)=>{s.reef=0;sail(s,{route:[{lat:17.05,lon:-61.55}]});G.fast()},done:s=>`Land ho! ${S.days(s).toFixed(0)} days at sea.`},
  {id:'land',t:'Sail into the harbor',say:'That’s Antigua! Bring her in to the yellow buoy.',begin:(s,G)=>{G.days=S.days(s);landfall(s,G,'Antigua')},...go('Yellow buoy',{x:62,y:352,r:24}),done:'You sailed across an ocean!'}],
 ask:['Why did sailing ships go south before they crossed the Atlantic to America?',['To catch the trade winds','To stay warm','It was the shortest way'],'The {tradewinds|trade winds} blow steadily toward the west. A longer trip with good wind can be a faster trip.']},

{id:'home',icon:'🔄',name:'The Way Home',goal:'Sail back across the Atlantic. Can you go back the way you came?',f:'Winds make a giant circle.',big:1,
 start:{mode:'ocean',lat:17.5,lon:-61.3,h:60,u:2,up:1,crew:true,t:9*3600,t0:9*3600,sky0:40,water:45,helm:'course',want:60,dr:{lat:17.5,lon:-61.3,err:0}},lay:[],view:{yaw:.45,pitch:.13,dist:23,mode:'chase'},
 steps:[
  {id:'try',t:'Try the straight way',say:'Home is to the northeast. Let’s point right at it and see how she goes.',mark:{name:'The Azores',lat:38.5,lon:-28.7},act:['🧭 Point at home',(s,G)=>{s.helm='course';s.want=norm((s.tw||S.windAt(s)).from-8);G.trying=1}],keep:1,ok:(s,G)=>G.trying&&s.u<.8&&Math.abs(wrap(s.want-s.h))<8,live:()=>({i:'🏳️',t:'Flap, flap! The trade winds blow right at us.'}),done:'No good! That’s the no-go zone.'},
  {id:'think',t:'Look at the whole chart',say:'The {tradewinds|trade winds} that pushed us here now push against us. But look farther north: the {westerlies|westerlies} blow from west to east. That’s our ride home!',chart:1,mark:{name:'The Azores',lat:38.5,lon:-28.7},act:['⬆️ Go north first',(s,G)=>{sail(s,{route:[{lat:34.8,lon:-59,r:40*NM},{lat:39,lon:-47,r:80*NM},{lat:38.45,lon:-28.9}]});G.fast()}]},
  {id:'north',t:'Sail north',say:'We cross the trade winds with the wind on our side, and head for the west winds.',mark:{name:'The Azores',lat:38.5,lon:-28.7},ok:s=>s.lat>34,live:s=>ocean(s),help:(s,G)=>{sail(s,{route:[{lat:34.8,lon:-59,r:40*NM},{lat:39,lon:-47,r:80*NM},{lat:38.45,lon:-28.9}]});G.fast()},done:'Feel that? The wind is changing. Now it comes from the west.'},
  {id:'east',t:'Ride the west winds',say:'Now the {westerlies|west winds} push us home, and so does the {gulfstream|Gulf Stream}. Wind AND water, both going our way!',mark:{name:'The Azores',lat:38.5,lon:-28.7},begin:(s,G)=>{G.fast()},ok:s=>S.toward(s,{lat:38.5,lon:-28.7}).m<24*NM,live:s=>ocean(s),help:(s,G)=>{sail(s,{route:[{lat:39,lon:Math.max(-47,s.lon+1),r:80*NM},{lat:38.45,lon:-28.9}]});G.fast()},done:s=>`Land ho! ${S.days(s).toFixed(0)} days at sea.`},
  {id:'loop',t:'The giant circle',say:'Look at the chart. West with the trade winds, north, then east with the west winds. The winds and currents make a giant circle, called a {gyre|gyre}. Sailors rode it for hundreds of years.',chart:1,begin:(s,G)=>{G.slow()},act:['🔄 I see it!',()=>{}]},
  {id:'land',t:'Sail into the harbor',say:'The Azores! Sailors have always stopped here on the way to Europe. Bring her in to the yellow buoy.',begin:(s,G)=>{G.days=S.days(s);landfall(s,G,'the Azores')},...go('Yellow buoy',{x:62,y:352,r:24}),done:'You sailed the whole circle!'}],
 ask:['Why can’t you sail home the same way you came?',['The trade winds would blow against you','The ocean is shut in summer','Boats only turn left'],'Go around with the winds: that’s the {gyre|gyre}.']},

{id:'free',icon:'🗺️',name:'Free Sail',goal:'No steps, no rules. Sail anywhere on Earth!',f:'Tap the chart to pick a place.',free:1,start:{},lay:[HOME,FAR1,FAR2,{kind:'buoy',x:180,y:60,color:'#ffd93d'},{kind:'buoy',x:-60,y:240,color:'#ff7a1f'},{kind:'rocks',x:120,y:260}],view:{yaw:.42,pitch:.14,dist:22,mode:'chase'},
 steps:[{id:'free',t:'Sail anywhere',say:'The sea is yours! Open the chart and tap a place to sail to.',ok:()=>false}],ask:null}
];
function G_day(s){const h=((s.t+s.lon*240)/3600%24+24)%24;return h>5&&h<19.8}
function hour(s){const h=((12-s.lon/15)%24+24)%24,a=Math.floor(h),m=Math.round((h-a)*2)*30;return m===60||m===0?`${m===60?a-11:a-12} o’clock`:`${a-12}:${String(m).padStart(2,'0')}`}
function ocean(s){const w=s.tw||{kn:0,from:0},a=Math.abs(s.lat),z=w.kn<6?'Hardly any wind here. We just wait and float.':a<26&&a>6?'The trade winds blow day and night.':a>33?'The west winds push us along.':'Between the wind belts, the wind keeps changing.';return{i:w.kn<6?'😴':'⛵',t:z,n:`Day ${Math.floor(S.days(s))+1} · waves ${(s.waves||0).toFixed(1)} m · water for ${Math.max(0,Math.floor(s.water))} days`}}
WORDS.anchor=['Anchor','A heavy metal hook on a chain. It grabs the sea floor and holds the boat still.','a heavy hook that holds a boat still'];

const PLACES=[['Canary Islands',28.1,-15.6],['Antigua',17.08,-61.8],['Bermuda',32.31,-64.75],['The Azores',38.55,-28.7],['New York',40.6,-73.9],['Lisbon',38.7,-9.3],['Cape Town',-33.9,18.4],['Rio',-22.9,-43.2],['Iceland',64.1,-22],['Hawaii',21.3,-157.9],['Tahiti',-17.6,-149.5],['Sydney',-33.85,151.3],['Tokyo',35.4,139.8],['Panama',9.3,-79.9],['Cape Horn',-55.98,-67.3],['Galápagos',-.8,-90.5],['San Francisco',37.8,-122.6],['Mumbai',18.9,72.8],['New Zealand',-41.3,174.8],['Perth',-32,115.7],['Madagascar',-18.1,49.4],['Chile',-33,-71.6],['Alaska',57.8,-152.4],['Falkland Islands',-51.7,-57.8],['Ireland',51.8,-8.3],['Senegal',14.7,-17.4],['Philippines',14.4,120.6],['Portland',43.6,-70.1]];
const WEATHER=[['☀️ Fair weather',{}],['🌊 Giant swells',{sw:{H:6.5}}],['⛈️ Stormy',{storm:1}]];
const LAUNCH=[['🏝️ Home harbor',null],['🌍 Atlantic Ocean',{lat:24,lon:-30}],['🌺 Hawaii',{lat:20.5,lon:-158.6}],['🦘 Sydney',{lat:-34,lon:151.9}],['🐧 Cape Horn',{lat:-56.8,lon:-67.5}]];

// ---------- Sailor's School ----------
const LEVELS=[
 {id:'deck',icon:'⚓',name:'Deckhand',about:'The parts of a boat and how sails work',words:['bow','stern','port','starboard','mast','boom','sheet','trim','luff','rudder','keel','nogo','tack','jibe','beamreach','running'],ask:[
  ['The sail is flapping. What should you do first?',['Pull the sail in','Let the sail out more','Take the sail down'],'A flapping sail is out too far.','luff'],
  ['You face the front of the boat. Which side is port?',['Left','Right','Behind you'],'Port and left both have four letters.','port'],
  ['The wind is from the south. Which way can’t you sail?',['South','North','West'],'You can’t sail straight at the wind.','nogo'],
  ['You want to go straight upwind. What do you do?',['Zigzag','Go straight','Go backward'],'Tack back and forth to climb upwind.','tack'],
  ['Which way should the sail be when the wind is behind you?',['Let far out','Pulled in tight','Taken down'],'Open it like a door to catch the most wind.','running']]},
 {id:'nav',icon:'🧭',name:'Navigator',about:'Compass, chart, stars and finding your place',words:['compass','chart','heading','bearing','buoy','lighthouse','current','drift','leeway','fix','latitude','longitude','equator','polaris','dipper','sextant','knot','nauticalmile'],ask:[
  ['Which compass number is west?',['270°','90°','180°'],'North 0, east 90, south 180, west 270.','compass'],
  ['The North Star is right on the edge of the sea. Where are you?',['At the Equator','At the North Pole','In London'],'Its height is your latitude, and 0° is the Equator.','polaris'],
  ['You sail 5 knots for 2 hours. How far do you go?',['10 sea miles','7 sea miles','3 sea miles'],'5 + 5 = 10. One knot is one sea mile each hour.','knot'],
  ['You point north, but you move northeast. What is pushing you?',['A current from the west','A current from the east','Nothing'],'Water that flows from west to east carries you east.','current'],
  ['Two bearing lines cross on your chart. What is that spot?',['Where you are','Where the wind starts','The North Pole'],'That’s a fix.','fix']]},
 {id:'ocean',icon:'🌍',name:'Ocean Captain',about:'Big winds, big currents and storms',adv:1,words:['tradewinds','westerlies','doldrums','gyre','gulfstream','deadreckoning','chronometer','gps','swell','barometer','beaufort','reef','heel','lift','closehauled'],ask:[
  ['Which winds push you west near the Equator?',['The trade winds','The westerlies','The doldrums'],'Trade winds blow toward the west.','tradewinds'],
  ['It’s noon here, and your sea clock says 3 o’clock in London. How far west are you?',['45°','3°','180°'],'3 hours × 15° = 45°.','chronometer'],
  ['The barometer is falling fast. What may be coming?',['A storm','A calm, sunny day','Land'],'Falling air pressure warns of a storm.','barometer'],
  ['How many GPS satellites must you hear to know your place?',['At least four','Just one','A hundred'],'That’s why there are more than 24 of them up there.','gps'],
  ['Which wind is stronger, Beaufort 3 or Beaufort 8?',['Beaufort 8','Beaufort 3','They are the same'],'The scale goes up to 12, a hurricane.','beaufort'],
  ['There’s hardly any wind, but giant smooth waves roll by. What made them?',['A storm far away','A big fish','The Moon rising'],'Swell can cross a whole ocean.','swell']]}
];
const NEAR={port:['starboard'],starboard:['port'],tack:['jibe'],jibe:['tack'],current:['drift'],drift:['leeway','current'],leeway:['drift'],polaris:['dipper'],dipper:['polaris'],heading:['bearing'],bearing:['heading'],trim:['sheet'],sheet:['trim'],closehauled:['nogo'],nogo:['closehauled'],gps:['fix'],gyre:['gulfstream'],gulfstream:['gyre'],doldrums:['tradewinds'],knot:['nauticalmile'],nauticalmile:['knot'],reef:['trim'],sextant:['polaris'],longitude:['latitude'],latitude:['longitude'],deadreckoning:['fix'],equator:['latitude']}; // too alike to be fair wrong answers
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length;i-->1;){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},cap=t=>t[0].toUpperCase()+t.slice(1);
const COUNT=10,PASS=8;
function makeTest(l,missed=[],r=Math.random){const first=w=>missed.includes(w)?0:1,out=[],used={};
 for(const a of shuffle(l.ask,r).sort((a,b)=>first(a[3])-first(b[3])).slice(0,4)){used[a[3]]=1;out.push({q:a[0],opts:shuffle(a[1],r),a:a[1][0],why:a[2],w:a[3]})}
 let flip=r()<.5;for(const w of shuffle(l.words,r).sort((a,b)=>(used[a]?1:0)-(used[b]?1:0)||first(a)-first(b))){if(out.length>=COUNT)break;const o=shuffle(l.words.filter(x=>x!==w&&!(NEAR[w]||[]).includes(x)&&!(NEAR[x]||[]).includes(w)),r).slice(0,2);
  out.push(flip?{q:`Which word means “${WORDS[w][2]}”?`,opts:shuffle([w,...o],r).map(x=>WORDS[x][0]),a:WORDS[w][0],why:WORDS[w][1],w}:{q:`What does “${WORDS[w][0]}” mean?`,opts:shuffle([w,...o],r).map(x=>cap(WORDS[x][2])),a:cap(WORDS[w][2]),why:WORDS[w][1],w});flip=!flip}
 return shuffle(out,r)}
const api={landfall,WORDS,MISSIONS:M,LAYOUTS:{harbor:HARBOR.list,beach:BEACH,...Object.fromEntries(['ice','tundra','pine','desert','jungle'].map(k=>[k,BEACH.map(o=>o.r?{...o,land:k}:o)]))},PLACES,LAUNCH,WEATHER,LEVELS,COUNT,PASS,makeTest,far,ocean,cap,shuffle};
if(typeof module!=='undefined')module.exports=api;else root.SEALOG=api;
})(typeof window!=='undefined'?window:globalThis);
