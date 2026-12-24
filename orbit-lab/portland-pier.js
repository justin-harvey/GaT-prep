// The Fish Pier in Portland: the auction house, the ice house, the research institute next door, and the fishing boat Blueberry.
// Ocean Lab and Sky Lab show them from the water. pier.html is where he ties up and steps aboard.
(()=>{
'use strict';
const C=SEAWORLD.city,T=THREE,P0=PORTLAND,{E}=P0,{box,cyl,ball,beam,slab,wall,put}=C.shapes,R=Math.PI/180,paint=(g,c)=>SEAWORLD.kit.paint(g,c);
// the edge of the pier that faces the open slip. t: meters along it toward the harbor. off: meters out over the water
const EDGE=[1390,1872],DIR=[.743,.669],along=(t,off=0)=>[EDGE[0]+DIR[0]*t-DIR[1]*off,EDGE[1]+DIR[1]*t+DIR[0]*off],TURN=42,HEAD=132;
const F=P0.FISH={NAME:'The Fish Pier',HEAD,along,spot:E(...along(66,9.5)),wait:E(...along(68,27)),near:78,LAB:[1306,1863],boat:[-1.3,32],LABTURN:107.7};

// ---------- The Blueberry: a 72-foot dragger, drawn at the size of the heroes. Bow toward -z, middle at [0, 0], water at y 0 ----------
const BLUE='#3a55b0',TRIM='#ffffff',DECK=1.55,RAIL=2.55;
// half as wide as she is, at each spot along her length
const W2=z=>{const s=(z+11.5)/23;return 3.35*(s<.42?Math.pow(Math.sin(Math.PI/2*Math.min(1,s/.42)),.72):1-.10*Math.pow((s-.42)/.58,2))},SHEER=z=>1.45*Math.pow(Math.max(0,(-z-1)/10.5),1.8)+.25*Math.pow(Math.max(0,(z-2)/9.5),2);
F.W2=W2;F.DECK=DECK;
// a surface between two edges, from bow to stern
function strip(a,b,c,z0=-11.5,z1=11.5,n=26,flip=false){const v=[];for(let i=0;i<n;i++){const p=z0+(z1-z0)*i/n,q=z0+(z1-z0)*(i+1)/n,A=a(p),B=b(p),X=a(q),Y=b(q);const t=flip?[A,B,Y,A,Y,X]:[A,Y,B,A,X,Y];for(const k of t)v.push(...k)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return paint(g,c)}
F.hull=()=>{const p=[],top=z=>RAIL+SHEER(z),lean=z=>1-.10*(1-(z+11.5)/23);for(const k of[-1,1]){const f=k>0,at=(m,y)=>z=>[k*W2(z)*m*(y<1?lean(z)*.94:1),y===9?top(z):y===8?top(z)-.55:y,z-(y<1?-.9*Math.max(0,(-z-6)/5.5):0)];
  p.push(strip(at(.62,-1.1),at(.93,.05),'#8e2f36',-11.5,11.5,26,f),strip(at(.93,.05),at(.95,.40),'#23264a',-11.5,11.5,26,f),strip(at(.95,.40),at(1,8),BLUE,-11.5,11.5,26,f),strip(at(1,8),at(1.012,9),TRIM,-11.5,11.5,26,f),strip(at(1.012,9),at(.93,9),'#d8a35e',-11.5,11.5,26,!f),strip(at(.93,9),z=>[k*W2(z)*.93,z<-6?DECK+.95+SHEER(z)*.75:DECK,z],'#e9e6df',-11.3,11.5,40,!f));
  for(let i=0;i<8;i++){const z=-1+i*1.6;p.push(box(.12,.95,.16,k*(W2(z)*.93-.08),DECK+.45,z,'#cfcac0'))}
  for(const z of[4.4,7.2])p.push(box(.06,.26,.7,k*W2(z)*1.0,DECK+.14,z,'#23264a'))}
 // the stern, the deck and the raised bow
 const w=W2(11.5);p.push(strip(z=>[-w*.95+(z+1)/2*w*1.9,.05,11.5],z=>[-w+(z+1)/2*w*2,RAIL+SHEER(11.5),11.52],BLUE,-1,1,1,false),box(w*2*.98,.16,.3,0,RAIL+SHEER(11.5),11.4,'#d8a35e'),box(w*2*.98,.5,.10,0,RAIL+SHEER(11.5)-.32,11.56,TRIM));
 p.push(strip(z=>[-W2(z)*.95,DECK,z],z=>[W2(z)*.95,DECK,z],'#8fa39c',-7,11.5,22,false),strip(z=>[-W2(z)*.96,DECK+1.0+SHEER(z)*.75,z],z=>[W2(z)*.96,DECK+1.0+SHEER(z)*.75,z],'#9db0a8',-11.4,-6.1,10,false),box(W2(-6.1)*1.9,1.7,.14,0,DECK+.7,-6.1,'#e9e6df'));
 return p};
// the wheelhouse has real windows, so he can look out from inside
F.house=()=>{const y=DECK,c='#fbfaf5',p=[],z0=-5.7,z1=-1.2,w=4.3,h=5.6,d=z1-z0,win=[[-1.42,3.35,1.05,1.15,0],[0,3.35,1.25,1.15,0],[1.42,3.35,1.05,1.15,0]];
 p.push(wall(w,h,.16,win,c).translate(0,y,z0),wall(d,h,.16,[[-1.3,3.35,1.1,1.15,0],[.35,3.35,1.1,1.15,0]],c).rotateY(Math.PI/2).translate(-w/2,y,(z0+z1)/2),wall(d,h,.16,[[-1.3,3.35,1.1,1.15,0],[.35,3.35,1.1,1.15,0]],c).rotateY(Math.PI/2).translate(w/2-.16,y,(z0+z1)/2),wall(w,h,.16,[[.95,.12,1.15,2.3,0],[-.9,3.5,1.5,1.0,0]],c).translate(0,y,z1-.16));
 p.push(box(w+.7,.18,d+.9,0,y+h+.05,(z0+z1)/2-.1,BLUE),box(w+.5,.12,d+.7,0,y+h+.18,(z0+z1)/2-.1,'#ffffff'),box(w-.2,.12,d-.2,0,y+2.35,(z0+z1)/2,'#b98a5a'),box(w+.06,.22,d+.06,0,y+2.75,(z0+z1)/2,BLUE));
 p.push(box(.9,2.2,.10,1.62,y+1.2,z1+.55,'#d8a35e')); // the open door
 for(const k of[-1,1])p.push(cyl(.14,.14,.5,k*1.7,y+h+.45,z0+.4,k<0?'#e63946':'#3f9f57',10),box(.34,.34,.34,k*2.35,y+4.1,-2.2,'#ffd23f'));
 return p};
// mast, boom, gallows and rails: everything that stays still
F.gear=()=>{const y=DECK,p=[cyl(.17,.24,9.6,0,y+4.8,-.75,'#ffd23f',12),beam([0,y+3.2,-.7],[0,y+7.5,6.3],.26,'#ffd23f'),beam([0,y+9.4,-.75],[0,y+7.5,6.3],.05,'#4b4a5a'),beam([0,y+9.4,-.75],[0,y+3.4,-10.9],.05,'#4b4a5a'),beam([0,y+9.4,-.75],[-3,y+1.4,3],.05,'#4b4a5a'),beam([0,y+9.4,-.75],[3,y+1.4,3],.05,'#4b4a5a'),box(.9,.10,.10,0,y+8.4,-.75,'#ffffff'),ball(.17,0,y+9.7,-.75,'#fff3a8')];
 for(const k of[-1,1]){const x=k*2.55;p.push(beam([x,y,9.7],[x,y+3.5,9.7],.30,'#ffd23f'),beam([x,y,10.9],[x,y+3.5,10.9],.30,'#ffd23f'),beam([x,y+3.5,9.5],[x,y+3.5,11.1],.34,'#ffd23f'),cyl(.30,.30,.14,x+k*.05,y+3.15,10.3,'#4b4a5a',14).rotateZ(0))}p.push(beam([-2.55,y+3.5,10.3],[2.55,y+3.5,10.3],.26,'#ffd23f'));
 // bow: windlass, anchor and rails
 p.push(cyl(.32,.32,1.3,0,0,0,'#4b4a5a',12).rotateZ(Math.PI/2).translate(0,y+2.0,-8.0),box(1.6,.5,.5,0,y+1.6,-8.0,'#ffd23f'),beam([0,y+2.5,-10.9],[0,y+3.2,-12.0],.22,'#4b4a5a'),beam([-.5,y+1.1,-12.0],[.5,y+1.1,-12.0],.14,'#4b4a5a'),beam([0,y+2.9,-11.95],[0,y+1.1,-12.0],.12,'#4b4a5a'));
 let was=null;for(let i=0;i<=14;i++){const a=i/14*2-1,z=-6.4-4.9*(1-a*a),x=W2(z)*.97*Math.sign(a||1)*(Math.abs(a)<.08?0:1),q=[x,y+1.0+SHEER(z)*.75,z],t=[x,q[1]+1.15,z];p.push(beam(q,t,.07,'#ffffff'));if(was)p.push(beam(was,t,.07,'#ffffff'));was=t}
 return p};
// a net wound on its drum, the doors and the winch, for the view from far away
F.still=()=>[cyl(1.05,1.05,2.9,0,0,0,'#3f9f7a',18).rotateZ(Math.PI/2).translate(0,DECK+1.5,8.6),...[-1.55,1.55].map(x=>cyl(1.35,1.35,.14,0,0,0,'#ffd23f',18).rotateZ(Math.PI/2).translate(x,DECK+1.5,8.6)),...[-1,1].map(k=>box(.16,1.5,2.1,k*2.95,DECK+1.9,10.3,'#c8643a')),cyl(.6,.6,1,-.9,0,0,'#6b6878',14).rotateZ(Math.PI/2).translate(-1.3,DECK+.8,.9),cyl(.6,.6,1,0,0,0,'#6b6878',14).rotateZ(Math.PI/2).translate(1.0,DECK+.8,.9)];
F.dragger=()=>[...F.hull(),...F.house(),...F.gear(),...F.still()];

// the eighth place in the harbor hunt, and a name on the chart
P0.HUNT.splice(6,0,{id:'fish',icon:'🐟',n:'The Fish Pier',at:F.wait,near:62,f:'Real fishing boats tie up here. You can, too! Step aboard one and meet the animals of the sea.'});
C.CITY[P0.NAME].marks.push(['Fish Pier',...E(...along(60,-4))]);
// is he close enough to tie up?
F.close=(x,y)=>Math.hypot(x-F.wait[0],y-F.wait[1])<F.near||Math.hypot(x-F.spot[0],y-F.spot[1])<44;
// where he leaves from: a boat right beside the pier, a plane out where there is room to take off
F.out=E(1492,1992);F.outH=39;

// ---------- On the map ----------
P0.wharf=(S,at)=>{const near=(b,x,y,r)=>{const[u,v]=E(x,y);return Math.hypot(b.u-u,b.v-v)<r},gone=b=>near(b,...F.LAB,24)||[4,18,32,46,60,74].some(t=>near(b,...along(t,-12),15));for(const k of['box','gable'])S[k]=S[k].filter(b=>!gone(b));
 // the auction house: a long shed with doors for trucks on one side and doors for boats on the other
 {const p=[box(42,6.6,15,0,3.3,0,'#5f8fb4'),box(42.2,1.1,15.2,0,.55,0,'#d9d5cc'),box(42.6,.5,15.6,0,6.7,0,'#e9eef4'),box(9,2.4,6,12,8,0,'#dfe5ec')];for(let i=0;i<7;i++){const x=-18+i*6;p.push(box(3.4,3.6,.3,x,2.3,7.5,i%2?'#f4f1ea':'#ffffff'),box(3.7,.3,1.4,x,4.4,8,'#3f6a8e'),box(3.4,3.6,.3,x,2.3,-7.5,'#ffffff'))}at(p,...along(36,-13.5),{turn:TURN,r:24,y:P0.rise(...E(...along(36,-13)))-.1})}
 // the ice house, three stories tall, with a chute that fills the boats
 {const p=[box(12,11,11,0,5.5,0,'#f4f7fb'),box(12.3,.6,11.3,0,11.1,0,'#5fb8ff'),box(12.1,1,11.1,0,8.2,0,'#5fb8ff'),box(4,3,.3,0,1.6,5.6,'#8fa6bd'),beam([4,9,5.5],[5,5.4,13],.9,'#8fa6bd'),cyl(.5,.35,1.6,5,4.6,13,'#8fa6bd',10)];for(const x of[-3.6,0,3.6])p.push(box(1.6,1.6,11.1,x,5.6,0,'#4a5f86'));at(p,...along(74,-12),{turn:TURN,r:12,y:P0.rise(...E(...along(74,-12)))-.1})}
 // crates, forklifts and coils of rope
 {const c=['#e63946','#2F80ED','#ffd23f','#3f9f57','#f4f1ea'];for(let i=0;i<14;i++){const t=8+i*5.4,q=(i*7)%5;S.add(Array.from({length:1+q%3},(_,k)=>box(1.7,.9,1.2,0,.45+k*.95,0,c[(i+k)%5])),...E(...along(t,-2.6-(i%3)*.7)),{y:2.3,turn:TURN+(i%4)*7})}}
 // the institute: brick and glass, with its tall windows toward the water
 {const p=[box(34,13,14,0,6.5,0,'#a4705c'),box(34.4,.6,14.4,0,13.1,0,'#e9e6df'),box(22,11.4,.5,2,6.2,-7.1,'#8fc6e0'),box(12,3,8,-6,14.6,0,'#c9cfd8')];for(let i=0;i<=7;i++)p.push(box(.35,11.6,.7,-9+i*3.14,6.2,-7.2,'#f4f7fb'));for(const y of[3.9,7.6])p.push(box(22,.35,.7,2,y,-7.2,'#f4f7fb'));for(let i=0;i<6;i++)for(const y of[2.6,6.2,9.8])p.push(box(2.2,1.9,14.1,-14+i*5.4,y,.1,'#5a7f9c'));at(p,...F.LAB,{turn:F.LABTURN,r:24})}
 // the Blueberry at her berth, and two more boats
 if(!P0.tour)S.art.push(...put(F.dragger(),...E(...along(34,8.2)),.0,TURN+90));
 const o=k=>P0.art.lobster(k,5);S.art.push(...put(o('#ffd23f'),...E(...along(10,3.4)),.1,TURN),...put(o('#e63946'),...E(...along(84,-34)),.1,TURN+8))};
// the signs on the buildings
P0.wharfSigns=(g,signs)=>{const put3=(txt,w,h,x,y,t,o={})=>{const s=signs(w*24,h*24,()=>{}),draw=f=>{const c=s.g,W=w*24,H=h*24;c.fillStyle=o.bg||'#fff';c.fillRect(0,0,W,H);c.strokeStyle=o.fg||'#1f3f6a';c.lineWidth=5;c.strokeRect(4,4,W-8,H-8);c.fillStyle=o.fg||'#1f3f6a';c.textAlign='center';c.textBaseline='middle';const L=txt.split('|');let q=H/L.length*.74;c.font=`${q}px ${f}`;const m=Math.max(...L.map(l=>c.measureText(l).width));if(m>W*.9)q*=W*.9/m;c.font=`${q}px ${f}`;L.forEach((l,i)=>c.fillText(l,W/2,H*(i+.54)/L.length));s.t.needsUpdate=true};draw('Impact,sans-serif');if(document.fonts&&document.fonts.load)document.fonts.load('40px Bangers').then(()=>draw('Bangers,Impact,sans-serif')).catch(()=>{});s.m.side=T.FrontSide;const m=new T.Mesh(new T.PlaneGeometry(w,h),s.m);m.position.set(x[0],y,-x[1]);m.rotation.y=-t*R;g.add(m);F.signs=F.signs||[];F.signs.push(s.m);return m};
 const flat=(t,off)=>E(...along(t,off)),y=P0.rise(...flat(36,-13));put3('FISH AUCTION',20,2.1,flat(36,-5.2),y+5.7,TURN,{bg:'#fff',fg:'#1f3f6a'});put3('ICE',5,2.6,flat(74,-6.2),y+9.9,TURN,{bg:'#e9f6ff',fg:'#1b6fd0'});
 {const a=F.LABTURN*R,[u,v]=E(...F.LAB),x=u+2*Math.cos(a)+Math.sin(a)*7.7,z=v-2*Math.sin(a)+Math.cos(a)*7.7;put3('GULF OF MAINE|RESEARCH INSTITUTE',20,3.4,[x,z],P0.rise(u,v)+15.2,F.LABTURN+180,{bg:'#1f5f78',fg:'#ffffff'})}};
})();
