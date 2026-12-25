// The South Portland shore: Fort Preble at Spring Point, Willard Beach, and the fishing shacks on Fisherman's Point.
// The zigzag of the granite walls is traced from the air. Waves are pulling them apart, so they are built here stone by stone, to remember them.
// Ocean Lab and Sky Lab draw this shore as it is today (with the last three shacks, which a storm took in January 2024). The Fort Time Machine (shore-world.js) builds every age of it.
(()=>{
'use strict';
const C=SEAWORLD.city,T=THREE,P0=PORTLAND,{E,rise,rnd}=P0,{box,cyl,ball,beam,slab,lathe,spike,wall,dome,put}=C.shapes,paint=(g,c)=>SEAWORLD.kit.paint(g,c),D=Math.PI/180,mix=(a,b,t)=>a+(b-a)*t;

// a tiny bump in the map's shoreline that isn't really there
for(const p of P0.LAND){const [a,b]=[E(2721,2065),E(2735,2079)];for(let i=p.length-1;i>=0;i--)if(p.length>60&&p[i][0]>a[0]&&p[i][0]<b[0]&&p[i][1]<a[1]&&p[i][1]>b[1])p.splice(i,1)}

// ---------- The granite walls ----------
// five straight walls with nineteen rooms for cannons. n: how many gun windows
const PT=[[2747,1982],[2758,1985],[2763,1998],[2748,2013],[2757.5,2041],[2745,2053]],FACE=[2,3,4,7,3].map((n,i)=>({a:PT[i],b:PT[i+1],n})),TOP=8.2,LOW=-1.4,ROW=1.2,THICK=1.9;
const STONE=['#cbc5ba','#d8d3c8','#bdb6aa','#c6c0b8','#e0dbd0','#b3aca2'];
// one wall in its own space: x runs along it, z points to the sea. Gives the blocks one by one: [long, high, thick, x, y, color]
const face=f=>{const[u0,v0]=E(...f.a),[u1,v1]=E(...f.b),L=Math.hypot(u1-u0,v1-v0);return{...f,L,u:(u0+u1)/2,v:(v0+v1)/2,turn:180-Math.atan2(v1-v0,u1-u0)/D,gun:Array.from({length:f.n},(_,i)=>(-.5+(i+.5)/f.n)*L)}};
const FACES=FACE.map(face),GY=2.6,GH=2.4,GW=1.7;
// which blocks the sea has knocked down: always from the top rows, most of them near the corners
let cache=null;const stones=()=>{if(cache)return cache;const r=rnd(1808),stay=[],loose=[],rows=Math.round((TOP-LOW)/ROW);FACES.forEach((f,k)=>{for(let j=0;j<rows;j++){const y=LOW+j*ROW;let x=-f.L/2-(j%2?.5:0);while(x<f.L/2-.05){let l=2+r()*1.5;if(f.L/2+(j%2?0:.5)-(x+l)<1.2)l=f.L/2+(j%2?0:.5)-x;const parts=[[x,x+l]];for(const g of f.gun)for(const p of parts.slice()){if(y+ROW>GY+.05&&y<GY+GH-.05&&p[1]>g-GW/2&&p[0]<g+GW/2){parts.splice(parts.indexOf(p),1);if(g-GW/2-p[0]>.15)parts.push([p[0],g-GW/2]);if(p[1]-g-GW/2>.15)parts.push([g+GW/2,p[1]])}}
  for(const[a,b]of parts){const c=STONE[Math.floor(r()*STONE.length)],B={k,l:b-a-.09,h:ROW-.08,d:THICK+(r()-.5)*.16,x:(a+b)/2,y:y+ROW/2,z:0,c},edge=Math.min(Math.abs(B.x+f.L/2),Math.abs(B.x-f.L/2))/f.L,fall=j===rows-1?.42+(edge<.2?.25:0):j===rows-2&&loose.some(q=>q.k===k&&q.y>B.y&&Math.abs(q.x-B.x)<1.3)?.45:0;(r()<fall&&b-a>1?loose:stay).push(B)}x+=l}}});
 // where each fallen one lies now: in a heap on the rocks at the foot of the wall
 loose.forEach((q,i)=>{const f=FACES[q.k];q.i=i;q.down={x:Math.max(-f.L/2+1,Math.min(f.L/2-1,q.x+(r()-.5)*4)),y:.2+r()*.7,z:THICK/2+1.6+r()*3.4,rx:(r()-.5)*.8,ry:r()*3,rz:(r()-.5)*.7}});return cache={stay,loose}};
const block=q=>box(q.l,q.h,q.d,q.x,q.y,q.z,q.c),seat=(L,f)=>put(L,f.u,f.v,0,f.turn);
// everything behind the stones: the gun rooms with their arches, dark windows with rusty iron doors, and grass on top
const rooms=(f,o={})=>{const p=[],w=f.L/f.n,rust='#9c4a2c',deep=6.4;for(const g of f.gun){p.push(box(GW+.1,GH+.1,.3,g,GY+GH/2,.15,'#2c2530'),box(GW*.44,GH*.92,.12,g-GW*.27,GY+GH/2,.55,rust),box(GW*.40,GH*.92,.12,g+GW*.28,GY+GH/2,.5,'#b05a34'),box(GW*.9,.16,.1,g,GY+GH*.5,.66,'#5f2f22'),box(GW+.8,.42,THICK+.36,g,GY+GH+.12,0,'#e3ded3'),box(GW+.7,.36,THICK+.3,g,GY-.1,0,'#d2ccc0'));
  if(!o.fresh){const r=rnd(Math.round(g*31+f.L*7));p.push(paint(new T.BoxGeometry(GW*(.4+r()*.5),1.7+r()*1.2,.05).translate(g+(r()-.5)*.6,GY-1.3,THICK/2+.10),'#b9764f'),paint(new T.BoxGeometry(.3,1.1,.05).translate(g+GW*.4,GY-1,THICK/2+.12),'#a85f3c'))}}
 // the inside: a row of open arches, one for each room, with a wall between every two
 p.push(wall(f.L,TOP-2.6,.9,f.gun.map(g=>[g,0,Math.min(3.4,w-1),4.2]),'#b7b0a5').translate(0,2.2,-deep));for(let i=0;i<=f.n;i++)p.push(box(.8,TOP-3,deep-1,-f.L/2+i*w,2.2+(TOP-3)/2,-deep/2-.2,'#a9a297'));p.push(box(f.L,.7,deep-.6,0,TOP-1.4,-deep/2-.3,'#aaa39a'));return p};
// moss and grass where the roof of the gun rooms used to be planned
const turf=f=>[box(f.L-.6,.5,5.2,0,TOP-.85,-3.9,'#86a65c')];

// a whole wall, for the labs that need no moving parts
const today=()=>{const{stay,loose}=stones(),o=[];FACES.forEach((f,k)=>o.push(...seat([...stay.filter(q=>q.k===k).map(block),...rooms(f),...turf(f)],f),...seat(loose.filter(q=>q.k===k).map(q=>fallen(q)),f)));return o};
const fallen=q=>{const e=q.down;return paint(new T.BoxGeometry(q.l,q.h,q.d).rotateX(e.rx).rotateZ(e.rz).rotateY(e.ry).translate(e.x,e.y,e.z),q.c)};
// the ground inside the walls. Without it the walls would stand in the sea
const YARD=[[2747,1982],[2758,1985],[2763,1998],[2748,2013],[2757.5,2041],[2745,2053],[2730,2064],[2722,2050],[2730,2016],[2720,1994],[2724,1982]];
// green hills of earth that kept the powder safe, with a stone door
const MOUND=[[2726,2012,15,8,5.2,-30],[2700,2016,19,11,6.4,12],[2727,2036,11,8,4.4,60]];
const mound=(w,d,h,door=1)=>[paint(new T.SphereGeometry(1,14,7,0,6.2832,0,Math.PI/2).scale(w,h,d),(x,y)=>y>h*.72?SEAWORLD.kit.col('#9dbb68'):SEAWORLD.kit.col('#86a65c')),...(door?[box(5,3.4,2.4,0,1.5,d*.80,'#c9c3b8'),box(1.7,2.3,2.5,0,1.2,d*.83,'#4a4650')]:[])];

// ---------- Willard Beach ----------
// the edge of the grass, from the fort down to the point, and how wide the sand is there
const EDGE=[[2714,2084,3],[2699,2108,7],[2684,2140,10],[2677,2165,12],[2680,2197,12],[2664,2222,14],[2655,2260,17],[2641,2284,19],[2643,2340,20],[2645,2405,21],[2645,2425,22],[2653,2440,22],[2682,2484,23],[2716,2525,21],[2742,2533,16],[2755,2531,9],[2770,2514,4]];
const beach=()=>{const n=EDGE.length,N=EDGE.map((p,i)=>{const a=EDGE[Math.max(0,i-1)],b=EDGE[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/l,-(b[0]-a[0])/l]}),V=[],K=6,cut=[[-9,h=>h+.22],[-1,h=>Math.min(h,2.4)+.16],[.22,()=>1.9],[.62,()=>.85],[1.05,()=>-.5],[1.4,()=>-1.8]];
 const at=(i,t,j)=>{const g=k=>mix(EDGE[i][k],EDGE[i+1][k],t),nx=mix(N[i][0],N[i+1][0],t),ny=mix(N[i][1],N[i+1][1],t),w=g(2)*(1+.10*Math.sin((i+t)*2.3)),[o,f]=cut[j],d=j<2?o*Math.min(1,g(2)/14):o*w,x=g(0)+nx*d,y=g(1)+ny*d,[u,v]=E(x,y);return[u,f(rise(...E(g(0)-nx*10,g(1)-ny*10))),-v]};
 for(let i=0;i<n-1;i++)for(let k=0;k<K;k++)for(let j=0;j<cut.length-1;j++){const a=at(i,k/K,j),b=at(i,(k+1)/K,j),c=at(i,k/K,j+1),d=at(i,(k+1)/K,j+1);V.push(...a,...c,...b,...b,...c,...d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let q=0;q<3;q++){const t=p[i+3+q];p[i+3+q]=p[i+6+q];p[i+6+q]=t}g.computeVertexNormals()}const c=SEAWORLD.kit.col,dry=c('#f0e0b4'),mid=c('#e6d09a'),wet=c('#c9ae78');return[paint(g,(x,y)=>y<.55?wet:y<1.7?mid:dry)]};

// ---------- Fisherman's Point ----------
// gray ledges that tip toward the sea, all along the point
const LEDGE=[[2763,2515],[2772,2510],[2781,2506],[2789,2501],[2797,2497],[2803,2499],[2801,2509],[2795,2519],[2793,2531],[2799,2543],[2807,2553],[2811,2566],[2813,2582],[2817,2596]];
const ledges=()=>{const r=rnd(77),o=[],c=['#b3aba0','#c2b9ab','#a49c94','#cdc4b5','#9d948f'];LEDGE.forEach(([x,y],i)=>{for(let k=0;k<7;k++){const[u,v]=E(x+(r()-.5)*11,y+(r()-.5)*9),s=1.8+r()*2.6;o.push(paint(new T.DodecahedronGeometry(1,0).scale(s*1.7,s*(.26+r()*.2),s*.9).rotateZ(.10+r()*.14).rotateY(.7+r()*.5).translate(u,.5+r()*1.4,-v),c[Math.floor(r()*5)]))}});return o};
// where the shacks stood, in a row along the edge of the rocks, with their backs to the grass and their feet on posts. a, b: the years
const FLOOR=1.2,ROWX=i=>[mix(2771,2798,i/9),mix(2512.5,2497.5,i/9)],TURNS=29;
const HUTS=[{w:4.6,d:5.2,h:3.2,c:'#8f8375',b:1931},{w:4.2,d:5,h:3,c:'#7d7268',b:1945},{w:5,d:5.6,h:3.3,c:'#a08f78',b:1978.1},{w:4.4,d:5.2,h:3.1,c:'#6f655e',b:1938},{w:4.8,d:5.2,h:3.2,c:'#94867a',b:1945},{w:4.4,d:5,h:3,c:'#83786c',b:1978.1},{w:4.6,d:5.4,h:3.2,c:'#9a8b78',b:1926},{w:4.7,d:5.8,h:3.4,c:'#8b8072',b:2024.04,last:'#e6d684'},{w:4.0,d:5.2,h:3.0,c:'#7a7067',b:2024.04,last:'#f1efe6'},{w:4.0,d:5.2,h:3.0,c:'#8d8072',b:2024.04,last:'#f1efe6'}];
const gable=(w,d,h,y,c,over=.35)=>{const W=w/2+over,Z=d/2+over,P=[[-W,y,Z],[0,y+h,Z],[W,y,Z],[-W,y,-Z],[0,y+h,-Z],[W,y,-Z]],t=.22,U=P.map(p=>[p[0],p[1]+t,p[2]]),V=[],q=(a,b,e,f)=>V.push(...a,...b,...e,...a,...e,...f);q(U[0],U[2+0],U[1],U[1]);V.length=0;q(U[0],U[1],U[4],U[3]);q(U[1],U[2],U[5],U[4]);V.push(...U[0],...U[2],...U[1],...U[3],...U[4],...U[5]);q(P[0],P[3],P[4],P[1]);q(P[1],P[4],P[5],P[2]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));for(let i=0;i<V.length;i+=9){}g.computeVertexNormals();return paint(g,c)};
// the pointed top of a wall, under the roof
const peak=(w,d,h,y,c)=>paint(new T.CylinderGeometry(1,1,d,3).rotateX(Math.PI/2).rotateZ(Math.PI).scale(w/1.732,h/1.5,1).translate(0,y+h/3,0),c);
// one shack. z points to the water. o: new: painted and shingled, like the last three. open: the doors stand open
const shack=(q,o={})=>{const{w,d,h}=q,c=o.new?q.last||'#e9e2cf':q.c,y=2.6,r=rnd(Math.round(w*100+h*10+d)),dk=o.new?'#d8c56e':'#5d5249',rh=w*.52,p=[box(w,h,d,0,y+h/2,0,c),peak(w,d-.04,rh,y+h,c),gable(w,d,rh+.12,y+h-.05,o.new?'#4a4750':'#5f554e'),box(w+.5,.3,d+.4,0,y-.05,0,'#6e5f50')];
 for(const x of[-w/2+.3,0,w/2-.3])for(const z of[d/2-.2,0])p.push(cyl(.17,.2,4.4,x,y-2.2,z,'#7d6d5c',6));p.push(beam([-w/2+.3,y-.3,d/2-.2],[w/2-.3,y-2.3,d/2-.2],.14,'#7d6d5c'));
 // boards on the sides, and a door that faces the water
 const n=Math.round(h/.55);for(let i=1;i<n;i++)for(const s of[-1,1])p.push(box(.06,.07,d,s*(w/2+.02),y+i*h/n,0,dk),box(w,.07,.06,0,y+i*h/n,s*(d/2+.02),dk));
 if(o.open){p.push(box(w*.44,h*.78,.1,-w*.12,y+h*.40,d/2+.04,'#2c2530'),box(.12,h*.76,w*.34,-w*.12-w*.23,y+h*.40,d/2+w*.17,dk),box(.12,h*.76,w*.34,-w*.12+w*.23,y+h*.40,d/2+w*.17,dk))}else p.push(box(w*.36,h*.74,.12,-w*.14,y+h*.38,d/2+.06,o.new?'#cfd8a0':'#6b5d51'));
 p.push(box(.9,.9,.12,w*.27,y+h*.58,d/2+.06,'#f4f1ea'),box(.68,.68,.14,w*.27,y+h*.58,d/2+.08,'#3f5570'),box(.9,.9,.1,w*.12,y+h*.55,-d/2-.05,'#f4f1ea'));if(r()<.5||q.last==='#e6d684')p.push(box(.6,1.5,.6,w*.22,y+h+rh*.86,-d*.18,'#a4553f'));return p};
// what a fisherman keeps by his door: traps made of wood, buoys, rope and barrels
const trap=(x,y,z,t=0)=>[...[-.62,0,.62].map(k=>paint(new T.TorusGeometry(.42,.045,4,8,Math.PI).rotateY(Math.PI/2).translate(k,.05,0),'#8f7148')),...[0,.36,.72,1.08,1.44].map(a=>{const A=a/1.44*Math.PI;return box(1.36,.05,.10,0,.05+Math.sin(A)*.43,Math.cos(A)*.43,'#b08c5a')}),box(1.36,.08,.86,0,.04,0,'#8f7148'),...[-.63,.63].map(k=>paint(new T.CircleGeometry(.40,8,0,Math.PI).rotateY(Math.PI/2).translate(k,.06,0),'#5a6a58'))].map(g=>g.rotateY(t).translate(x,y,z));
const buoy=(x,y,z,c,c2)=>[cyl(.16,.16,.42,x,y,z,c,8),paint(new T.ConeGeometry(.16,.26,8).translate(x,y+.33,z),c2),cyl(.035,.035,1,x,y-.1,z,'#b98a5a',4),paint(new T.ConeGeometry(.16,.2,8).rotateX(Math.PI).translate(x,y-.31,z),c2)];
const gear=(s=1)=>{const r=rnd(s*13),o=[];for(let i=0;i<4;i++)o.push(...trap(-1+(i%2)*1.5,2.1+Math.floor(i/2)*.56,.2,r()*.2));o.push(lathe([[0,0],[.36,0],[.46,.5],[.36,1],[0,1]],1.9,2.1,.3,'#a87445',10),paint(new T.TorusGeometry(.42,.12,5,12).rotateX(Math.PI/2).translate(-2.6,2.25,.5),'#c9a86a'),paint(new T.TorusGeometry(.40,.12,5,12).rotateX(Math.PI/2).translate(-2.6,2.45,.5),'#d9bb7f'));return o};

// Spring Point's new neighbors for the labs of today
PORTLAND.south={PT,FACES,TOP,THICK,GY,GH,GW,stones,block,seat,rooms,turf,today,YARD,MOUND,mound,EDGE,beach,LEDGE,ledges,HUTS,ROWX,TURNS,FLOOR,shack,trap,buoy,gear,gable,peak};
// buildings on the map that are really the old fort's magazines
const AWAY=[[2724,2001,6],[2742,2026,6],[2708,2010,8]];
P0.drawSouth=S=>{if(P0.past)return;for(const k of['box','gable'])S[k]=S[k].filter(b=>!AWAY.some(([x,y,r])=>{const[u,v]=E(x,y);return Math.hypot(b.u-u,b.v-v)<r}));const clear=(x,y,r)=>P0.CLEAR.push([...E(x,y),r]);
 S.art.push(...today(),...beach(),...ledges());for(const[x,y,w,d,h,t]of MOUND){const[u,v]=E(x,y);S.art.push(...put(mound(w*.62,d*.7,h),u,v,2,t));clear(x,y,w*.7)}for(const[x,y]of[[2742,1994],[2738,2034],[2750,2000]])clear(x,y,16);for(let i=2;i<EDGE.length;i++)clear(EDGE[i][0]+4,EDGE[i][1],14);
 HUTS.forEach((q,i)=>{if(!q.last)return;const[x,y]=ROWX(i),[u,v]=E(x,y);S.art.push(...put(shack(q,{new:1}),u,v,FLOOR,-TURNS+180))});clear(2784,2505,14)};
// two more places to find by boat, right after the lighthouse
P0.HUNT.splice(1,0,{id:'fort',icon:'🧱',n:'Fort Preble',at:E(2838,2050),near:95,f:'These giant stone walls are about 160 years old. The sea is slowly pulling them apart.'},{id:'willard',icon:'🏖️',n:'Willard Beach',at:E(2768,2420),near:95,f:'Do you see the little shacks? A storm took the real ones in 2024. Here, they still stand!'});
// the side of the harbor he is closest to, for the way into the time machine
P0.timeSide=(u,v)=>{const d=l=>Math.min(...P0.HUNT.filter(h=>l.includes(h.id)).map(h=>Math.hypot(h.at[0]-u,h.at[1]-v)));return d(['fort','willard','spring'])<d(['main','fish','bridge'])?'shore':'harbor'};
P0.nearFort=(u,v)=>P0.HUNT.some(h=>(h.id==='fort'||h.id==='willard')&&Math.hypot(h.at[0]-u,h.at[1]-v)<h.near+10);
})();
