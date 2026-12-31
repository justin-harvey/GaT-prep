// Dig Lab, the physics: ground you can dig, a bulldozer, an excavator, a dump truck and tumbling crates. No drawing here.
// x is right, z is toward the viewer, y is up, in meters. A machine with heading h faces (sin h, -cos h).
// Dirt is a grid of heights. Moving it never makes or loses any: what the blade cuts is laid down in front of it.
(root=>{
'use strict';
const N=161,C=.4,HALF=32,A=C*C,FLOOR=-4;
const H=new Float32Array(N*N),H0=new Float32Array(N*N),L=new Float32Array(N*N),T=new Float32Array(N*N); // height, first height, loose depth, track marks
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const G={N,C,HALF,H,H0,L,T,FLOOR,dirty:null,clamp,lerp,wrap};
const touch=(i,j)=>{const d=G.dirty;if(!d)G.dirty=[i,j,i,j];else{if(i<d[0])d[0]=i;if(j<d[1])d[1]=j;if(i>d[2])d[2]=i;if(j>d[3])d[3]=j}};
const gi=x=>(x+HALF)/C,ok=(i,j)=>i>2&&j>2&&i<N-3&&j<N-3;
G.at=(x,z)=>{const a=clamp(gi(x),0,N-1.001),b=clamp(gi(z),0,N-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;return lerp(lerp(H[k],H[k+1],u),lerp(H[k+N],H[k+N+1],u),v)};
// lay loose dirt down at a point. v is cubic meters
G.add=(x,z,v)=>{const a=clamp(gi(x),3,N-5),b=clamp(gi(z),3,N-5),i=a|0,j=b|0,u=a-i,w=b-j,h=v/A;for(const[p,q,f]of[[0,0,(1-u)*(1-w)],[1,0,u*(1-w)],[0,1,(1-u)*w],[1,1,u*w]]){const k=(j+q)*N+i+p;H[k]+=h*f;L[k]+=h*f}touch(i,j);touch(i+1,j+1)};
// dirt slides when it is too steep. Loose dirt slides at about 33 degrees, packed ground stands much steeper
G.relax=(i0,j0,i1,j1,n=1)=>{i0=Math.max(3,i0|0);j0=Math.max(3,j0|0);i1=Math.min(N-4,i1|0);j1=Math.min(N-4,j1|0);const LS=.62*C,FS=3.2*C;
 for(;n--;)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i;for(const m of[k+1,k-1,k+N,k-N]){const d=H[k]-H[m];if(d<=LS)continue;const l=L[k];let q=0;if(l>.004)q=Math.min((d-LS)*.24,l);else if(d>FS)q=(d-FS)*.2;if(q<.0008)continue;H[k]-=q;L[k]=Math.max(0,l-q);H[m]+=q;L[m]+=q;touch(i,j);touch(m%N,m/N|0)}}};
G.volume=()=>{let v=0;for(let k=0;k<N*N;k++)v+=H[k];return v*A};
G.reset=f=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=i*C-HALF,z=j*C-HALF,e=clamp((HALF-Math.max(Math.abs(x),Math.abs(z))-1)/4,0,1);H[k]=H0[k]=(Math.sin(x*.21+1)*Math.cos(z*.17)*.09+Math.sin(x*.47+z*.36)*.04)*e;L[k]=T[k]=0}if(f)f(G);G.dirty=[0,0,N-1,N-1]};
// shape the ground before play: f(x,z,h) gives the new height and maybe how much of it is loose
G.shape=f=>{for(let j=3;j<N-3;j++)for(let i=3;i<N-3;i++){const k=j*N+i,r=f(i*C-HALF,j*C-HALF,H[k]);if(r===undefined)continue;const[h,l]=Array.isArray(r)?r:[r,0];H[k]=h;L[k]=l;if(!l)H0[k]=h}};
const fit=(o,dt,half,wide)=>{ // sit a tracked machine on the ground
 const s=Math.sin(o.h),c=-Math.cos(o.h),q=(f,r)=>G.at(o.x+s*f-c*r,o.z+c*f+s*r);let a=0,b=0,l=0,r=0;
 for(const f of[.45,.75,1]){a+=q(half*f,-wide)+q(half*f,wide);b+=q(-half*f,-wide)+q(-half*f,wide);l+=q(half*f,-wide)+q(-half*f,-wide);r+=q(half*f,wide)+q(-half*f,wide)}
 const y=(a+b)/12,p=Math.atan((a-b)/6/(half*1.47)),w=Math.atan((r-l)/6/(wide*2)),e=1-Math.exp(-dt*7);o.y+=(y-o.y)*(1-Math.exp(-dt*12));o.pitch+=(p-o.pitch)*e;o.roll+=(w-o.roll)*e;
 if(Math.abs(o.v)>.05||Math.abs(o.w)>.05)for(const k of[-half*.8,0,half*.8])for(const m of[-wide,wide]){const i=Math.round(gi(o.x+s*k-c*m)),j=Math.round(gi(o.z+c*k+s*m));if(ok(i,j)){const n=j*N+i;if(T[n]<1){T[n]=Math.min(1,T[n]+dt*2);touch(i,j)}}}};
const go=(o,dt)=>{o.h=wrap(o.h+o.w*dt);o.x=clamp(o.x+Math.sin(o.h)*o.v*dt,-27,27);o.z=clamp(o.z-Math.cos(o.h)*o.v*dt,-27,27);o.trail=(o.trail||0)+o.v*dt;o.tl=(o.tl||0)+(o.v+o.w*1.1)*dt;o.tr=(o.tr||0)+(o.v-o.w*1.1)*dt};
const bump=(o,R,solids)=>{for(const s of solids){const dx=o.x-s.x,dz=o.z-s.z,d=Math.hypot(dx,dz),m=R+s.r;if(d<m&&d>.01){o.x=s.x+dx/d*m;o.z=s.z+dz/d*m;o.hit=1}}};

// ---------- Bulldozer ----------
const GEAR=[0,1.05,1.8,2.9]; // meters a second, close to a real medium dozer
G.dozer=()=>({kind:'dozer',x:0,z:0,y:0,h:0,v:0,w:0,pitch:0,roll:0,lift:.35,tilt:0,ang:0,pile:0,lf:0,slip:0,rpm:0,on:false,park:true,gear:2,thr:1,temp:.2,hit:0,edge:.35,bx:0,bz:0});
G.BLADE={f:2.75,half:1.95,lo:-.45,hi:1.15,tilt:.16,ang:.44};
// I: drive, steer, lift, tilt, turn (blade angle), all -1 to 1, and decel, brake 0 to 1. o.fun is the easy machine
G.stepDozer=(d,I,dt,o={})=>{const B=G.BLADE,fun=o.fun?1:0,run=d.on?1:0,thr=fun?1:d.thr;d.hit=0;
 const hyd=run*(.5+.5*thr)*(fun?1.25:1);
 d.lift=clamp(d.lift+I.lift*.75*hyd*dt,B.lo,B.hi);d.tilt=clamp(d.tilt+I.tilt*.16*hyd*dt,-B.tilt,B.tilt);d.ang=clamp(d.ang+I.turn*.4*hyd*dt,-B.ang,B.ang);
 const steady=o.assist??0,sp=d.pitch*(1-steady),sr=d.roll*(1-steady*.8),a=d.h+d.ang,nx=Math.sin(a),nz=-Math.cos(a),rx=-nz,rz=nx;
 const cx=d.x+Math.sin(d.h)*B.f,cz=d.z-Math.cos(d.h)*B.f,base=d.y+Math.tan(sp)*B.f+d.lift;d.edge=base;d.bx=cx;d.bz=cz;
 // what the blade is pushing
 const i0=Math.floor(gi(cx-2.8)),i1=Math.ceil(gi(cx+2.8)),j0=Math.floor(gi(cz-2.8)),j1=Math.ceil(gi(cz+2.8));let pile=0,cut=0;const back=d.v<-.02;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!ok(i,j))continue;const k=j*N+i,px=i*C-HALF-cx,pz=j*C-HALF-cz,n=px*nx+pz*nz,s=px*rx+pz*rz;if(s>B.half||s<-B.half)continue;const e=base+s*(Math.tan(sr)+d.tilt),x=H[k]-e;if(x<=0)continue;
  if(n>.15&&n<1.7)pile+=x*A;
  if(!run&&Math.abs(d.v)<.02)continue;
  if(!back&&n>-.42&&n<=.15&&d.v>.02){let q=Math.min(x,1.2);if(H[k]-q<FLOOR)q=0;if(!q)continue;H[k]-=q;L[k]=Math.max(0,L[k]-q);touch(i,j);const f=.52-n,z=Math.sin(d.ang)*.9;G.add(px+cx+nx*f+rx*z,pz+cz+nz*f+rz*z,q*A);cut+=q*A}
  else if(back&&n>-.3&&n<=.25&&L[k]>.01){const q=Math.min(x,.03,L[k]);H[k]-=q;L[k]-=q;touch(i,j);G.add(px+cx-nx*.5,pz+cz-nz*.5,q*A)}}
 d.pile+=(pile-d.pile)*Math.min(1,dt*8);d.cut=cut/dt;d.lf=d.pile/(fun?9:4.4);
 if(cut||back)G.relax(i0-3,j0-3,i1+3,j1+3,2);
 // drive
 const decel=fun?0:I.decel||0,stop=d.park||!run||(I.brake||0)>.5,top=(fun?3.1:GEAR[d.gear])*(fun?1:lerp(.35,1,thr))*(1-decel*.85);let k=1;if(I.drive>0)k=d.lf<1?1-.55*d.lf:Math.max(fun*.4,.45-(d.lf-1)*1.6);
 const hill=clamp(1-Math.max(0,Math.sin(d.pitch)*Math.sign(I.drive||1))*1.5,.15,1),want=stop?0:I.drive*top*k*hill*(I.drive<0?1.1:1);
 d.slip=run&&!stop&&I.drive>.3&&d.lf>1?clamp((d.lf-1)*2,0,1):0;d.v+=clamp(want-d.v,-dt*(stop?5:2.6),dt*2.2);
 const tw=stop?0:I.steer*(fun?.85:.5)*(fun?1:lerp(.45,1,thr)*(1-decel*.6))*(1-.6*clamp(d.lf,0,1));d.w+=clamp(tw-d.w,-dt*2.5,dt*2.5);
 const idle=700,rw=run?lerp(idle,2000,thr)*(1-decel*.6)-clamp(d.lf,0,1.4)*(I.drive>.1?330:0):0;d.rpm+=(Math.max(run?620:0,rw)-d.rpm)*Math.min(1,dt*3.5);d.temp+=((run?.45+.3*clamp(d.lf,0,1)*(I.drive>.1?1:0):.1)-d.temp)*dt*.05;
 go(d,dt);if(o.solids)bump(d,2,o.solids);fit(d,dt,1.55,1.02);return cut};

// ---------- Excavator ----------
const X={L1:5.2,L2:2.7,L3:1.35,px:.35,py:1.75,wide:.7,cap:.95,b:[-.75,1.05],s:[.55,2.55],k:[-.55,2.35]};G.X=X;
G.digger=()=>({kind:'digger',x:0,z:0,y:0,h:0,v:0,w:0,pitch:0,roll:0,sw:0,b:.62,s:1.75,k:1.5,vs:0,vb:0,vk:0,vw:0,load:0,rpm:0,on:false,park:false,lock:true,thr:1,gear:1,temp:.2,block:0,hit:0});
G.arm=e=>{const a=e.b,b=a-e.s,c=b-e.k,r1=X.px+X.L1*Math.cos(a),y1=X.py+X.L1*Math.sin(a),r2=r1+X.L2*Math.cos(b),y2=y1+X.L2*Math.sin(b),q=e.h+e.sw,s=Math.sin(q),z=-Math.cos(q),p=(r,y)=>({x:e.x+s*r,y:e.y+y,z:e.z+z*r,r});return{phi:c,elbow:p(r1,y1),wrist:p(r2,y2),tip:p(r2+X.L3*Math.cos(c),y2+X.L3*Math.sin(c)),dx:s,dz:z}};
// how much dirt stays in at this tilt: 1 when the bucket is curled, 0 when it hangs open
G.hold=phi=>clamp((-phi-1.25)/.8,0,1);
// angles that put the wrist r out and y up (from the tracks) with the bucket pointing at phi
G.reach=(r,y,phi)=>{const dx=r-X.px,dy=y-X.py,D=clamp(Math.hypot(dx,dy),2.75,X.L1+X.L2-.05),q=Math.atan2(dy,dx),b=q+Math.acos(clamp((X.L1*X.L1+D*D-X.L2*X.L2)/(2*X.L1*D),-1,1)),s=Math.PI-Math.acos(clamp((X.L1*X.L1+X.L2*X.L2-D*D)/(2*X.L1*X.L2),-1,1));return{b:clamp(b,...X.b),s:clamp(s,...X.s),k:clamp(b-s-phi,...X.k)}};
// I: swing (right +), boom (up +), stick (in +), curl (in +), left and right tracks
G.stepDigger=(e,I,dt,o={})=>{const fun=o.fun?1:0,run=e.on&&!(e.lock&&!fun)?1:0,thr=fun?1:lerp(.45,1,e.thr),f=run*thr,ez=(v,t,r)=>v+clamp(t-v,-r*dt,r*dt);e.block=0;e.hit=0;
 e.vw=ez(e.vw,I.swing*.95*f,2.4);e.vb=ez(e.vb,I.boom*(fun?.62:.44)*f,2.6);e.vs=ez(e.vs,I.stick*(fun?1:.7)*f,3.4);e.vk=ez(e.vk,I.curl*(fun?2:1.35)*f,7);
 const old=G.arm(e),was=[e.b,e.s,e.k],dep=a=>G.at(a.tip.x,a.tip.z)-a.tip.y;
 e.b=clamp(e.b+e.vb*dt,...X.b);e.s=clamp(e.s+e.vs*dt,...X.s);e.k=clamp(e.k+e.vk*dt,...X.k);let a=G.arm(e);
 const full=e.load>=X.cap-.01,inward=old.tip.r-a.tip.r>.25*(old.tip.y-a.tip.y)+1e-5; // teeth cut when they are pulled in. Pushed straight down, they only poke
 if(dep(a)>0&&a.tip.y<old.tip.y+1e-6&&(full&&a.tip.y<old.tip.y-1e-5&&e.vk<.1||a.tip.y<FLOOR+.1||dep(a)>(e.vk>.1?1.7:.6)||!inward&&e.vk<.1&&dep(a)>.35&&a.tip.y<old.tip.y-1e-5)||a.wrist.y<G.at(a.wrist.x,a.wrist.z)+.05&&a.wrist.y<old.wrist.y||a.tip.r<1.9&&a.tip.r<old.tip.r&&a.tip.y<e.y+2.6){[e.b,e.s,e.k]=was;e.vb*=.3;e.vs*=.3;e.vk*=.3;e.block=full?2:1;a=old}
 // never swing with the bucket in the ground
 if(Math.abs(e.vw)>.01){const sg=Math.sign(e.vw),sx=-a.dz*sg*.75,sz=a.dx*sg*.75;if(G.at(a.tip.x+sx,a.tip.z+sz)>a.tip.y+.22){e.vw=0;e.block=3}else{e.sw=wrap(e.sw+e.vw*dt);a=G.arm(e)}}
 // cut
 let cut=0;const r0=Math.min(a.wrist.r,a.tip.r)-.36,r1=Math.max(a.wrist.r,a.tip.r)+.36,mid=a.tip,R=1.8;
 if(run&&inward&&dep(a)>0&&e.load<X.cap)for(let j=Math.floor(gi(mid.z-R));j<=gi(mid.z+R);j++)for(let i=Math.floor(gi(mid.x-R));i<=gi(mid.x+R);i++){if(!ok(i,j))continue;const px=i*C-HALF-e.x,pz=j*C-HALF-e.z,r=px*a.dx+pz*a.dz,s=px*-a.dz+pz*a.dx;if(Math.abs(s)>X.wide||r<r0||r>r1)continue;const u=clamp((r-a.tip.r)/((a.wrist.r-a.tip.r)||1e-3),0,1),y=lerp(a.tip.y,a.wrist.y,Math.abs(a.wrist.r-a.tip.r)<.15?0:u),k=j*N+i;let q=Math.min(H[k]-y,.14,(X.cap-e.load)/A);if(q<=0||H[k]-q<FLOOR)continue;H[k]-=q;L[k]=Math.max(0,L[k]-q);touch(i,j);e.load+=q*A;cut+=q*A}
 if(cut)G.relax(gi(mid.x-2),gi(mid.z-2),gi(mid.x+2),gi(mid.z+2),2);
 // spill
 e.spill=0;const keep=G.hold(a.phi)*X.cap,over=a.tip.y-G.at(a.tip.x,a.tip.z);if(e.load>keep&&over>.3){const q=Math.min(e.load-keep,2.4*dt,e.load);e.load-=q;e.spill=q;const t=o.truck;if(t&&G.inBed(t,a.tip.x,a.tip.z)&&t.go===0){t.load+=q}else{G.add(a.tip.x,a.tip.z,q);if(o.onSpill)o.onSpill(q)}G.relax(gi(a.tip.x-2.4),gi(a.tip.z-2.4),gi(a.tip.x+2.4),gi(a.tip.z+2.4),2)}
 if(e.load<.003)e.load=0;
 // tracks
 const stuck=over<-.02,top=(fun?2.4:1.35)*f,l=stuck?0:I.left,r=stuck?0:I.right;if(stuck&&(I.left||I.right))e.block=4;e.v=ez(e.v,(l+r)/2*top,2);e.w=ez(e.w,(l-r)/2*top/1.15,2);
 const work=Math.max(...[e.vw,e.vb,e.vs,e.vk].map(Math.abs)),rw=e.on?lerp(800,1900,fun?1:e.thr)-(cut||e.block?260:work>.1?90:0):0;e.rpm+=(rw-e.rpm)*Math.min(1,dt*4);e.temp+=((e.on?.5:.1)-e.temp)*dt*.05;
 go(e,dt);if(o.solids)bump(e,2,o.solids);fit(e,dt,1.6,1.1);return cut};
// the easy excavator: aim r and swing, then Scoop and Dump run by themselves
G.easy=(e,I,dt)=>{const z=e.ez||(e.ez={r:6,act:null,t:0});const J={swing:0,boom:0,stick:0,curl:0,left:I.left||0,right:I.right||0},a=G.arm(e),g=G.at(e.x+a.dx*z.r,e.z+a.dz*z.r)-e.y;let R=z.r,Y,phi;
 const rest=Math.max(g+2.3,3.4);
 if(z.act){z.t+=dt;const t=z.t;if(z.act==='scoop'){if(t>1.5&&t<4&&e.load>X.cap*.93)z.t=4;if(t<1.5){R=z.r+.4;Y=g+1.75-t*.4;phi=-1.4}else if(t<3.1){const u=(t-1.5)/1.6;R=z.r+.4-u*1.7;Y=g+.86-u*.1;phi=-1.5-u*.7}else if(t<4){R=z.r-1.2;Y=g+.9+(t-3.1)*1.2;phi=-2.95}else{Y=rest;phi=-2.95;if(t>5)z.act=null}}else{Y=rest;phi=t<1.7?-.75:-2.9;if(t>2.4)z.act=null}}
 else{z.r=clamp(z.r+(I.out||0)*2.6*dt,4,7.3);R=z.r;Y=rest;phi=-2.95}
 const slow=z.act==='scoop'&&z.t<4;J.swing=slow?0:I.swing;const q=G.reach(R,Y,phi),p=(v,k)=>clamp((v)*k,-1,1);J.boom=p(q.b-e.b,13);J.stick=p(q.s-e.s,10);J.curl=p(q.k-e.k,7);return J};

// ---------- Dump truck. go: 0 waiting, 1 leaving, 2 gone, 3 coming back ----------
G.truck=(x,z,h)=>({x,z,h,hx:x,hz:z,load:0,cap:5,go:0,t:0,trips:0,y:0});
G.inBed=(t,x,z)=>{const dx=x-t.x,dz=z-t.z,s=Math.sin(t.h),c=-Math.cos(t.h),f=dx*s+dz*c,r=dx*-c+dz*s;return f>-3&&f<1.15&&Math.abs(r)<1.45};
G.stepTruck=(t,dt)=>{const s=Math.sin(t.h),c=-Math.cos(t.h);if(t.go===0){if(t.load>=t.cap){t.go=1;t.t=0;t.trips++;return'full'}}else{t.t+=dt;const u=t.t;if(t.go===1){const d=.9*u*u;t.x=t.hx+s*d;t.z=t.hz+c*d;if(u>6.5){t.go=2;t.t=0;t.load=0}}else if(t.go===2){if(u>1.5){t.go=3;t.t=0}}else{const v=1-Math.min(1,u/5),d=-38*v*v;t.x=t.hx+s*d;t.z=t.hz+c*d;if(u>=5){t.go=0;t.x=t.hx;t.z=t.hz;return'back'}}}t.y=G.at(clamp(t.x,-31,31),clamp(t.z,-31,31))};

// ---------- Crates that tumble ----------
G.crate=(x,z,y,s,c)=>({x,y,z,s,c,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,wx:0,wy:0,wz:0,rest:true});
G.stepCrates=(L,ms,dt)=>{let hit=0;for(const m of ms){const s=Math.sin(m.h),c=-Math.cos(m.h),f0=m.kind==='dozer'?3:1.7,hw=m.kind==='dozer'?2.05:1.35;for(const b of L){const dx=b.x-m.x,dz=b.z-m.z,f=dx*s+dz*c,r=dx*-c+dz*s,e=b.s/2;if(f<f0+e&&f>-1.9-e&&Math.abs(r)<hw+e&&b.y-e<m.y+(m.kind==='dozer'?1.6:2.6)){const sp=Math.max(1.2,Math.abs(m.v)*1.25);if(f>0){b.vx+=(s*sp-b.vx)*.5;b.vz+=(c*sp-b.vz)*.5;b.x+=s*Math.max(0,m.v)*dt*1.1;b.z+=c*Math.max(0,m.v)*dt*1.1}else{const g=Math.sign(r)||1;b.vx=-c*g*1.6;b.vz=s*g*1.6}if(b.rest){hit++;b.vy+=.7+Math.random();b.wx=(Math.random()-.5)*5;b.wz=(Math.random()-.5)*5;b.wy=(Math.random()-.5)*4;if(b.fix)m.v*=.94}b.rest=false}}
  if(m.kind==='digger'&&m.arm)for(const p of[m.arm.tip,m.arm.wrist])for(const b of L){const dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z,d=Math.hypot(dx,dy,dz),q=b.s*.6+.4;if(d<q&&d>.01){b.vx+=dx/d*2.2;b.vz+=dz/d*2.2;b.vy+=Math.max(0,dy/d)*1.5;if(b.rest){hit++;b.wx=(Math.random()-.5)*5;b.wz=(Math.random()-.5)*5}b.rest=false}}}
 for(const b of L){if(b.fix){if(b.rest)continue;b.fix=false}const e=b.s/2,g=G.at(b.x,b.z);let floor=g+e;for(const o of L)if(o!==b&&o.y<b.y-.3*b.s&&Math.abs(o.x-b.x)<b.s*.62&&Math.abs(o.z-b.z)<b.s*.62)floor=Math.max(floor,o.y+b.s);
  if(b.rest){if(b.y>floor+.06){b.rest=false;b.wx=(Math.random()-.5)*2;b.wz=(Math.random()-.5)*2}else continue}
  b.vy-=9.8*dt;b.x=clamp(b.x+b.vx*dt,-30,30);b.z=clamp(b.z+b.vz*dt,-30,30);b.y+=b.vy*dt;b.rx+=b.wx*dt;b.ry+=b.wy*dt;b.rz+=b.wz*dt;
  for(const o of L)if(o!==b){const dx=b.x-o.x,dy=b.y-o.y,dz=b.z-o.z,d=Math.hypot(dx,dz),m=(b.s+o.s)*.5;if(d<m&&Math.abs(dy)<m*.8&&d>.001){const q=(m-d)*.2;b.x+=dx/d*q;b.z+=dz/d*q;if(!o.rest){o.x-=dx/d*q;o.z-=dz/d*q}else if(!o.fix&&Math.hypot(b.vx,b.vz)>.6){o.rest=false;o.vx=b.vx*.6;o.vz=b.vz*.6;o.wx=(Math.random()-.5)*3;hit++}}}
  if(b.y<floor){if(b.vy<-1.5&&floor>g+e+.2){const q=Math.random()*6.283;b.vx+=Math.cos(q)*3.4;b.vz+=Math.sin(q)*3.4}b.y=floor;b.vy=b.vy<-1.5?-b.vy*.28:0;const q=Math.exp(-dt*5);b.vx*=q;b.vz*=q;const S=v=>Math.round(v/(Math.PI/2))*Math.PI/2,k=1-Math.exp(-dt*9);b.rx+=(S(b.rx)-b.rx)*k;b.rz+=(S(b.rz)-b.rz)*k;b.wx*=.8;b.wy*=.8;b.wz*=.8;if(Math.hypot(b.vx,b.vz)<.06&&!b.vy&&Math.abs(S(b.rx)-b.rx)+Math.abs(S(b.rz)-b.rz)<.03){b.rest=true;b.vx=b.vz=0;b.wx=b.wy=b.wz=0}}}return hit};

// ---------- A building of blocks that comes down in sections ----------
// tall: how many floors each section has, left to right. A section is 2 blocks wide and 4 deep. It is hollow, with walls and a roof.
// A block stays up if it stands on something, or hangs beside a steady block of its own section. A section that loses more than half
// of its bottom blocks can't hold itself up: it shakes, then it falls, bottom floor first.
G.building=(cx,cz,tall,s=1.05)=>{const W=tall.length*2,D=4,hi=(i,k)=>i<0||k<0||i>=W||k>=D?0:tall[i>>1],y=G.at(cx,cz),B={x:cx,z:cz,s,W,D,tall,blocks:[],at:new Map(),n:-1,dir:[0,-1],secs:tall.map((h,i)=>({i,h,x:cx+(i*2+1-W/2)*s,z:cz,all:0,base:0,down:false,go:false}))};
 for(let i=0;i<W;i++)for(let k=0;k<D;k++)for(let l=0;l<hi(i,k);l++){const open=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>hi(i+a,k+b)<=l);if(!open.some(v=>v)&&l<hi(i,k)-1)continue;const b=G.crate(cx+(i+.5-W/2)*s,cz+(k+.5-D/2)*s,y+s*(l+.5),s,i>>1),S=B.secs[i>>1],roof=l===hi(i,k)-1;Object.assign(b,{fix:true,i,k,l,roof,t:null,shake:0,face:open[2]?0:open[3]?2:open[0]?1:open[1]?3:-1});
  b.look=b.face<0||roof?0:l===0?(b.face===0&&(i===W/2||i===W/2-1)?2:0):l%2?1:0;S.all++;if(!l)S.base++;B.blocks.push(b);B.at.set(i+','+k+','+l,b)}return B};
G.stepBuilding=(B,dt,dir)=>{const ev=[];if(dir)B.dir=dir;let up=0;for(const b of B.blocks){if(b.fix)up++;if(b.t!==null&&b.fix){b.t-=dt;b.shake=b.t<.75?.05:0;if(b.t<=0){b.fix=b.rest=false;b.shake=0;const q=.16*b.l+Math.random()*.3;b.vx=B.dir[0]*q+(Math.random()-.5)*.5;b.vz=B.dir[1]*q+(Math.random()-.5)*.5;b.vy=-.3;b.wx=(Math.random()-.5)*2.4;b.wy=(Math.random()-.5)*2;b.wz=(Math.random()-.5)*2.4;ev.push({k:'fall',b})}}else if(!b.fix)b.shake=0}
 if(up===B.n)return ev;B.n=up;
 // sections with too little left at the bottom
 const left=B.secs.map(()=>[0,0]);for(const b of B.blocks)if(b.fix){left[b.c][0]++;if(!b.l)left[b.c][1]++}
 for(const S of B.secs)if(!S.go&&left[S.i][1]<S.base/2){S.go=true;ev.push({k:'crack',s:S});for(const b of B.blocks)if(b.fix&&b.c===S.i&&b.t===null)b.t=.75+b.l*.11+Math.random()*.08}
 // blocks with nothing under them: 2 is steady, 1 hangs next to a steady block, 0 falls
 const sup=new Map();let list=B.blocks.filter(b=>b.fix&&b.t===null).sort((a,b)=>a.l-b.l);const get=(i,k,l)=>{const b=B.at.get(i+','+k+','+l);return b&&b.fix&&b.t===null?b:null};
 for(let n=0;n<4;n++)for(const b of list){let v=b.l===0?2:0;const u=get(b.i,b.k,b.l-1);if(u)v=Math.max(v,sup.get(u)||0);if(v<1)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const o=get(b.i+a,b.k+c,b.l);if(o&&o.c===b.c&&(sup.get(o)||0)>1)v=1}sup.set(b,v)}
 for(const b of list)if(!sup.get(b)){b.t=.3+b.l*.09+Math.random()*.1}
 for(const S of B.secs)if(!S.down&&left[S.i][0]<=S.all*.3){S.down=true;ev.push({k:'down',s:S})}return ev};

// ---------- Grading: how close is the ground to the plan? plan(x,z) gives the height wanted, or null outside the job ----------
G.grade=(plan,tol)=>{let n=0,good=0,err=0,hi=0,lo=0;for(let j=3;j<N-3;j++)for(let i=3;i<N-3;i++){const t=plan(i*C-HALF,j*C-HALF);if(t===null)continue;const d=H[j*N+i]-t;n++;err+=Math.abs(d);if(Math.abs(d)<=tol)good++;else if(d>0)hi++;else lo++}return{pct:n?good/n:0,err:n?err/n:0,hi:n?hi/n:0,lo:n?lo/n:0,n}};
root.SIM=G;if(typeof module!=='undefined')module.exports=G;
})(typeof window!=='undefined'?window:globalThis);
