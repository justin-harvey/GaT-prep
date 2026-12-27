// Sky Lab: an easter egg. In Just Fly, every tall tower is made of toy blocks: fly into it and it tumbles, then the blocks
// stack themselves back up. In the ring tours and Flight School they are solid. Low buildings, bridges, statues, places of worship
// and the Taj Mahal Palace are always solid.
// There are two kinds. Landmarks are listed by hand in LAND. Plain skyscrapers are found by height: a tower stays part of the city's one big
// drawing until he hits it. Only then are its blocks made, and they are thrown away once it is whole again, so standing towers cost nothing.
(()=>{
'use strict';
const W=SEAWORLD,S=SKYSIM,A=W.air,T=THREE,D=Math.PI/180,{clamp,mix}=S;
const TALL=40,SOME=30; // meters. A city with nothing over TALL gets its three tallest towers, if they are over SOME
const INSIDE=['#ffd93d','#5fc3e4','#ff9f7a','#a6dd8a','#c9a5f0'],TOY=['#ff6b6b','#ffd93d','#5fc3e4','#7ddc9a','#ffb067','#c9a5f0'];
const steps=(n,h)=>Array.from({length:n+1},(_,i)=>i/n*h);
// shape: [height, radius], from the ground up. near: how far its parts reach. One of these says how it comes apart:
// cut: slices of a solid tower (sq: a square one), where one row of blocks ends and the next begins. loose: parts to keep in one piece, by height
// tiers: boxes with windows, [width, depth, from, to, rows, across, deep]. beams: the real beams, in this many levels
const LAND={
'Tokyo':[{name:'Skytree',at:[230,1240],shape:[[0,9],[40,6.4],[120,5.2],[150,4.8],[160,9.4],[166,9.8],[170,6.5],[172,4],[196,4],[201,6.6],[206,6.8],[209,3],[212,2],[240,1.4],[241,.2]],cut:[0,14,27,40,53,66,79,92,105,118,131,144,156,170,184,197,210,226,241],near:14,sides:m=>m<172?4:m<212?3:1,skin:z=>Math.floor((z+3)/15)%2?'#b7cbdd':'#dfe9f2',up:2.2},
 {name:'Tokyo Tower',at:[-190,700],near:32.5,beams:11,shape:[[0,22],[10,18.6],[21,14.8],[31,11.6],[42,9.4],[50,8.8],[54,8.6],[55,6.4],[73,3.6],[88,4.4],[93,4.4],[94,2],[125,1.2],[146,.4]]}],
'Sydney':[{name:'Sydney Tower',at:[-300,585],shape:[[0,3.4],[88,3],[90,3],[95,8.5],[98.3,9],[99.7,9],[104,8],[106.5,6],[109,2],[110,1.1],[130,.4]],cut:[0,10,20,30,40,50,60,70,80,90,98.3,99.7,109,119,130],near:12,sides:m=>m<90?2:m<109?6:1,skin:z=>z<89?'#d9dde4':z>98&&z<100?'#6b4a2a':z<109?'#e9b949':'#eef3f8',up:2.2}],
'New York':[{name:'Empire State Building',at:[8,1010],near:9,shape:[[0,17],[22,17],[22.1,13.5],[41.3,13.5],[41.5,10.8],[110,10.8],[110.4,8],[124,8],[128,5.4],[134,4],[147,2.6],[148,.8],[168,.4]],tiers:[[34,26,0,22.1,2,3,2],[27,20,22.1,41.4,2,2,2],[21,17,41.4,110.4,7,2,2],[16,13,110.4,124.2,2,2,2]],up:1},
 // made up, and the tallest tower in the city
 {name:'Blue Tower',at:[62,506],near:15.6,shape:[[0,15],[70,15],[70.5,12.5],[130,12.5],[130.5,10],[172,10],[180,7.5],[186,3.5],[189,.2]],cut:[0,12,24,36,47,58,70,82,94,106,118,130,144,158,172,181,189],sides:m=>m<172?4:1,skin:z=>Math.floor(z/6)%2?'#bfe3f7':'#4f9fe0'},
 {name:'Chrysler Building',at:[66,1090],near:16,shape:[[0,15],[34,15],[34.1,12],[79.5,12],[80,9.6],[117,3],[143,.3]],tiers:[[30,30,0,34,3,2,2],[24,24,34,79.5,4,2,2]],up:1}],
'San Francisco':[{name:'Pyramid Tower',at:[410,890],near:14,sq:1,shape:[[0,11],[118,.9],[122,.6],[131,.1]],cut:steps(12,131),sides:m=>m<75?4:m<105?2:1,skin:z=>Math.floor(z/4.9)%2?'#7f94b5':'#f4f1ea',loose:h=>h>30&&h<60},
 {name:'Glass Tower',at:[480,960],near:14.5,shape:[[0,12],[60,12.4],[100,11],[118,8.4],[126,5.5],[127,.3]],cut:steps(12,127),sides:()=>4,skin:z=>Math.floor(z/5.3)%2?'#eef6fb':'#a8cbe4'}],
'Mumbai':[{name:'Clock Tower',at:[-210,520],near:12,sq:1,shape:[[0,7],[39.5,6],[39.6,7.4],[42.5,7.4],[42.6,5.4],[53.5,4.6],[53.6,4.4],[66.5,.2]],cut:[0,10,20,30,39.5,42.5,53.5,66.5],sides:m=>m<39?4:m<54?2:1,skin:z=>z<39.5?'#d2ab84':z<42.5?'#efdfbf':z<53.5?'#dcc49c':'#a8795a'}],
'Perth':[{name:'Bell Tower',at:[-66,446],near:22,sq:1,shape:[[0,5.7],[77,.3]],cut:steps(8,77),sides:m=>m<45?4:m<62?2:1,skin:()=>'#8fd0d8',loose:h=>h>2&&h<60}]};
const city={};let out=[],last=null; // city: every tower that can fall, by city
const lots=()=>{const R=A.now();return R&&city[R.name]||[]},tall=c=>c.shape[c.shape.length-1][0];
const wide=(c,z)=>{const q=c.shape;for(let i=1;i<q.length;i++)if(z<=q[i][0]){const a=q[i-1],b=q[i];return mix(a[1],b[1],(z-a[0])/(b[0]-a[0]))}return 0};
// is this spot inside the tower, or closer to it than m? x, z: from its middle. y: from its foot
const inside=(L,x,y,z,m)=>L.box?L.box.some(b=>y<b.y-L.up+b.h+m*.4&&Math.abs(x)<b.w/2+m&&Math.abs(z)<b.d/2+m):y<L.tall+m*.4&&Math.hypot(x,z)<wide(L.c,clamp(y,0,L.tall))+m;

// ---------- Finding the towers, before the city is drawn ----------
function take(X,name){if(city[name])return;const l=city[name]=[];
 for(const c of LAND[name]||[]){const L={c,name:c.name,big:true,u:c.at[0],v:c.at[1],up:c.up??X.up(...c.at)-.3,tall:tall(c),r:Math.max(...c.shape.map(q=>q[1])),art:[],own:c.tiers?X.box.filter(b=>b.u===c.at[0]&&b.v===c.at[1]):[]};
  X.box=X.box.filter(b=>!L.own.includes(b));const keep=[];for(const g of X.art){const p=g.attributes.position;let far=0;for(let i=0;i<p.count;i+=3)far=Math.max(far,Math.hypot(p.getX(i)-L.u,-p.getZ(i)-L.v));(far<c.near?L.art:keep).push(g)}X.art=keep;l.push(L)}
 const h=t=>Math.max(...t.box.map(b=>b.y+b.h))-t.box[0].y,all=X.towers.map(t=>[h(t),t]).sort((a,b)=>b[0]-a[0]),pick=all.some(q=>q[0]>=TALL)?all.filter(q=>q[0]>=TALL):all.filter(q=>q[0]>=SOME).slice(0,3),gone=new Set();X.spires=[];
 for(const[H,t]of pick){const L={name:'',big:false,u:t.u,v:t.v,up:t.box[0].y,tall:H,r:Math.max(...t.box.map(b=>Math.hypot(b.w,b.d)/2)),box:t.box,roof:t.roof,spire:null};for(const b of t.box)b.tw=L;for(const b of t.roof)b.of=L;if(t.spire){gone.add(t.spire.g);const q=t.spire;L.spire={u:q.u,v:q.v,y:q.y,w:q.r*2,d:q.r*2,h:q.h,c:q.c,look:0,tw:L};X.spires.push(L.spire)}l.push(L)}
 // the points on lower buildings are drawn the same way, so the giant can squish them too (sky-stomp.js)
 for(const t of X.towers)if(t.spire&&!gone.has(t.spire.g)){const q=t.spire;gone.add(q.g);X.spires.push({u:q.u,v:q.v,y:q.y,w:q.r*2,d:q.r*2,h:q.h,c:q.c,look:0})}
 X.art=X.art.filter(g=>!gone.has(g));for(const L of l)Object.assign(L,{state:'whole',t:0,top:L.tall,bits:null})}
// the street picture still needs to know where the landmarks stand
const shade=(name,X)=>{for(const L of city[name]||[])if(L.own)X.box.push(...L.own)};
function build(name,g,X){const l=city[name];if(!l||l.g)return;l.g=g;const at=new Map(),spires=W.city.crowd(X.spires,new T.ConeGeometry(.5,1,6).translate(0,.5,0));if(spires)g.add(spires);
 const note=(list,crowd)=>list.forEach((b,i)=>at.set(b,[crowd,i]));note(X.box,g.crowds[0]);note(X.roof,g.crowds[1]);note(X.spires,spires);l.at=at;
 for(const L of l){L.G=new T.Group();L.G.position.set(L.u,L.up,-L.v);g.add(L.G);if(L.box)L.parts=[...L.box,...L.roof,...(L.spire?[L.spire]:[])].map(b=>at.get(b));
  else{const w=L.whole=new T.Group();w.position.copy(L.G.position).multiplyScalar(-1);if(L.art.length)w.add(W.kit.toy(W.kit.join(L.art),{flat:L.c.beams||L.c.sq?1:0}));if(L.own.length)w.add(W.city.crowd(L.own,W.city.unitBox()));L.G.add(w)}}}

// ---------- The blocks of one tower ----------
// one block of a solid tower: a chunky slice, with bright color inside
function slice(c,z0,z1,a0,a1,color){const K=W.kit,inn=K.col(color),P=[],C=[],zs=[z0,...c.shape.map(q=>q[0]).filter(z=>z>z0+.5&&z<z1-.5),z1],n=4,cz=(z0+z1)/2,am=(a0+a1)/2,cr=wide(c,cz)*.62,full=a1-a0>6,cx=full?0:Math.cos(am)*cr,cy=full?0:Math.sin(am)*cr,sq=a=>c.sq?1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))):1;
 const v=(r,a,z)=>[Math.cos(a)*r*sq(a)-cx,z-cz,-(Math.sin(a)*r*sq(a)-cy)],q=(a,b,d,e,k)=>{for(const p of[a,b,d,a,d,e]){P.push(...p);C.push(k.r,k.g,k.b)}},R=z=>Math.max(.15,wide(c,z)),I=z=>R(z)*.35;
 for(let j=1;j<zs.length;j++){const l=zs[j-1],h=zs[j],k=K.col(c.skin((l+h)/2));for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n);q(v(R(l),a,l),v(R(l),b,l),v(R(h),b,h),v(R(h),a,h),k);if(!full)q(v(I(l),b,l),v(I(l),a,l),v(I(h),a,h),v(I(h),b,h),inn)}
  if(!full){q(v(I(l),a0,l),v(R(l),a0,l),v(R(h),a0,h),v(I(h),a0,h),inn);q(v(R(l),a1,l),v(I(l),a1,l),v(I(h),a1,h),v(R(h),a1,h),inn)}}
 for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n),f=full?0:1;q(v(R(z1),a,z1),v(R(z1),b,z1),v(I(z1)*f,b,z1),v(I(z1)*f,a,z1),inn);q(v(R(z0),b,z0),v(R(z0),a,z0),v(I(z0)*f,a,z0),v(I(z0)*f,b,z0),inn)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();return{g,home:[cx,cz,-cy],z:cz,z1,half:Math.min((z1-z0)/2,wide(c,cz)*.5)}}
function make(L){if(L.bits)return;const{join,toy,paint}=W.kit,c=L.c,bits=L.bits=[],l=[],add=(b,m)=>{if(m){b.m=m;L.G.add(m);const g=m.children[0].geometry;g.computeBoundingBox();b.reach=g.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5)}else b.reach=b.size.clone().multiplyScalar(.5);bits.push(Object.assign(b,{p:new T.Vector3(...b.home),v:new T.Vector3(),q:new T.Quaternion(),ax:new T.Vector3(1,0,0),w:0,st:'home'}))};
 // boxes with windows: all the blocks of one tower are drawn in one go
 const blocks=(w,d,z0,z1,rows,nx,nz,color,look)=>{for(let i=0;i<rows;i++)for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const h=(z1-z0)/rows,y=z0+(i+.5)*h,x=((a+.5)/nx-.5)*w,z=((b+.5)/nz-.5)*d;l.push({u:x,v:-z,y,w:w/nx,h,d:d/nz,c:color,look});add({home:[x,y,z],z:y,z1:y+h/2,half:Math.min(w/nx,h,d/nz)*.45,i:l.length-1,c:color,size:new T.Vector3(w/nx,h,d/nz)})}};
 // real parts of the drawing, moved so they turn around their own middle
 const part=list=>{const g=join(list);g.computeBoundingBox();const o=g.boundingBox.getCenter(new T.Vector3()),b=g.boundingBox;g.translate(-o.x,-o.y,-o.z);const h=b.max.y-b.min.y,y=o.y-L.up;add({home:[o.x-L.u,y,o.z+L.v],z:y,z1:y+h/2,half:Math.min(4,h/2,(b.max.x-b.min.x)/2+.5)},toy(g,{flat:1}))};
 const mid=g=>{g.computeBoundingBox();return g.boundingBox.getCenter(new T.Vector3())},group=key=>{const m=new Map();for(const g of L.art){const k=key(mid(g));m.has(k)?m.get(k).push(g):m.set(k,[g])}m.forEach(part)};
 if(L.box){for(const b of L.box)blocks(b.w,b.d,b.y-L.up,b.y-L.up+b.h,Math.max(1,Math.round(b.h/11)),b.w>12?2:1,b.d>12?2:1,b.c,b.look);
  const cone=(b,n,w)=>{const y=b.y-L.up+b.h/2;add({home:[0,y,0],z:y,z1:y+b.h/2,half:Math.min(b.w,b.h)*.4},toy(paint(new T.ConeGeometry(w,1,n).rotateY(n===4?Math.PI/4:0).scale(b.w,b.h,b.d),b.c),{flat:1}))};for(const b of L.roof)cone(b,4,.7071);if(L.spire)cone(L.spire,6,.5)}
 else if(c.tiers){for(const t of c.tiers)blocks(...t,L.own[0].c,3);group(o=>Math.round(o.y/6))}
 else if(c.beams)group(o=>Math.min(c.beams-1,Math.floor((o.y-L.up)/L.tall*c.beams))+(o.x>L.u?'a':'b')+(o.z>-L.v?'c':'d'));
 else{for(let i=1;i<c.cut.length;i++){const m=(c.cut[i]+c.cut[i-1])/2,n=c.sides(m),o=c.sq&&n===1?Math.PI/4:(i%2)*Math.PI/n;for(let k=0;k<n;k++){const b=slice(c,c.cut[i-1],c.cut[i],o+k/n*2*Math.PI,o+(k+1)/n*2*Math.PI,INSIDE[(i*2+k)%5]);add(b,toy(b.g,{flat:1}))}}
  if(c.loose)for(const g of L.art){g.computeBoundingBox();const b=g.boundingBox;if(c.loose(b.max.y-b.min.y)&&b.max.y-b.min.y<L.tall*.6)part([g])}}
 L.inst=l.length?W.city.crowd(l,W.city.unitBox()):null;if(L.inst)L.G.add(L.inst)}
// hides the tower in the city's big drawing, or puts it back
const mt=new T.Matrix4(),half=new T.Matrix4().makeTranslation(0,-.5,0),none=new T.Matrix4().makeScale(0,0,0);
function show(L,on){if(L.whole){L.whole.visible=on;return}if((L.saved===undefined||L.saved===null)===on)return;if(!on)L.saved=L.parts.map(([g,i])=>{const m=new T.Matrix4();g.children[0].getMatrixAt(i,m);return m});L.parts.forEach(([g,i],k)=>{for(const q of g.children){q.setMatrixAt(i,on?L.saved[k]:none);q.instanceMatrix.needsUpdate=true}});if(on)L.saved=null}
// draws a block where it is now. Blocks turn bright toy colors as they fall, and back to stone when they're home
function place(L,b,seen){if(b.m){b.m.visible=seen;b.m.position.copy(b.p);b.m.quaternion.copy(b.q);return}const[A0,B0]=L.inst.children;mt.compose(b.p,b.q,b.size).multiply(half);A0.setMatrixAt(b.i,seen?mt:none);B0.setMatrixAt(b.i,seen?mt:none);A0.instanceMatrix.needsUpdate=B0.instanceMatrix.needsUpdate=true}
function paintBit(L,b,toy){if(b.m)return;const A0=L.inst.children[0];A0.setColorAt(b.i,W.kit.col(toy?TOY[(b.i*5+(b.i>>2))%6]:b.c));A0.instanceColor.needsUpdate=true}
function settle(L){L.state='whole';L.top=L.tall;if(!L.G)return;show(L,true);if(!L.bits)return;for(const b of L.bits)if(b.m){L.G.remove(b.m);b.m.children.forEach(m=>m.geometry.dispose())}if(L.inst){L.G.remove(L.inst);L.inst.children.forEach(m=>{m.geometry.dispose();m.dispose()})}L.bits=L.inst=null}
function reset(){popAll();out=[];last=null;for(const k in city)for(const L of city[k])if(L.state!=='whole')settle(L)}

// ---------- Falling down and getting up ----------
const dust=(L,x,y,z,n,k)=>{const R=A.now(),tan=['#efe6d8','#ffffff','#e0d3c0'];for(let i=0;i<n;i++){const[a,b]=R.fwd(L.u+x+(Math.random()-.5)*10*k,L.v-z+(Math.random()-.5)*10*k),q=Math.random()*6.283,s=2+Math.random()*7*k;A.puff(a,b,y+L.up+Math.random()*7*k,Math.cos(q)*s,Math.sin(q)*s,1+Math.random()*4,(1.7+Math.random()*2.3)*k,1.1+Math.random()*1.1,W.kit.col(tan[i%3]),2)}};
const wet=(L,x,z,k)=>{const R=A.now();for(let i=0;i<7;i++){const[a,b]=R.fwd(L.u+x+(Math.random()-.5)*6,L.v-z+(Math.random()-.5)*6),q=Math.random()*6.283,s=2+Math.random()*5;A.puff(a,b,.4,Math.cos(q)*s,Math.sin(q)*s,(7+Math.random()*9)*k,.5+Math.random()*.8,1.2)}};
function knock(L,p,x,y,z){const a=(p.h-A.now().c.face)*D,dx=Math.sin(a),dz=-Math.cos(a),r=Math.random;make(L);L.state='down';L.t=0;last=L;show(L,false);
 for(const b of L.bits)if(b.st==='home'){place(L,b,true);const d=b.z-y,o=Math.hypot(b.home[0],b.home[2])||1,ox=b.home[0]/o,oz=b.home[2]/o;if(d<-9)continue;const near=clamp(1-Math.abs(d)/24,0,1),push=near*(10+r()*12)+3+r()*3;b.st='wait';b.wait=near>0?r()*.08:(d-20)/85+r()*.22;b.v.set(dx*push+ox*(3+r()*7*(.4+near)),near*(3+r()*9),dz*push+oz*(3+r()*7*(.4+near)));b.ax.set(r()-.5,(r()-.5)*.5,r()-.5).normalize();b.w=(1.2+r()*3.4)*(1+near);b.hops=0;b.through=false;paintBit(L,b,true)}
 L.top=Math.max(0,...L.bits.filter(b=>b.st==='home').map(b=>b.z1));dust(L,dx*9,y-3,dz*9,7,.55);p.v*=L.big?.82:.9;p.roll+=(r()<.5?-1:1)*(L.big?.35:.2);
 // blocks of another tower that came to rest on this one's roof fall again
 for(const M of lots())if(M!==L&&M.state==='down')for(const b of M.bits)if(b.st==='rest'&&b.p.y+M.up>L.up+9&&Math.hypot(b.p.x+M.u-L.u,b.p.z-M.v+L.v)<L.r+3){b.st='fall';b.hops=0;b.through=false;b.v.set(0,0,0)}}
// called for every moment of flying. Gives what just happened: hit, up, done
function check(p){const r=out;out=[];if(p.wet||!A.crumble.on())return r;const[u,v]=A.now().back(p.x,p.y);
 for(const L of lots()){const x=u-L.u,z=L.v-v,m=L.r+4.6;if(Math.abs(x)>m||Math.abs(z)>m||L.state==='up')continue;const y=p.z-L.up;if(L.top>0&&y<L.top+2&&inside(L,x,y,z,4.6)){knock(L,p,x,y,z);r.push('hit')}}return r}
const q1=new T.Quaternion(),q2=new T.Quaternion(),eye=new T.Vector3(),v1=new T.Vector3(),GRAV=30;
// a block that swallows the camera would turn the screen black, so it isn't drawn until it has passed
function clear(L){const c=W.cam().position,[u,v]=A.now().back(c.x+(A.px||0),(A.py||0)-c.z);eye.set(u-L.u,c.y-L.up,L.v-v);for(const b of L.bits){v1.copy(eye).sub(b.p);let hide=v1.lengthSq()<900;if(hide){v1.applyQuaternion(q2.copy(b.q).invert());hide=Math.abs(v1.x)<b.reach.x+2.2&&Math.abs(v1.y)<b.reach.y+2.2&&Math.abs(v1.z)<b.reach.z+2.2}if(hide||b.hid)place(L,b,!hide);b.hid=hide}}
function tick(p,dt){if(dt<=0)return;for(const L of lots())if(L.state!=='whole'){move(L,dt);if(L.bits)clear(L)}}
function move(L,dt){const R=A.now(),wall=R.env.wall;L.t+=dt;
 if(L.state==='down'){let busy=false;for(const b of L.bits){if(b.st==='wait'){busy=true;b.wait-=dt;if(b.wait<=0)b.st='fall';else continue}if(b.st!=='fall')continue;busy=true;b.v.y-=GRAV*dt;b.p.addScaledVector(b.v,dt);b.q.premultiply(q1.setFromAxisAngle(b.ax,b.w*dt));
   const[e,n]=R.fwd(L.u+b.p.x,L.v-b.p.z),onLand=R.env.land(e,n),up=b.p.y+L.up;let floor=(onLand>=0?onLand:0)-L.up+b.half*(onLand>=0?.95:.2);if(b.v.y<0&&up<130&&onLand>=0&&!b.through&&wall(e,n,up+1.2)){ // a wide roof can hold a block. It slides off anything narrow
     const roof=up<57&&[[5,0],[-5,0],[0,5],[0,-5]].filter(q=>wall(e+q[0],n+q[1],up+1.2)&&!wall(e+q[0],n+q[1],up+9)).length>3;if(roof)floor=b.p.y;else{b.v.y=5+Math.random()*5;b.v.x*=-.8;b.v.z*=-.8;b.through=true}}
   if(b.p.y<=floor&&b.v.y<0){b.p.y=floor;if(onLand<0){wet(L,b.p.x,b.p.z,1);b.st='float';b.v.set(0,0,0)}else{if(b.hops<3)dust(L,b.p.x,b.p.y,b.p.z,b.hops?1:2,.6);b.hops++;b.v.set(b.v.x*.5,-b.v.y*.26,b.v.z*.5);b.w*=.5;if(b.hops>3||b.v.y<2.5){b.st='rest';b.v.set(0,0,0)}}}
   place(L,b,true)}
  if(busy)L.t=0;else if(L.t>4.5&&!(A.crumble.wait&&A.crumble.wait(L))){if(!lots().some(M=>M.state==='up'))out.push('up');L.state='up';L.t=0;L.bits.filter(b=>b.st==='rest'||b.st==='float').sort((a,b)=>a.z-b.z).forEach((b,i)=>{b.st='rise';b.home2=false;b.t0=i*.055;b.a=b.p.clone();b.b=b.q.clone()})}}
 else{let left=0;for(const b of L.bits)if(b.st==='rise'&&!b.home2){const k=clamp((L.t-b.t0)/.85,0,1),e=k*k*(3-2*k);left+=k<1;b.p.set(mix(b.a.x,b.home[0],e),mix(b.a.y,b.home[1],1-(1-k)**3)+Math.sin(k*Math.PI)*6,mix(b.a.z,b.home[2],e));b.q.copy(b.b).slerp(q1.identity(),e);place(L,b,true);if(k>=1){b.home2=true;paintBit(L,b,false)}}
  if(!left){settle(L);dust(L,0,2,0,8,.8);if(!busy())out.push('done')}}}
const busy=()=>lots().some(L=>L.state!=='whole');

// ---------- For the supersize T. rex (sky-stomp.js) ----------
// knocks down every tower that touches one of these spots: [u, v, how wide]. h: which way he is going
function smash(spots,h,n=99){let k=0;for(const L of lots())if(L.state==='whole'&&k<n)for(const[u,v,r]of spots){const x=u-L.u,z=L.v-v;if(L.box?!L.box.some(b=>b.y-L.up<30&&Math.abs(x)<b.w/2+r&&Math.abs(z)<b.d/2+r):Math.hypot(x,z)>L.r+r)continue;knock(L,{h,v:0,roll:0},clamp(x,-L.r,L.r),8,clamp(z,-L.r,L.r));k++;break}return k}
// kicks the blocks that lie around his feet
function kick(u,v,r,h){const a=(h-A.now().c.face)*D,s=Math.random;let k=0;for(const L of lots())if(L.state==='down'&&Math.hypot(L.u-u,L.v-v)<L.r+r+90)for(const b of L.bits)if((b.st==='rest'||b.st==='float')&&Math.hypot(b.p.x+L.u-u,L.v-b.p.z-v)<r&&k<14){k++;b.st='fall';b.hops=1;b.through=true;b.v.set(Math.sin(a)*(16+s()*16)+(s()-.5)*12,9+s()*13,-Math.cos(a)*(16+s()*16)+(s()-.5)*12);b.w=2+s()*4}return k}
// Low buildings are squishy toys: they go flat under his feet and pop back up when he has walked on
let flat=[],homes={};const lows=()=>{const R=A.now(),l=R&&city[R.name];if(!l||!l.at)return new Map();if(homes[R.name])return homes[R.name];const m=new Map(),grid=new Map();for(const[b,[g,i]]of l.at){if(b.tw||b.of||!g)continue;const k=b.u.toFixed(1)+','+b.v.toFixed(1);let q=m.get(k);if(!q)m.set(k,q={u:b.u,v:b.v,y:1e9,r:0,h:0,parts:[],k:1,t:0,on:false});q.y=Math.min(q.y,b.y);q.r=Math.max(q.r,Math.min(b.w,b.d)/2);q.h=Math.max(q.h,b.y+b.h);q.parts.push([g,i,b])}for(const q of m.values()){const k=Math.round(q.u/60)+','+Math.round(q.v/60);grid.has(k)?grid.get(k).push(q):grid.set(k,[q])}return homes[R.name]=grid};
const mq=new T.Matrix4();function press(q,k){q.k=k;for(const[g,i,b]of q.parts)for(const c of g.children){c.getMatrixAt(i,mq);const e=mq.elements;e[5]=b.h*k;e[13]=q.y+(b.y-q.y)*k;c.setMatrixAt(i,mq);c.instanceMatrix.needsUpdate=true}}
function squash(u,v,r){const G=lows();let n=0;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(const q of G.get(Math.round(u/60)+i+','+(Math.round(v/60)+j))||[])if(Math.hypot(q.u-u,q.v-v)<r+q.r){q.t=0;if(q.on)continue;if(!flat.includes(q))flat.push(q);q.on=true;n++}return n}
function popAll(){for(const q of flat){press(q,1);q.on=false;q.t=0}flat=[]}
// far(u, v): has he walked on? Gives how many popped up just now
function squishTick(dt,far){let n=0;for(const q of flat){q.t+=dt;if(q.on){if(q.k>.1)press(q,Math.max(.09,q.k-dt*8));if(q.t>5&&far(q.u,q.v)){q.on=false;q.t=0;n++}}else{const k=Math.min(1,q.t/.7);press(q,k>=1?1:mix(.09,1,1-Math.pow(1-k,3)*Math.cos(k*7)))}}flat=flat.filter(q=>q.on||q.k!==1);return n}
// ---------- For the plane, the camera and the falling blocks ----------
// what the plane bumps into: the towers only when they can't crumble. The camera and the blocks use wall: every tower that stands
const falls=o=>!!o.tw,skip=()=>A.crumble.on()?falls:null,fallen=o=>!!o.tw&&o.tw.state!=='whole';
const marks=(name,u,v,z,all)=>{if(!all&&A.crumble.on())return false;for(const L of city[name]||[])if(L.big&&L.state==='whole'&&inside(L,u-L.u,z-L.up,L.v-v,1.6))return true;return false};
const top=(name,u,v,all)=>{let h=0;if(!all&&A.crumble.on())return h;for(const L of city[name]||[])if(L.big&&L.state==='whole'){const d=Math.hypot(u-L.u,v-L.v),q=L.c.shape;for(let i=q.length;i--;)if(d<q[i][1]+12){h=Math.max(h,q[i][0]+L.up);break}}return h};
// where to look to watch the last one fall: x, y in the world
const spot=()=>last?A.now().fwd(last.u,last.v):null;
A.crumble={smash,kick,squash,squishTick,popAll,flat:()=>flat,lows,LAND,TALL,on:()=>false,take,shade,build,reset,check,skip,fallen,marks,top,spot,here:()=>last,lots,busy};A.extra.push(tick);
})();
