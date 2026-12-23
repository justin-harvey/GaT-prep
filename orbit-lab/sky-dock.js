// Sky Lab: the floating dock for Flight School, with Gizmo, a fuel pump, a windsock and a pelican.
// Everything here is placed in the plane's own directions: x right, y up from the water, z back toward the tail. The plane sits at [0, 0].
(()=>{
'use strict';
const W=SEAWORLD,S=SKYSIM,A=W.air,D=Math.PI/180,{clamp,mix}=S,T=THREE,TOP=.5;let K,P,dock=null,sock=null,hose=null,giz=null,bird=null,home=null,ropes=null;
const HERE=document.currentScript.src.replace(/[^/]*$/,''),script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=HERE+src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(src))};document.head.append(s)});
const PUMP=[-5.7,-7.1],CAP=[-.42,3.02,-2.35],POLE=[-8.1,-7.4],SIZE=.55;
function build(){K=W.kit;P=W.parts;const{paint,join,toy,col}=K,{box,cyl,ball,beam}=W.city.shapes,wood=['#e0a866','#d49a58','#e8b678','#cf9150'],g=[],r=[];dock=new T.Group();
 // planks, floats and posts
 for(let i=0,z=-8.6;z<9.2;i++,z+=.62){const far=z>6.2;g.push(box(far?12.6:5.9,.16,.56,far?-2.75:-6.1,TOP-.08,z,wood[(i*7)%4]))}
 g.push(box(.3,.5,17.6,-3.3,TOP-.36,.3,'#8a5a34'),box(.3,.5,17.6,-8.9,TOP-.36,.3,'#8a5a34'),box(12.4,.5,.3,-2.75,TOP-.36,6.2,'#8a5a34'),box(12.4,.5,.3,-2.75,TOP-.36,9,'#8a5a34'));
 for(const[x,z]of[[-3.25,-8.3],[-8.95,-8.3],[-8.95,.4],[-8.95,8.9],[3.35,8.9],[3.35,6.4]]){g.push(cyl(.2,.22,2.5,x,.55,z,'#8a5a34',10),cyl(.26,.26,.16,x,1.84,z,'#ffffff',10))}
 for(const z of[-4.6,-1,2.6])r.push(paint(new T.TorusGeometry(.32,.13,8,16).rotateY(Math.PI/2).translate(-3.08,TOP-.1,z),'#3b3550'));
 // the fuel pump: a red box with a dial and a yellow hat
 const[a,b]=PUMP;g.push(box(1.05,2,.8,a,TOP+1,b,'#e63946'),box(1.2,.16,.95,a,TOP+.08,b,'#3b3550'),box(1.2,.2,.95,a,TOP+2.1,b,'#ffd93d'),box(.62,.62,.06,a+.02,TOP+1.45,b+.42,'#ffffff'),box(.06,.62,.6,a-.55,TOP+1.45,b,'#ffffff'));r.push(ball(.3,a,TOP+2.5,b,'#ffd93d',2));
 // Gizmo's tool box, a crate and a life ring
 g.push(box(.95,.42,.5,-8.0,TOP+.21,4.6,'#2F80ED'),box(.5,.08,.1,-8.0,TOP+.56,4.6,'#3b3550'),box(1.1,1,1.1,-7.9,TOP+.5,7.8,'#d49a58'),box(1.18,.14,1.18,-7.9,TOP+1,7.8,'#b87b45'));r.push(paint(new T.TorusGeometry(.42,.14,8,20).rotateY(.5).translate(-8.55,1.15,.4),(x,y,z)=>(y-1.15)*(z-.4)>0?col('#ffffff'):col('#ff7a1f')));
 g.push(cyl(.07,.1,5.4,POLE[0],TOP+2.7,POLE[1],'#ffffff',8));r.push(ball(.15,POLE[0],TOP+5.45,POLE[1],'#ffd93d',2));
 dock.add(toy(join(g),{flat:1}),toy(join(r),{}));
 // the windsock: open at the big end, striped, and it streams away from the wind
 const n=22,L=2.7,R=[.62,.3],q=new T.CylinderGeometry(R[1],R[0],L,16,n,true).rotateX(Math.PI/2).translate(0,0,L/2);sock=new T.Group();const sm=toy(paint(q,(x,y,z)=>Math.floor(z/L*5)%2?col('#ffffff'):col('#ff7a1f')),{});sm.traverse(o=>{if(o.isMesh&&o.material.side!==T.BackSide){o.material=o.material.clone();o.material.side=T.DoubleSide}});sock.add(sm,toy(paint(new T.TorusGeometry(.63,.06,8,24),'#3b3550'),{}));sock.position.set(POLE[0]+.1,TOP+4.7,POLE[1]);dock.add(sock);
 // the hose from the pump to the tank
 const c=new T.CatmullRomCurve3([[a+.5,TOP+1.3,b+.2],[a+1.4,TOP+.35,b+.9],[-3,TOP+.5,-5],[-1.6,2.4,-3.4],[CAP[0]-.1,CAP[1]+.5,CAP[2]-.1],[CAP[0],CAP[1],CAP[2]]].map(p=>new T.Vector3(...p)));hose=new T.Group();hose.add(toy(join([paint(new T.TubeGeometry(c,40,.085,8),'#3b3550'),cyl(.13,.1,.5,CAP[0],CAP[1]+.2,CAP[2],'#ffd93d',10)]),{}));hose.visible=false;dock.add(hose);
 // ropes that hold the plane
 ropes=toy(join([beam([-3.2,.9,-3],[-2,.95,-2.6],.07,'#fff3dc'),beam([-3.2,.9,2.6],[-2,.95,2],.07,'#fff3dc')]),{flat:1,ink:.5});dock.add(ropes);dock.visible=false;P().scene.add(dock)}
// ---------- Gizmo ----------
async function load(){if(!dock)build();const jobs=[];
 if(!giz&&window.BrainCharacters)jobs.push(BrainCharacters.load('gizmo').then(h=>{W.dress(h);h.object.scale.setScalar(SIZE);dock.add(h.object);h.play('Idle');giz={h,x:0,z:0,a:0,path:[],face:0};put(-5,4,0)}).catch(()=>{}));
 if(!bird)jobs.push((async()=>{if(!W.smooth){await script('ocean-smooth.js');W.smooth.init(K)}await W.smooth.load('pelican');const m=W.smooth.make('pelican',true);if(!m)return;bird={m,a:{m,d:{move:'stand',act:'headup',actT:3},st:'idle',x:0,y:0,h:0,ph:0,k:{},i:0,big:1.3},t:0};m.root.scale.setScalar(1.3);m.root.visible=false;P().scene.add(m.root)})().catch(()=>{bird=null}));
 await Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,9000))])}
const put=(x,z,a)=>{if(giz){Object.assign(giz,{x,z,a,face:a,path:[]})}};
// rolls along the dock, around the end of the wing, then turns to face a direction (degrees, 0 looks back toward the tail)
const lane=-7.9;function go(x,z,face){if(!giz)return;const far=Math.min(giz.z,z)<1.6&&Math.max(giz.z,z)>-2.6&&Math.abs(giz.z-z)>1.5,p=[];if(far){const up=z<giz.z;if(giz.x>lane+.6)p.push([lane,clamp(giz.z,up?2:-9,up?9:-3.2)]);p.push([lane,up?-3:2])}p.push([x,z]);giz.path=p;giz.face=face}
const act=n=>{if(giz&&!P().still.matches)giz.h.play(n,{once:true})};
// ---------- The pelican on the wing ----------
const PERCH=[-4.1,2.22,-.75];function perch(on){if(!bird)return false;bird.t=0;bird.fly=false;bird.on=on;bird.a.d.move='stand';bird.a.st='idle';bird.a.k={};bird.m.root.visible=on;bird.m.root.rotation.set(0,0,0);bird.m.root.scale.setScalar(1.3);return true}
function shoo(){if(bird&&bird.on&&!bird.fly){bird.fly=true;bird.t=0;bird.a.st='fly'}}
// ---------- Every moment ----------
function tick(p,dt,t,s){if(!dock||!dock.visible)return;const H=home,dx=H.x-p.x,dy=H.y-p.y,far=Math.hypot(dx,dy);if(!A.school||far>420){hide();return}
 dock.position.set(dx,Math.sin(t*1.1)*.03,-dy);dock.rotation.y=-H.h*D;const w=Math.sin(t*2.3)*.12+Math.sin(t*3.7)*.06;sock.rotation.set(.10+Math.sin(t*4.1)*.05,w,0);
 if(giz){const G=giz;let mv=0;if(G.path.length){const[x,z]=G.path[0],X=x-G.x,Z=z-G.z,d=Math.hypot(X,Z),v=5.2*dt;if(d<=v){G.x=x;G.z=z;G.path.shift()}else{G.x+=X/d*v;G.z+=Z/d*v}mv=1;G.want=d>.05?Math.atan2(X,Z)/D:G.a}else G.want=G.face;G.a=S.norm(G.a+S.wrap(G.want-G.a)*(1-Math.exp(-dt*9)));G.h.object.position.set(G.x,TOP+2*SIZE+Math.abs(Math.sin(t*16))*.05*mv,G.z);G.h.object.rotation.set(0,G.a*D,mv*Math.sin(t*11)*.03);if(!P().still.matches)G.h.update(dt)}
 if(bird&&bird.on){const b=bird,a=b.a,R=b.m.root,h=-H.h*D;b.t+=dt;a.ph+=dt;let[x,y,z]=PERCH,yaw=2.5;if(b.fly){const k=b.t,u=clamp(k/1.1,0,1);x-=k*k*2.2;z-=k*k*3.6;y+=.35*u+k*k*1.15;yaw=mix(2.5,.55,u);if(k>5){b.on=false;R.visible=false}}
  const c=Math.cos(H.h*D),n=Math.sin(H.h*D);a.x=0;a.y=0;a.h=0;W.smooth.force=0;W.smooth.pose(a,dt,0,{x:0,y:-20,h:0});R.position.set(dx+x*c-z*n,p.z-2.2+y,-dy+x*n+z*c);R.rotation.y=h+yaw;R.rotation.z=b.fly?.12:0}}
function hide(){if(dock)dock.visible=false;if(bird){bird.on=false;bird.m.root.visible=false}}
function show(p){if(!dock)build();home={x:p.x,y:p.y,h:p.h};dock.visible=true;ropes.visible=true;hose.visible=false}
// is a spot inside the dock? so the plane bumps it gently
const inside=(x,y,z)=>{if(!dock||!dock.visible||z>4||!home)return false;const a=home.h*D,dx=x-home.x,dy=y-home.y,r=dx*Math.cos(a)-dy*Math.sin(a),b=-(dx*Math.sin(a)+dy*Math.cos(a));return r>-9.2&&r<-2.9&&b>-9&&b<9.4||r>-9.2&&r<3.6&&b>6&&b<9.4};
A.dock={load,show,hide,go,put,act,perch,shoo,inside,CAP,POLE,TOP,hose:v=>{if(hose)hose.visible=v},ropes:v=>{if(ropes)ropes.visible=v},gizmo:()=>giz,bird:()=>bird,busy:()=>!!(giz&&giz.path.length)};A.extra.push(tick);
})();
