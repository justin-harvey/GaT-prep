// Sky Lab: an easter egg. In Just Fly, one tower in Tokyo, one in Sydney and one in New York is made of toy blocks:
// fly into it and it tumbles, then the blocks stack themselves back up. In the ring tours and Flight School they are solid,
// and every other building and bridge is always solid.
(()=>{
'use strict';
const W=SEAWORLD,S=SKYSIM,A=W.air,T=THREE,D=Math.PI/180,{clamp,mix}=S;
const INSIDE=['#ffd93d','#5fc3e4','#ff9f7a','#a6dd8a','#c9a5f0'],TOY=['#ff6b6b','#ffd93d','#5fc3e4','#7ddc9a','#ffb067','#c9a5f0'];
// shape: [height, radius], from the ground up. cut: where one row of blocks ends and the next begins
const TOWERS={
'Tokyo':{at:[230,1240],shape:[[0,9],[40,6.4],[120,5.2],[150,4.8],[160,9.4],[166,9.8],[170,6.5],[172,4],[196,4],[201,6.6],[206,6.8],[209,3],[212,2],[240,1.4],[241,.2]],cut:[0,14,27,40,53,66,79,92,105,118,131,144,156,170,184,197,210,226,241],near:14,sides:m=>m<172?4:m<212?3:1,skin:z=>Math.floor((z+3)/15)%2?'#b7cbdd':'#dfe9f2',up:2.2},
'Sydney':{at:[-300,585],shape:[[0,3.4],[88,3],[90,3],[95,8.5],[98.3,9],[99.7,9],[104,8],[106.5,6],[109,2],[110,1.1],[130,.4]],cut:[0,10,20,30,40,50,60,70,80,90,98.3,99.7,109,119,130],near:12,sides:m=>m<90?2:m<109?6:1,skin:z=>z<89?'#d9dde4':z>98&&z<100?'#6b4a2a':z<109?'#e9b949':'#eef3f8',up:2.2},
// the Empire State Building is boxes with windows. tiers: [width, depth, from, to, rows, across, deep]
'New York':{at:[8,1010],near:9,shape:[[0,17],[22,17],[22.1,13.5],[41.3,13.5],[41.5,10.8],[110,10.8],[110.4,8],[124,8],[128,5.4],[134,4],[147,2.6],[148,.8],[168,.4]],tiers:[[34,26,0,22.1,2,3,2],[27,20,22.1,41.4,2,2,2],[21,17,41.4,110.4,7,2,2],[16,13,110.4,124.2,2,2,2]],up:1}};
const live={};let out=[];
const here=()=>{const R=A.now();return R&&live[R.name]||null},wide=(c,z)=>{const q=c.shape;for(let i=1;i<q.length;i++)if(z<=q[i][0]){const a=q[i-1],b=q[i];return mix(a[1],b[1],(z-a[0])/(b[0]-a[0]))}return 0},tall=c=>c.shape[c.shape.length-1][0];
// takes a tower out of the city's one big mesh, so it can move, and so the plane's helper doesn't steer around it
function take(X,name){const c=TOWERS[name];if(!c)return;c.art=[];c.box=X.box.filter(b=>c.tiers&&b.u===c.at[0]&&b.v===c.at[1]);const rest=X.box.filter(b=>!c.box.includes(b));X.box.length=0;X.box.push(...rest);const keep=[];for(const g of X.art){const p=g.attributes.position;let far=0;for(let i=0;i<p.count;i+=3)far=Math.max(far,Math.hypot(p.getX(i)-c.at[0],-p.getZ(i)-c.at[1]));(far<c.near?c.art:keep).push(g)}X.art.length=0;X.art.push(...keep)}
// one block of a round tower: a chunky slice, with bright color inside
function slice(c,z0,z1,a0,a1,color){const K=W.kit,inn=K.col(color),P=[],C=[],zs=[z0,...c.shape.map(q=>q[0]).filter(z=>z>z0+.5&&z<z1-.5),z1],n=4,cz=(z0+z1)/2,am=(a0+a1)/2,cr=wide(c,cz)*.62,full=a1-a0>6,cx=full?0:Math.cos(am)*cr,cy=full?0:Math.sin(am)*cr;
 const v=(r,a,z)=>[Math.cos(a)*r-cx,z-cz,-(Math.sin(a)*r-cy)],q=(a,b,d,e,k)=>{for(const p of[a,b,d,a,d,e]){P.push(...p);C.push(k.r,k.g,k.b)}},R=z=>Math.max(.15,wide(c,z)),I=z=>R(z)*.35;
 for(let j=1;j<zs.length;j++){const l=zs[j-1],h=zs[j],k=K.col(c.skin((l+h)/2));for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n);q(v(R(l),a,l),v(R(l),b,l),v(R(h),b,h),v(R(h),a,h),k);if(!full)q(v(I(l),b,l),v(I(l),a,l),v(I(h),a,h),v(I(h),b,h),inn)}
  if(!full){q(v(I(l),a0,l),v(R(l),a0,l),v(R(h),a0,h),v(I(h),a0,h),inn);q(v(R(l),a1,l),v(I(l),a1,l),v(I(h),a1,h),v(R(h),a1,h),inn)}}
 for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n),f=full?0:1;q(v(R(z1),a,z1),v(R(z1),b,z1),v(I(z1)*f,b,z1),v(I(z1)*f,a,z1),inn);q(v(R(z0),b,z0),v(R(z0),a,z0),v(I(z0)*f,a,z0),v(I(z0)*f,b,z0),inn)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();return{g,home:[cx,cz,-cy],z:cz,z1,half:Math.min((z1-z0)/2,wide(c,cz)*.5)}}
// the street picture still needs to know where the tower stands
const shade=(name,X)=>{const c=TOWERS[name];if(c&&c.box)X.box.push(...c.box)};
function build(name,city){const c=TOWERS[name];if(!c||!(c.art&&c.art.length)||live[name])return;const{join,toy}=W.kit,G=new T.Group(),bits=[],add=(b,m)=>{if(m){b.m=m;G.add(m)}Object.assign(b,{p:new T.Vector3(...b.home),v:new T.Vector3(),q:new T.Quaternion(),ax:new T.Vector3(1,0,0),w:0,st:'home'});bits.push(b)};G.position.set(c.at[0],c.up,-c.at[1]);city.add(G)
 const whole=new T.Group();whole.position.copy(G.position).multiplyScalar(-1);whole.add(toy(join(c.art),{}));let inst=null;
 if(c.tiers){whole.add(W.city.crowd(c.box,W.city.unitBox()));const l=[];for(const[w,d,z0,z1,rows,nx,nz]of c.tiers)for(let i=0;i<rows;i++)for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const h=(z1-z0)/rows,y=z0+(i+.5)*h,x=((a+.5)/nx-.5)*w,z=((b+.5)/nz-.5)*d;l.push({u:x,v:-z,y,w:w/nx,h,d:d/nz,c:c.box[0].c,look:3});add({home:[x,y,z],z:y,z1:y+h/2,half:Math.min(w/nx,h,d/nz)*.45,i:l.length-1,size:new T.Vector3(w/nx,h,d/nz)})}
  inst=W.city.crowd(l,W.city.unitBox());G.add(inst);for(const g of c.art){g.computeBoundingBox();const b=g.boundingBox,y=(b.min.y+b.max.y)/2-c.up,q=g.clone().translate(-c.at[0],-c.up-y,c.at[1]);add({home:[0,y,0],z:y,z1:b.max.y-c.up,half:Math.min(4,(b.max.y-b.min.y)/2)},toy(q,{}))}}
 else for(let i=1;i<c.cut.length;i++){const m=(c.cut[i]+c.cut[i-1])/2,n=c.sides(m),o=(i%2)*Math.PI/n;for(let k=0;k<n;k++){const b=slice(c,c.cut[i-1],c.cut[i],o+k/n*2*Math.PI,o+(k+1)/n*2*Math.PI,INSIDE[(i*2+k)%5]);add(b,toy(b.g,{flat:1}))}}
 G.add(whole);live[name]={c,name,G,whole,bits,inst,state:'whole',t:0,top:tall(c)};settle(live[name])}
// draws a block where it is now. Blocks turn bright toy colors as they fall, and back to stone when they're home
const mt=new T.Matrix4(),half=new T.Matrix4().makeTranslation(0,-.5,0),none=new T.Matrix4().makeScale(0,0,0),tint=new T.Color();
function place(L,b,seen){if(b.m){b.m.visible=seen;b.m.position.copy(b.p);b.m.quaternion.copy(b.q);return}const[A0,B0]=L.inst.children;mt.compose(b.p,b.q,b.size).multiply(half);A0.setMatrixAt(b.i,seen?mt:none);B0.setMatrixAt(b.i,seen?mt:none);A0.instanceMatrix.needsUpdate=B0.instanceMatrix.needsUpdate=true}
function paintBit(L,b,toy){if(b.m)return;const A0=L.inst.children[0];A0.setColorAt(b.i,W.kit.col(toy?TOY[(b.i*5+(b.i>>2))%6]:L.c.box[0].c));A0.instanceColor.needsUpdate=true}
function settle(L){L.state='whole';L.top=tall(L.c);L.whole.visible=true;for(const b of L.bits){b.st='home';b.p.set(...b.home);b.q.identity();place(L,b,false);paintBit(L,b,false)}if(L.inst)L.inst.visible=false}
function reset(){out=[];for(const k in live)settle(live[k])}
const dust=(L,x,y,z,n,k)=>{const R=A.now(),tan=['#efe6d8','#ffffff','#e0d3c0'];for(let i=0;i<n;i++){const[a,b]=R.fwd(L.c.at[0]+x+(Math.random()-.5)*10*k,L.c.at[1]-z+(Math.random()-.5)*10*k),q=Math.random()*6.283,s=2+Math.random()*7*k;A.puff(a,b,y+L.c.up+Math.random()*7*k,Math.cos(q)*s,Math.sin(q)*s,1+Math.random()*4,(1.7+Math.random()*2.3)*k,1.1+Math.random()*1.1,W.kit.col(tan[i%3]),2)}};
const wet=(L,x,z,k)=>{const R=A.now();for(let i=0;i<7;i++){const[a,b]=R.fwd(L.c.at[0]+x+(Math.random()-.5)*6,L.c.at[1]-z+(Math.random()-.5)*6),q=Math.random()*6.283,s=2+Math.random()*5;A.puff(a,b,.4,Math.cos(q)*s,Math.sin(q)*s,(7+Math.random()*9)*k,.5+Math.random()*.8,1.2)}};
function knock(L,p,x,y,z){const a=(p.h-A.now().c.face)*D,dx=Math.sin(a),dz=-Math.cos(a),r=Math.random;L.state='down';L.t=0;L.whole.visible=false;if(L.inst)L.inst.visible=true;
 for(const b of L.bits)if(b.st==='home'){place(L,b,true);const d=b.z-y,o=Math.hypot(b.home[0],b.home[2])||1,ox=b.home[0]/o,oz=b.home[2]/o;if(d<-9)continue;const near=clamp(1-Math.abs(d)/24,0,1),push=near*(10+r()*12)+3+r()*3;b.st='wait';b.wait=near>0?r()*.08:(d-20)/85+r()*.22;b.v.set(dx*push+ox*(3+r()*7*(.4+near)),near*(3+r()*9),dz*push+oz*(3+r()*7*(.4+near)));b.ax.set(r()-.5,(r()-.5)*.5,r()-.5).normalize();b.w=(1.2+r()*3.4)*(1+near);b.hops=0;b.through=false;paintBit(L,b,true)}
 L.top=Math.max(0,...L.bits.filter(b=>b.st==='home').map(b=>b.z1));dust(L,dx*9,y-3,dz*9,7,.55);p.v*=.82;p.roll+=(r()<.5?-1:1)*.35}
// called for every moment of flying. Gives what just happened: hit, up, done
function check(p){const r=out;out=[];const L=here();if(!L||p.wet||!A.crumble.on())return r;const[u,v]=A.now().back(p.x,p.y),x=u-L.c.at[0],z=-(v-L.c.at[1]),y=p.z-L.c.up,d=Math.hypot(x,z);
 if((L.state==='whole'||L.state==='down')&&L.top>0&&y<L.top+2&&d<wide(L.c,clamp(y,0,tall(L.c)))+4.6){knock(L,p,x,y,z);r.push('hit')}return r}
const q1=new T.Quaternion(),GRAV=30;
function tick(p,dt,time){const L=here();if(!L||L.state==='whole'||dt<=0)return;const R=A.now(),c=L.c;L.t+=dt;
 if(L.state==='down'){let busy=false;for(const b of L.bits){if(b.st==='wait'){busy=true;b.wait-=dt;if(b.wait<=0)b.st='fall';else continue}if(b.st==='float')continue;if(b.st!=='fall')continue;busy=true;b.v.y-=GRAV*dt;b.p.addScaledVector(b.v,dt);b.q.premultiply(q1.setFromAxisAngle(b.ax,b.w*dt));
   const[e,n]=R.fwd(c.at[0]+b.p.x,c.at[1]-b.p.z),onLand=R.env.land(e,n);let floor=(onLand>=0?onLand:0)-c.up+b.half*(onLand>=0?.95:.2);if(b.v.y<0&&b.p.y<130&&onLand>=0&&!b.through&&R.env.solid(e,n,b.p.y+1.2)){ // a wide roof can hold a block. It slides off anything narrow
     const roof=b.p.y<55&&[[5,0],[-5,0],[0,5],[0,-5]].filter(q=>R.env.solid(e+q[0],n+q[1],b.p.y+1.2)&&!R.env.solid(e+q[0],n+q[1],b.p.y+9)).length>3;if(roof)floor=b.p.y;else{b.v.y=5+Math.random()*5;b.v.x*=-.8;b.v.z*=-.8;b.through=true}}
   if(b.p.y<=floor&&b.v.y<0){b.p.y=floor;if(onLand<0){wet(L,b.p.x,b.p.z,1);b.st='float';b.v.set(0,0,0)}else{if(b.hops<3)dust(L,b.p.x,b.p.y,b.p.z,b.hops?1:2,.6);b.hops++;b.v.set(b.v.x*.5,-b.v.y*.26,b.v.z*.5);b.w*=.5;if(b.hops>3||b.v.y<2.5){b.st='rest';b.v.set(0,0,0)}}}
   place(L,b,true)}
  if(busy)L.t=0;else if(L.t>4.5){L.state='up';L.t=0;out.push('up');L.bits.filter(b=>b.st==='rest'||b.st==='float').sort((a,b)=>a.z-b.z).forEach((b,i)=>{b.st='rise';b.home2=false;b.t0=i*.055;b.a=b.p.clone();b.b=b.q.clone()})}}
 else{let left=0;for(const b of L.bits)if(b.st==='rise'){const k=clamp((L.t-b.t0)/.85,0,1),e=k*k*(3-2*k);left+=k<1;b.p.set(mix(b.a.x,b.home[0],e),mix(b.a.y,b.home[1],1-(1-k)**3)+Math.sin(k*Math.PI)*6,mix(b.a.z,b.home[2],e));b.q.copy(b.b).slerp(q1.identity(),e);place(L,b,true);if(k>=1&&!b.home2){b.home2=true;paintBit(L,b,false)}}
  if(!left){settle(L);dust(L,0,2,0,8,.8);out.push('done')}}}
// when they can't crumble, the towers are as solid as everything else
const solid=(name,u,v,z)=>{const c=TOWERS[name];return!!c&&!A.crumble.on()&&z<tall(c)+c.up&&Math.hypot(u-c.at[0],v-c.at[1])<wide(c,clamp(z-c.up,0,tall(c)))+1.6},top=(name,u,v)=>{const c=TOWERS[name];return c&&!A.crumble.on()&&Math.hypot(u-c.at[0],v-c.at[1])<c.shape[0][1]+12?tall(c)+c.up:0};
// where to look to watch it: x, y in the world
const spot=()=>{const L=here();return L?A.now().fwd(...L.c.at):null};
A.crumble={TOWERS,on:()=>false,take,shade,build,reset,check,solid,top,spot,here,tall,wide,busy:()=>{const L=here();return!!L&&L.state!=='whole'}};A.extra.push(tick);
})();
