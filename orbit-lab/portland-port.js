// The container port beside the Casco Bay Bridge: the International Marine Terminal, its two mobile harbor cranes, containers on both sides of the bridge, and the Reykjafoss.
// The Reykjafoss came on March 13, 2013. She was the first ship in more than 30 years to link Maine straight to Europe.
// Ocean Lab and Sky Lab draw it as it is today. The Harbor Time Machine (harbor-world.js) makes the ship come in and the cranes work.
(()=>{
'use strict';
const C=SEAWORLD.city,T=THREE,P0=PORTLAND,{E,shore,rnd}=P0,{box,cyl,ball,beam,slab,put}=C.shapes,paint=(g,c)=>SEAWORLD.kit.paint(g,c),D=Math.PI/180;
// the long edge where ships tie up. at(along, out): along runs to the southwest, out is toward the water
const Q0=[1297,2100],d=[-.636,.773],n=[.773,.636],at=(a,o)=>[Q0[0]+d[0]*a+n[0]*o,Q0[1]+d[1]*a+n[1]*o],TURN=129.4;
const COL=['#2F6FC0','#2F6FC0','#22509f','#f1efe8','#f1efe8','#b5452f','#c8643a','#3f8f8a'];
// one container, 40 feet long
const can=()=>[box(11,2.6,2.7,0,1.35,0,'#ffffff'),box(11.1,.22,2.8,0,2.62,0,'#d9d9de'),box(11.1,.22,2.8,0,.16,0,'#c4c4cc'),...[-5.4,5.4].flatMap(x=>[-1.3,1.3].map(z=>box(.28,2.6,.28,x,1.35,z,'#d2d2d8')))];
// a Liebherr LHM 420: a crane that drives to where it's needed on dozens of wheels, then stands on four big feet. The arm points along x
const base=()=>{const w='#eceff2',p=[box(15,1.7,5.4,0,2.3,0,w),cyl(2.7,3,1.5,0,3.8,0,'#59636f',18)];for(let i=0;i<8;i++)for(const z of[-2.3,2.3])p.push(cyl(.78,.78,1.3,0,0,0,'#2c2a35',12).rotateX(Math.PI/2).translate(-6.3+i*1.8,.78,z));for(const x of[-5.6,5.6])for(const z of[-6.8,6.8])p.push(beam([x,2.2,0],[x,2.2,z],.9,w),cyl(.4,.4,1.8,x,1.2,z,'#8d8a98',8),box(3.4,.5,2.4,x,.3,z,'#59636f'));return p};
const house=()=>{const w='#eceff2',g='#59636f',p=[box(8.6,3.6,4.8,-2.6,6.4,0,w),box(2.6,3.2,5.4,-8.2,6.2,0,g),box(8.7,.5,4.9,-2.6,8.4,0,'#ffd23f'),beam([-1,8,-1.5],[.2,32,-.7],.7,w),beam([-1,8,1.5],[.2,32,.7],.7,w),beam([2.2,5,-1.5],[.8,32,-.7],.6,w),beam([2.2,5,1.5],[.8,32,.7],.6,w),box(2.6,2.4,2.2,2.6,20,1.9,w),box(2.7,1.3,2.3,2.8,20.3,1.9,'#3b4a66'),box(2.2,1.6,2.6,.4,32.6,0,g),cyl(1,1,.5,.6,33.4,0,'#ffd23f',12).rotateX(0)];for(let i=0;i<6;i++){const y=10+i*3.8,t=(y-8)/24,x0=-1+1.2*t,x1=2-1.1*t,z=1.5-.8*t;p.push(beam([x0,y,-z],[x1,y+2,-z],.22,g),beam([x0,y,z],[x1,y+2,z],.22,g))}return p};
const ARM=44,PIV=[2.2,14.5],arm=()=>{const c='#eceff2',g='#8d99a8',p=[],W=x=>x<8?.5+x*.12:x>30?1.46-(x-30)*.075:1.46,n0=11;for(let i=0;i<n0;i++){const a=i/n0*ARM,b=(i+1)/n0*ARM,A=W(a),B=W(b);for(const[y,z]of[[-1,-1],[-1,1],[1,-1],[1,1]])p.push(beam([a,y*A*.8,z*A],[b,y*B*.8,z*B],.3,c));for(const z of[-1,1])p.push(beam([a,-A*.8,z*A],[b,B*.8,z*B],.16,g));p.push(beam([b,-B*.8,-B],[b,-B*.8,B],.18,g),beam([b,B*.8,-B],[b,B*.8,B],.18,g),beam([a,A*.8,-A],[b,B*.8,B],.16,g))}p.push(cyl(.8,.8,1.1,0,0,0,'#ffd23f',12).rotateX(Math.PI/2).translate(ARM,0,0));return p};
const lift=r=>Math.acos(Math.max(.1,Math.min(.95,(r-PIV[0])/ARM))),tip=r=>PIV[1]+ARM*Math.sin(lift(r)),spreader=()=>[box(10.6,.5,2.2,0,.25,0,'#ffd23f'),box(1.6,1,1.4,0,.9,0,'#2c2a35')];
// the whole crane, standing still. aim: which way the arm points, in degrees from its own x. r: how far out. h: how high the hook hangs
const still=(aim,r,h)=>{const th=lift(r),y=tip(r),up=[...house(),...arm().map(g=>g.rotateZ(th).translate(PIV[0],PIV[1],0)),...[-.7,.7].map(z=>beam([.4,33.2,z],[PIV[0]+ARM*.72*Math.cos(th),PIV[1]+ARM*.72*Math.sin(th),z],.12,'#59636f')),...[-.6,.6].map(z=>beam([r,y,z],[r,h+1.2,z],.12,'#2c2a35')),...spreader().map(g=>g.rotateY(-aim*D).translate(r,h,0))];return[...base(),...up.map(g=>g.rotateY(aim*D))]};
// the Reykjafoss: a green hull with a red bottom, a white tower at the back, two cranes of her own and an orange lifeboat. The bow is toward +x
const LONG=108,hull=()=>{const g='#1f6a45',w='#fbf9f2',r='#a8402f',y='#e9b23f',o=[[-54,-7],[-50,-8.8],[32,-8.8],[45,-6],[54,0],[45,6],[32,8.8],[-50,8.8],[-54,7]],k=(a,b)=>o.map(q=>[q[0]*a,q[1]*b]),p=[slab(k(.985,.97),4,-2,r),slab(o,5,2,g),slab([[32,-8.8],[45,-6.1],[54.6,0],[45,6.1],[32,8.8]],2.8,7,g),slab([[-54,-7],[-50,-8.9],[-31,-8.9],[-31,8.9],[-50,8.9],[-54,7]],2,7,g),slab([[33,-7.6],[44.6,-5.2],[52,0],[44.6,5.2],[33,7.6]],.15,9.8,'#b0583c'),box(61,.4,16.6,.5,7.1,0,'#8f5a48')];
 for(let i=0;i<5;i++)p.push(box(13-i*.7,2.9,15-i*.6,-41,10.4+i*2.9,0,w),box(13.1-i*.7,1,15.1-i*.6,-41,10.8+i*2.9,0,'#3b4a66'));p.push(box(9,2.6,18.4,-38.6,25.4,0,w),box(9.1,1.3,18.5,-38.6,25.9,0,'#3b4a66'),box(5,7,6,-49,21,0,w),box(5.1,2.2,6.1,-49,22.5,0,g),cyl(.7,.8,4,-49.6,26,-1.4,'#2c2a35',9),cyl(.7,.8,4,-49.6,26,1.4,'#2c2a35',9),cyl(.22,.35,9,-39,31,0,w,7),box(.4,.4,5,-39,33,0,w),paint(new T.IcosahedronGeometry(1.5,1).scale(2.3,.9,1),'#ff7a1f').rotateZ(.3).translate(-51,14.6,6.4),cyl(.2,.3,7,46,13,0,w,7),box(2,2.6,3,38,11,0,w));
 for(const x of[31,-9.5])p.push(cyl(1.5,1.7,13,x,13.5,-8,g,12),cyl(1.7,1.7,4.6,x,22,-8,y,12),beam([x,23,-8],[x-25,20.6,-7.6],1.1,y),beam([x,25.6,-8],[x-22,21.4,-7.6],.14,'#59636f'),box(3,3,3,x,24.6,-8,y));return p};
// where her containers stand: [along, up, across, color]
const cargo=()=>{const r=rnd(17),o=[];for(const x of[24.5,12.5,.5,-15.5,-27])for(let j=0;j<5;j++){const k=1+Math.floor(r()*2.6);for(let i=0;i<k;i++)o.push({x,y:7.35+i*2.75,z:-5.7+j*2.85,c:COL[Math.floor(r()*COL.length)],top:i===k-1})}return o};
// where containers wait on land, on both sides of the bridge
let list=null;const yard=()=>{if(list)return list;const r=rnd(29),M=P0.MAIN.pts,B=P0.BRIDGE.path.pts,near=(l,[u,v],q)=>l.some(p=>Math.hypot(p[0]-u,p[1]-v)<q),keep=[[1200,2198,17],[1191,2088,15],[1206,2064,14]],o=[];
 for(const[a0,a1,o0,o1,side,full]of[[10,164,-35,-128,'east',.56],[172,262,-22,-120,'west',.60]])for(let k=o0;k>o1;k-=9.5)for(let a=a0;a<a1;a+=12.6){const p=at(a,k),e=E(...p);if(r()>full||shore(...e)>-7||near(B,e,side==='east'?14:15)||near(M,e,11)||keep.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<q[2]))continue;const west=B.reduce((m,b)=>{const g=Math.hypot(b[0]-e[0],b[1]-e[1]);return g<m[0]?[g,b[0]]:m},[1e9,0])[1]>e[0];if((side==='west')!==west)continue;for(let j=0;j<2;j++){const h=1+Math.floor(r()*r()*4);for(let i=0;i<h;i++)o.push({u:e[0]+n[0]*j*2.9,v:e[1]-n[1]*j*2.9,y:2.15+i*2.68,turn:TURN,c:COL[Math.floor(r()*COL.length)],side})}}
 // white trailers in a row by the next wharf
 for(let i=0;i<7;i++){const e=E(...at(3.5,-24-i*13));if(shore(...e)<-3)o.push({u:e[0],v:e[1],y:2.9,turn:TURN-90,c:'#f1efe8',side:'east'})}return list=o};
const CRANES=[at(15,-10),at(99,-10)],BERTH=at(66,11.6);
// the concrete edge where the ship ties up and the cranes stand
const apron=()=>[slab([[-3,-25],[152,-25],[152,1.6],[-3,1.6]].map(q=>E(...at(...q))),3.6,-1.3,'#cfcbc4'),...Array.from({length:13},(_,i)=>{const[u,v]=E(...at(4+i*12,1.9));return box(1.1,2.4,1.1,u,1,-v,'#3b3a48')})];
// buildings that made way for the bigger yard
const GONE=[[1215,2163,17],[1186,2150,15],[1250,2133,21],[1222,2130,9],[1256,2108,10]];
P0.dockyard={at,TURN,COL,can,base,house,arm,lift,tip,PIV,ARM,spreader,still,hull,cargo,yard,CRANES,BERTH,GONE,LONG,n,d,apron};
// today's port, for Ocean Lab and Sky Lab
P0.port=S=>{if(P0.past)return;for(const k of['box','gable'])S[k]=S[k].filter(b=>!GONE.some(([x,y,r])=>{const[u,v]=E(x,y);return Math.hypot(b.u-u,b.v-v)<r}));
 const tint=(l,c)=>{const q=SEAWORLD.kit.col(c);return l.map(g=>{const a=g.attributes.color;for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)*q.r,a.getY(i)*q.g,a.getZ(i)*q.b);return g})};
 for(const q of yard())S.art.push(...put(tint([box(11,2.6,2.7,0,1.35,0,'#ffffff'),box(11.1,.22,2.8,0,2.62,0,'#d9d9de')],q.c),q.u,q.v,q.y,q.turn));
 S.art.push(...apron());CRANES.forEach((p,i)=>{const[u,v]=E(...p);S.add(still(i?82:98,i?19:23,i?14:25),u,v,{y:2.15,turn:TURN,r:12})});
 const[u,v]=E(...BERTH);S.add([...hull(),...cargo().flatMap(q=>tint([box(11,2.6,2.7,q.x,q.y+1.35,q.z,'#ffffff'),box(11.1,.2,2.8,q.x,q.y+2.6,q.z,'#d9d9de')],q.c))],u,v,{y:.1,turn:TURN,r:40})}
})();
