// Sky Lab: the inside of the seaplane. Two yokes (one for him, one for Captain Waffle), pedals, a throttle, a start key and six dials that all work.
// It is the "In the cockpit" camera in every city, and the classroom in Flight School (sky-school.js).
// Everything is placed in the plane's own directions: x right, y up, z back toward the tail. The inside is drawn on top of the picture of the world,
// with its own close-up camera. The names and places of the parts follow a real training plane (FAA, Pilot's Handbook of Aeronautical Knowledge).
(()=>{
'use strict';
const W=SEAWORLD,S=SKYSIM,A=W.air,D=Math.PI/180,{clamp,mix}=S,T=THREE,ME=-.44,PAL=.5; // ME: his seat. PAL: Captain Waffle's seat
let K,P,cabin=null,G=null,cam=null,lights=null,cv,cx,tex,yokes=[],pedals=[],lever,key,duck,toy=null,was=null,drawn='',drawT=0;
// where he looks: the eye, the look and how wide. tall: for upright screens. w: how much has to fit to each side of the middle. up: look higher on upright screens, so the part sits lower
const VIEW={fly:{eye:[ME,2.06,.92],look:[ME,1.74,-.6],fov:62,tall:78,w:.52},wide:{eye:[-.12,2.1,1.3],look:[-.02,1.5,-.6],fov:62,tall:82,w:.92},yoke:{eye:[ME,2.0,.86],look:[ME,1.38,-.5],fov:60,tall:68,w:.5},dials:{eye:[ME,1.62,.42],look:[ME,1.36,-.6],fov:52,tall:62,w:.48},feet:{eye:[ME,.93,-.12],look:[ME,.42,-1],up:.24,fov:62,tall:74,w:.4},throttle:{eye:[-.2,1.86,.62],look:[-.08,1.28,-.5],fov:54,tall:64,w:.44},key:{eye:[-.2,1.74,.45],look:[0,1.42,-.6],fov:50,tall:56,w:.36}};
// the parts he can touch: the middle, and how big
const DX=.3,DIAL={speed:[ME-DX,1.485],horizon:[ME,1.485],height:[ME+DX,1.485],fuel:[ME-DX,1.185],compass:[ME,1.185],engine:[ME+DX,1.185]},R=.135,FACE=-.545;
const SPOT={yoke:[ME,.96,-.1,.22],throttle:[.06,1.2,-.42,.12],key:[.09,1.47,-.5,.09],left:[ME-.15,.42,-.92,.13],right:[ME+.15,.42,-.92,.13]};for(const k in DIAL)SPOT[k]=[...DIAL[k],FACE,R];

function star(r){const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:false})}
function build(){K=W.kit;P=W.parts;const{paint,join,toy,col}=K,{box,cyl,ball,beam}=W.city.shapes,red='#e63946',cream='#fff6df',yel='#ffd93d',ink='#3b3550',wood='#b97a45',plum='#574a78';
 cabin=new T.Scene();G=new T.Group();cabin.add(G);cam=new T.PerspectiveCamera(60,1,.03,60);const q=P();lights=[q.sunL.clone(),q.hemi.clone()];cabin.add(...lights);if(lights[0].target)cabin.add(lights[0].target);
 // the nose, seen over the dashboard
 const nose=new T.LatheGeometry([[0,-3.75],[.5,-3.7],[.76,-3.3],[.9,-2.7],[1,-1.8],[1.06,-.6]].map(p=>new T.Vector2(p[0],p[1])),28).rotateX(Math.PI/2);nose.computeVertexNormals();nose.translate(0,.55,0);
 G.add(toy(paint(nose,(x,y,z)=>z<-2.9?col(yel):Math.abs(x)<.13?col(cream):col(red)),{}));
 // floor, walls and the soft rail around the top
 const g=[box(2.3,.08,3,0,.12,.1,wood),box(2.2,1.0,.08,0,.6,-1.32,plum)];for(let i=-4;i<5;i++)g.push(box(.02,.02,2.6,i*.25,.165,.1,'#8a5a34'));
 for(const k of[-1,1])g.push(box(.1,1.36,2.6,k*1.12,.8,.6,k<0?'#e9dcc0':'#e9dcc0'),box(.17,.13,2.4,k*1.11,1.5,.6,red),box(.05,.42,.9,k*1.06,.95,.35,plum));
 g.push(box(2.3,1.3,.1,0,.85,1.75,'#e9dcc0'));for(const k of[-1,1])g.push(box(.1,1.6,.75,k*1.1,.85,-1,plum));
 // the dashboard, with a hood that shades the dials
 g.push(box(2.2,.72,.12,0,1.31,-.625,plum),box(2.26,.07,.34,0,1.69,-.66,ink),box(2.2,.06,.1,0,.97,-.6,ink));
 // the frame of the windshield
 for(const[x,y]of[[-1.08,-.78],[1.08,.78]])g.push(beam([x,1.68,-.72],[y,2.5,-.28],.075,cream));g.push(beam([-.8,2.5,-.28],[.8,2.5,-.28],.075,cream),beam([.02,1.7,-.74],[.02,2.5,-.28],.035,cream));
 // the radio, a glove box and the box under the throttle
 g.push(box(.42,.2,.05,.52,1.5,-.55,ink),box(.24,.08,.02,.46,1.52,-.52,'#8ff0b0'),box(.44,.24,.03,.52,1.18,-.555,'#6b5c92'),box(.12,.03,.03,.52,1.24,-.53,yel),box(.24,.14,.34,.06,1.03,-.44,ink));
 for(const x of[.65,.7])g.push(paint(new T.CylinderGeometry(.018,.018,.03,10).rotateX(Math.PI/2).translate(x,x>.67?1.47:1.54,-.51),cream));
 // Captain Waffle's seat
 g.push(box(.72,.2,.5,PAL+.06,.62,.4,'#2F80ED'),box(.72,.3,.14,PAL+.06,.8,.68,'#2F80ED'));
 G.add(toy(join(g),{flat:1}));
 // glass, with two streaks of light
 const pane=(x0,x1,o)=>{const v=(x,y)=>{const k=(y-1.7)/.8,w=mix(1.05,.77,k);return[x*w,y,mix(-.72,-.28,k)]},a=v(x0+.12,1.74),b=v(x1+.12,1.74),c=v(x1-.12,2.46),d=v(x0-.12,2.46),s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));s.computeVertexNormals();const m=new T.Mesh(s,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false}));G.add(m)};pane(.42,.56,.2);pane(.6,.65,.2);
 // the dials are one picture that is painted again whenever a needle moves
 cv=document.createElement('canvas');cv.width=1024;cv.height=700;cx=cv.getContext('2d');tex=new T.CanvasTexture(cv);tex.anisotropy=8;const face=new T.Mesh(new T.PlaneGeometry(1.024*.92,.7*.92),new T.MeshBasicMaterial({map:tex,transparent:true}));face.position.set(ME,1.335,-.56);G.add(face);G.face=face;
 {const rings=[];for(const k in DIAL){const[x,y]=DIAL[k];rings.push(paint(new T.TorusGeometry(R+.008,.014,8,36).translate(x,y,-.55),'#d9d4ea'))}G.add(toy(join(rings),{ink:.6}))}
 // two yokes that move together: a wheel that is open at the top, on a rod
 const wheel=()=>{const l=[],a=new T.TorusGeometry(.2,.032,10,34,Math.PI*1.38).rotateZ(Math.PI*.81).scale(1.12,.92,1);l.push(paint(a,ink));for(const k of[-1,1]){const t=Math.PI*(k<0?.81:.19);l.push(ball(.05,Math.cos(t)*.224,Math.sin(t)*.184,0,yel,2),beam([k*.03,-.03,0],[k*.2,-.06,0],.045,ink))}l.push(paint(new T.CylinderGeometry(.075,.075,.07,20).rotateX(Math.PI/2),red),paint(star(.055),yel));return toy(join(l),{})};
 yokes=[ME,PAL].map(x=>{const o=new T.Group(),r=toy(paint(new T.CylinderGeometry(.03,.03,.62,10).rotateX(Math.PI/2).translate(0,0,-.31),'#b8b4cc'),{}),w=wheel(),t=new T.Group();t.rotation.x=-.42;t.add(w);o.add(r,t);o.position.set(x,.96,-.1);G.add(o);return{o,w}});
 // pedals
 for(const x of[ME,PAL])for(const k of[-1,1]){const o=new T.Group();o.add(toy(join([box(.19,.27,.05,0,0,0,x===ME?yel:cream),box(.15,.025,.02,0,.06,.03,ink),box(.15,.025,.02,0,0,.03,ink),box(.15,.025,.02,0,-.06,.03,ink),beam([0,-.02,-.03],[0,-.05,-.36],.05,'#b8b4cc')]),{flat:1}));o.position.set(x+k*.15,.42,-.92);o.rotation.x=-.5;G.add(o);pedals.push({o,k})}
 // the throttle: forward is more power
 lever=new T.Group();lever.add(toy(join([beam([0,0,0],[0,.2,0],.035,'#b8b4cc'),ball(.06,0,.23,0,red,2)]),{}));lever.position.set(.06,1.07,-.42);G.add(lever);
 // the key
 key=new T.Group();key.add(toy(join([paint(new T.CylinderGeometry(.03,.03,.05,14).rotateX(Math.PI/2),yel),box(.03,.12,.02,0,0,.035,yel)]),{}));key.position.set(.09,1.47,-.53);G.add(key);G.add(toy(paint(new T.CylinderGeometry(.075,.075,.02,24).rotateX(Math.PI/2).translate(.09,1.47,-.557),cream),{ink:.6}));
 sign('START',.16,.05,.09,1.352);sign('RADIO',.16,.05,.4,1.43);sign('THROTTLE',.2,.05,.06,1.05,-.262);
 // a rubber duck rides on the dashboard
 duck=new T.Group();duck.add(toy(join([ball(.075,0,.06,0,yel,2),ball(.052,0,.155,.03,yel,2),paint(new T.ConeGeometry(.022,.05,8).rotateX(Math.PI/2).translate(0,.15,.095),'#ff7a1f'),ball(.009,-.022,.172,.073,'#130d2b',1),ball(.009,.022,.172,.073,'#130d2b',1)]),{}));duck.position.set(.36,1.725,-.62);duck.rotation.y=-.35;G.add(duck);
 paintDials({speed:0,height:0,fuel:.95,roll:0,pitch:0,h:0,engine:0},null,true)}
function sign(t,w,h,x,y,z=-.55){const c=document.createElement('canvas');c.width=320;c.height=Math.round(320*h/w);const g=c.getContext('2d'),q=new T.CanvasTexture(c),d=()=>{g.clearRect(0,0,c.width,c.height);g.fillStyle='#fff6df';g.textAlign='center';g.textBaseline='middle';g.font=`${c.height*.92}px Bangers,Impact,sans-serif`;g.fillText(t,160,c.height*.55);q.needsUpdate=true};d();document.fonts&&document.fonts.load&&document.fonts.load('40px Bangers').then(()=>{d();drawn=''}).catch(()=>{});const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:q,transparent:true}));m.position.set(x,y,z);G.add(m)}

// ---------- The dials ----------
const INK='#130d2b',NAME={speed:'SPEED',horizon:'HORIZON',height:'HEIGHT',fuel:'FUEL',compass:'COMPASS',engine:'ENGINE'},WINDS=['N','NE','E','SE','S','SW','W','NW'];
function paintDials(v,hot,force){const s=[v.speed.toFixed(0),(v.height/5).toFixed(0),(v.fuel*40).toFixed(0),(v.roll*40).toFixed(0),(v.pitch*40).toFixed(0),v.h.toFixed(0),(v.engine*40).toFixed(0),hot].join();if(s===drawn&&!force)return;drawn=s;const g=cx,px=1024/(1.024*.92),at=k=>[512+(DIAL[k][0]-ME)*px,350-(DIAL[k][1]-1.335)*px],r=R*px;g.clearRect(0,0,1024,700);g.textAlign='center';g.textBaseline='middle';g.lineCap='round';
 const font=(n,b)=>{g.font=b?`${n}px Bangers,Impact,sans-serif`:`700 ${n}px "Comic Neue",system-ui,sans-serif`};
 for(const k in DIAL){const[x,y]=at(k);g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=k===hot?'#fff3b0':'#ffffff';g.fill();g.save();g.clip();
  const arc=(a,b,c,w=16)=>{g.beginPath();g.arc(0,0,r-16,a,b);g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.stroke();g.lineCap='round'},A0=Math.PI*.8,A1=Math.PI*2.2,needle=f=>{const a=mix(A0,A1,clamp(f,0,1));g.strokeStyle='#e63946';g.lineWidth=13;g.beginPath();g.moveTo(-Math.cos(a)*20,-Math.sin(a)*20);g.lineTo(Math.cos(a)*(r-42),Math.sin(a)*(r-42));g.stroke();g.fillStyle=INK;g.beginPath();g.arc(0,0,13,0,7);g.fill()},ticks=n=>{for(let i=0;i<=n;i++){const a=mix(A0,A1,i/n);g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(Math.cos(a)*(r-12),Math.sin(a)*(r-12));g.lineTo(Math.cos(a)*(r-30),Math.sin(a)*(r-30));g.stroke()}},label=(t,y=r*.80,n=33,c=INK)=>{font(n,1);g.fillStyle=c;g.fillText(t,0,y)},num=(t,n=44)=>{font(n);g.fillStyle=INK;g.fillText(t,0,r*.45)};
  if(k==='speed'){arc(A0,A1,'#cfe6ff');arc(mix(A0,A1,.12),mix(A0,A1,.7),'#7fdc9b');ticks(10);needle(v.speed/200);num(Math.round(v.speed));label('SPEED')}
  if(k==='height'){arc(A0,A1,'#cfe6ff');ticks(7);needle(v.height/1400);num(Math.round(v.height));label('HEIGHT')}
  if(k==='engine'){arc(A0,A1,'#cfe6ff');arc(mix(A0,A1,.08),mix(A0,A1,.85),'#7fdc9b');arc(mix(A0,A1,.85),A1,'#ffb347');ticks(5);needle(v.engine);label('ENGINE',r*.62)}
  if(k==='fuel'){arc(A0,mix(A0,A1,.2),'#ff8a8a');arc(mix(A0,A1,.2),A1,'#7fdc9b');ticks(4);needle(v.fuel);font(40,1);g.fillStyle=INK;g.fillText('E',-r*.5,r*.42);g.fillText('F',r*.5,r*.42);label('FUEL',r*.7)}
  if(k==='horizon'){g.save();g.rotate(-v.roll);const o=clamp(v.pitch/D/30,-1.1,1.1)*r*.7;g.fillStyle='#57b8ff';g.fillRect(-300,-600,600,600+o);g.fillStyle='#a9743f';g.fillRect(-300,o,600,600);g.fillStyle='#fff';g.fillRect(-300,o-4,600,8);for(const i of[-1,1]){g.fillRect(-28,o+i*r*.34-3,56,6)}g.restore();g.strokeStyle=INK;g.lineWidth=20;const w=()=>{g.beginPath();g.moveTo(-r*.62,0);g.lineTo(-r*.24,0);g.moveTo(r*.24,0);g.lineTo(r*.62,0);g.moveTo(0,0);g.lineTo(0,.1);g.stroke()};w();g.strokeStyle='#ffd93d';g.lineWidth=11;w();g.fillStyle='#fffffff0';g.fillRect(-r,r*.52,r*2,r);label('HORIZON',r*.70,30)}
  if(k==='compass'){g.save();g.rotate(-v.h*D);for(let i=0;i<24;i++){g.save();g.rotate(i*15*D);g.strokeStyle=INK;g.lineWidth=i%6?3:6;g.beginPath();g.moveTo(0,-r+12);g.lineTo(0,-r+(i%6?24:28));g.stroke();g.restore()}['N','E','S','W'].forEach((t,i)=>{g.save();g.rotate(i*90*D);font(46,1);g.fillStyle=i?INK:'#e63946';g.fillText(t,0,-r+54);g.restore()});g.restore();g.fillStyle='#e63946';g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.moveTo(0,-30);g.lineTo(20,24);g.lineTo(0,12);g.lineTo(-20,24);g.closePath();g.fill();g.stroke();g.fillStyle='#fffffff0';g.fillRect(-r,r*.52,r*2,r);label('COMPASS',r*.70,30)}
  g.restore();if(k===hot){g.beginPath();g.arc(0,0,r-5,0,7);g.strokeStyle='#ff8a3d';g.lineWidth=12;g.stroke()}g.restore()}
 tex.needsUpdate=true}

// ---------- Every moment ----------
const at={e:new T.Vector3(),l:new T.Vector3(),f:60,on:false},v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),m1=new T.Matrix4(),w1=new T.Vector3(),keep=new T.Vector3(),up=new T.Vector3(0,1,0),C=A.cabin={VIEW,SPOT,hot:null,demo:null,ped:0,fuel:.95,view:null};
C.inside=()=>!!(C.view||A.cam.mode===2&&!A.cam.at&&!A.cam.own&&!A.cam.nocab);
// what the dials say. demo lets the lesson move one needle
function reading(p,t){const off=p.off?0:1,o={speed:p.v*2.237,height:p.wet?0:Math.max(0,(p.z-S.FLOATS)*3.28),fuel:C.fuel,roll:p.wet?0:Math.atan2(Math.sin(p.roll),Math.cos(p.roll)),pitch:p.wet?0:p.pitch,h:p.h,engine:off*(.12+p.thr*.7+Math.sin(t*9)*.006)};const d=C.demo;if(d){d.t+=d.dt||0;const k=Math.sin(Math.min(1,d.t/2.6)*Math.PI);if(d.k==='speed')o.speed=k*120;if(d.k==='height')o.height=k*1000;if(d.k==='horizon'){o.roll=Math.sin(d.t*2.4)*.6*(d.t<2.6?1:0);o.pitch=k*.2}if(d.k==='compass')o.h=p.h+360*Math.min(1,d.t/2.6)**2*(3-2*Math.min(1,d.t/2.6));if(d.k==='fuel')o.fuel=mix(C.fuel,.12,k);if(d.t>2.7)C.demo=null}return o}
C.tick=(p,dt,t,plane)=>{const c=plane.c||[0,0,0],e=1-Math.exp(-dt*12);C.y=(C.y||0)+((p.yk??c[1])-(C.y||0))*e;for(const y of yokes){y.o.position.z=-.1+C.y*.12;y.w.rotation.z=-c[0]*.95}for(const d of pedals)d.o.position.z=-.92-.12*Math.max(0,c[2]*d.k);lever.rotation.x=mix(.62,-.62,p.thr);key.rotation.z+=((p.off?0:-1.4)-key.rotation.z)*e;duck.rotation.z=-p.roll*.5+Math.sin(t*(p.off?1.5:9))*(p.off?.03:.035);if(!p.wet)C.fuel=Math.max(.35,C.fuel-dt/2400);if(C.demo)C.demo.dt=dt;drawT-=dt;if(drawT<=0){drawT=.045;paintDials(reading(p,t),C.hot)}else if(C.demo)drawT-=dt};
// the camera sits in the plane and tips with it
C.camera=(main,dt,q,plane,tall)=>{const V=VIEW[C.view||'fly'],a=A.cam,k=at.on?1-Math.exp(-dt*3.6):1;v1.set(...V.eye);v2.set(...V.look);if(tall&&V.up)v2.y+=V.up;const f=Math.min(100,Math.max(tall?V.tall:V.fov,2/D*Math.atan(V.w/v1.distanceTo(v2)/main.aspect)));at.e.lerp(v1,k);at.l.lerp(v2,k);at.f+=(f-at.f)*k;at.on=true;plane.updateMatrixWorld(true);
 v2.copy(at.l).sub(at.e);if(a.yaw||a.pitch){const n=v2.length(),h=Math.atan2(v2.x,-v2.z)+a.yaw*D,b=clamp(Math.asin(v2.y/n)+a.pitch,-1.2,1.2);v2.set(Math.sin(h)*Math.cos(b)*n,Math.sin(b)*n,-Math.cos(h)*Math.cos(b)*n)}m1.lookAt(v1.set(0,0,0),v2,up);q1.setFromRotationMatrix(m1);
 main.position.copy(plane.localToWorld(v1.copy(at.e)));main.quaternion.copy(plane.quaternion).multiply(q1);const sh=C.shift||[0,0];main.fov=at.f;main.setViewOffset(q.res.x,q.res.y,sh[0]*q.res.x,sh[1]*q.res.y,q.res.x,q.res.y);main.updateProjectionMatrix();main.updateMatrixWorld(true);
 G.quaternion.copy(plane.quaternion);cam.fov=main.fov;cam.aspect=main.aspect;cam.quaternion.copy(main.quaternion);cam.position.copy(v1.copy(at.e).applyQuaternion(plane.quaternion));cam.setViewOffset(q.res.x,q.res.y,sh[0]*q.res.x,sh[1]*q.res.y,q.res.x,q.res.y);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)};
C.out=()=>{at.on=false};
const sit=(h,parent,x,y,z,s,ry)=>{if(h.object.parent!==parent)parent.add(h.object);h.object.position.set(x,y,z);h.object.scale.setScalar(s);h.object.rotation.set(0,ry,0);h.object.visible=true};
C.seat=(h,inside,plane)=>{if(!h)return;if(inside){const to=C.view?5.55:Math.PI+.75;C.face=C.face===undefined?to:C.face+(to-C.face)*.08;sit(h,G,PAL+.2,1.2,.02,.3,C.face)}else sit(h,plane,0,1.42,.62,.66,Math.PI)};
C.draw=(q,plane)=>{const R=q.G,L=lights,a=R.autoClear;L[0].intensity=q.sunL.intensity;L[0].color.copy(q.sunL.color);{const v=w1.set(-.35,.72,.6).normalize().applyQuaternion(G.quaternion);L[0].position.copy(v).multiplyScalar(10);keep.copy(q.U.sun.value);q.U.sun.value.copy(v)}L[1].intensity=q.hemi.intensity;L[1].color.copy(q.hemi.color);L[1].groundColor.copy(q.hemi.groundColor);R.autoClear=false;R.clearDepth();R.render(cabin,cam);R.autoClear=a;q.U.sun.value.copy(keep)}; // the light inside always comes over his shoulder, so every part is easy to see
// where a part is on the screen, and how big: {x, y, r, on}
C.at=(k,o)=>{const[x,y,z,r]=o||SPOT[k],c=P().G.domElement,w=c.clientWidth,h=c.clientHeight;w1.set(x,y,z).applyQuaternion(G.quaternion);const d=w1.distanceTo(cam.position);w1.project(cam);return{x:(w1.x*.5+.5)*w,y:(.5-w1.y*.5)*h,r:r/d/Math.tan(cam.fov*D/2)*h/2,on:w1.z<1&&w1.z>-1}};

// ---------- The little window: the same plane from outside, so he sees what each control does ----------
let hl=null;const toyAt={r:0,p:0,y:0,x:0,u:0,f:0};
C.toy=null; // {el, side}: el is the box on the page. side: the view from the side, for the four forces
function toyScene(){const{join,toy:tm}=K,{ball}=W.city.shapes;toy={s:new T.Scene(),c:new T.PerspectiveCamera(34,1,.5,300),l:[P().sunL.clone(),P().hemi.clone()],puffs:[]};toy.s.background=new T.Color('#7cc8ff').convertLinearToSRGB?new T.Color(.486,.784,1):null;toy.s.background=null;toy.s.add(...toy.l);if(toy.l[0].target)toy.s.add(toy.l[0].target);for(let i=0;i<9;i++){const m=tm(join([ball(1.5,0,0,0,'#ffffff',2),ball(1.1,1.6,-.2,0,'#ffffff',2),ball(1,-1.6,-.25,0,'#ffffff',2)]),{});m.k=i;toy.s.add(m);toy.puffs.push(m)}}
C.window=(q,plane,hero,p,dt,t)=>{const w=C.toy;if(!w||!w.el||!w.el.offsetWidth)return;if(!toy)toyScene();const R=q.G,b=w.el.getBoundingClientRect(),c=R.domElement.getBoundingClientRect(),k=q.res.x/c.width,Z=toyAt,cc=plane.c||[0,0,0],e=1-Math.exp(-dt*3),side=!!w.side,F=w.force;
 Z.r+=((side?0:cc[0]*.62)-Z.r)*e;Z.p+=((side?0:cc[1]*.4)-Z.p)*e;Z.y+=((side?0:clamp(cc[0]*.25+(w.ped?cc[2]*.5:0),-.6,.6))-Z.y)*e*.6;Z.u+=((F==='lift'?1.1:F==='weight'?-1.1:0)-Z.u)*e;Z.f+=((F==='thrust'?1.6:F==='drag'?-1.4:0)-Z.f)*e;
 const parent=plane.parent,pos=plane.position.clone(),rot=plane.rotation.clone(),hid=plane.children.map(o=>o.visible),hv=hero&&hero.object.visible;toy.s.add(plane);plane.children.forEach(o=>{o.visible=true});plane.position.set(0,Z.u+Math.sin(t*1.4)*.12,-Z.f);plane.rotation.set(Z.p,-Z.y,-Z.r);const pr=plane.prop.rotation.z;plane.prop.rotation.z=t*24;if(hero){C.seat(hero,false,plane)}
 toy.puffs.forEach((m,i)=>{const L=46,z=((i*L/9*1.9+t*(9+i%3*2))%L)-L/2;m.position.set(side?-((i*7)%9)*1.4-9:(i%2?1:-1)*(8+(i*5)%7*1.6),((i*5)%7-3)*2.1-(side?0:3),z);m.scale.setScalar(.75+(i%3)*.25)});
 // the part he is moving lights up green
 if(!hl)hl=K.mat({color:'#35e07c',glow:.45});const lit=(w.part==='ailerons'?plane.flaps.slice(0,2):w.part==='elevator'?plane.flaps.slice(2):w.part==='rudder'?[plane.rudder]:[]).flatMap(g=>{const l=[];g.traverse(o=>{if(o.isMesh&&o.material.side!==T.BackSide)l.push([o,o.material])});return l});for(const[o]of lit)o.material=hl;
 const cam=toy.c;cam.aspect=b.width/b.height;if(side){cam.position.set(24,2.2,0);cam.fov=cam.aspect>1.35?30:cam.aspect>1.1?42:54;cam.lookAt(0,.4,0)}else{cam.position.set(w.ped?0:-4.2,8.4,16.5);cam.fov=cam.aspect>1.1?40:46;cam.lookAt(0,.1,0)}cam.updateProjectionMatrix();
 toy.l[0].intensity=2.4;toy.l[0].color.set(0xffffff);toy.l[0].position.set(6,12,8);toy.l[1].intensity=1.5;const U=q.U,sun=U.sun.value.clone(),amb=U.amb.value.clone(),res=U.res.value.clone(),x=Math.round((b.left-c.left)*k),y=Math.round((c.bottom-b.bottom)*k),ww=Math.round(b.width*k),hh=Math.round(b.height*k);U.sun.value.set(side?.7:-.3,.75,.45).normalize();U.amb.value.setRGB(1,1,1);U.res.value.set(ww,hh);
 const old=new T.Color(),oa=R.getClearAlpha();R.getClearColor(old);R.setScissorTest(true);R.setViewport(x/R.getPixelRatio(),y/R.getPixelRatio(),ww/R.getPixelRatio(),hh/R.getPixelRatio());R.setScissor(x/R.getPixelRatio(),y/R.getPixelRatio(),ww/R.getPixelRatio(),hh/R.getPixelRatio());R.setClearColor(new T.Color(.486,.784,1),1);const ac=R.autoClear;R.autoClear=true;R.render(toy.s,cam);R.autoClear=ac;R.setScissorTest(false);R.setViewport(0,0,res.x/R.getPixelRatio(),res.y/R.getPixelRatio());R.setClearColor(old,oa);
 for(const[o,m]of lit)o.material=m;U.sun.value.copy(sun);U.amb.value.copy(amb);U.res.value.copy(res);parent.add(plane);plane.position.copy(pos);plane.rotation.copy(rot);plane.prop.rotation.z=pr;plane.children.forEach((o,i)=>{if(hid[i]!==undefined)o.visible=hid[i]});if(hero){C.seat(hero,C.inside(),plane);hero.object.visible=hv}plane.updateMatrixWorld(true)};
C.build=build;C.made=()=>!!G;C.group=()=>G;C.near=()=>at;
})();
