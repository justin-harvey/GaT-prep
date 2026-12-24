// Rules that the newer animal games share: a little math, bumpy ground, walking with a stick, and friends who walk by themselves.
// Works in a page (window.ANIMALRULES) and in node. x is east, y is north, z is up, in meters. h is the compass heading in degrees.
(function(root){
'use strict';
const D=Math.PI/180,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,norm=a=>(a%360+360)%360,wrap=a=>((a+180)%360+360)%360-180;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)};
const bumps=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const dice=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,((s^s>>>13)>>>0)/4294967296);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),to=(a,b)=>norm(Math.atan2(b.x-a.x,b.y-a.y)/D),ahead=(p,d,side=0)=>({x:p.x+Math.sin(p.h*D)*d+Math.cos(p.h*D)*side,y:p.y+Math.cos(p.h*D)*d-Math.sin(p.h*D)*side});
// how far a point is from a path made of straight pieces, and how far along it that is
function path(l){const at=[0];for(let i=1;i<l.length;i++)at.push(at[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));const f=(x,y)=>{let b=1e9,s=0;for(let i=1;i<l.length;i++){const[a,c]=[l[i-1],l[i]],u=c[0]-a[0],v=c[1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v),0,1),d=Math.hypot(x-a[0]-t*u,y-a[1]-t*v);if(d<b){b=d;s=mix(at[i-1],at[i],t)}}return{d:b,s}};f.long=at[at.length-1];f.at=s=>{let i=1;while(i<l.length-1&&at[i]<s)i++;const t=clamp((s-at[i-1])/(at[i]-at[i-1]),0,1);return{x:mix(l[i-1][0],l[i][0],t),y:mix(l[i-1][1],l[i][1],t)}};return f}
// near the player the ground is a net of small triangles, and feet stand on exactly the triangles that are drawn
function terrain(hills,cell,half){const N=half*2+1;let net=null;const make=()=>{net=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)net[j*N+i]=hills((i-half)*cell,(j-half)*cell);return net};
 const ground=(x,y)=>{if(!net)make();const u=x/cell+half,v=y/cell+half;if(!(u>=0&&v>=0&&u<N-1&&v<N-1))return hills(x,y);const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*N+i,z00=net[k],z10=net[k+1],z01=net[k+N],z11=net[k+N+1];return a+b<1?z00+(z10-z00)*a+(z01-z00)*b:z11+(z01-z11)*(1-a)+(z10-z11)*(1-b)};
 const tilt=(x,y,h,e=.4)=>{const c=Math.sin(h*D)*e,s=Math.cos(h*D)*e;return Math.atan2(ground(x+c,y+s)-ground(x-c,y-s),2*e)};
 return{cell,half,N,hills,ground,tilt,net:()=>net||make()}}
// walking: push the way you want to go on the screen. o: {slow, fast, turn, quick}
function walk(p,inp,dt,o){const m=Math.min(1,Math.hypot(inp.x,inp.y));if(m>.08){const want=norm((inp.cam||0)+Math.atan2(inp.x,inp.y)/D),d=wrap(want-p.h),T=o.turn*dt;p.h=norm(p.h+clamp(d,-T,T));const go=(m<.6?m/.6*o.slow:mix(o.slow,o.fast,(m-.6)/.4))*clamp(1.15-Math.abs(d)/110,.12,1);p.v+=(go-p.v)*Math.min(1,dt*(o.quick||3));p.idle=0}else{p.v+=(0-p.v)*Math.min(1,dt*5);if(Math.abs(p.v)<.01)p.v=0;p.idle=(p.idle||0)+dt}return m}
// keeps someone out of round things (trees, rocks, friends): each is {x,y,r}
function keep(p,l,r){let hit=null;for(const q of l){const dx=p.x-q.x,dy=p.y-q.y,R=q.r+r,d=dx*dx+dy*dy;if(d<R*R&&d>1e-9){const k=Math.sqrt(d);p.x+=dx/k*(R-k);p.y+=dy/k*(R-k);hit=q}}return hit}
// a friend walks to a place by himself. Returns how far he still has to go
function roam(a,x,y,fast,dt,near=.3,turn=150){const d=Math.hypot(x-a.x,y-a.y);let v=0;if(d>near){const off=wrap(Math.atan2(x-a.x,y-a.y)/D-a.h);a.h=norm(a.h+clamp(off,-turn*dt,turn*dt));v=Math.min(fast,(d-near)*1.4+.15)*clamp(1.15-Math.abs(off)/95,.08,1)}a.v+=(v-a.v)*Math.min(1,dt*3.5);if(d<=near&&a.v<.03)a.v=0;a.x+=Math.sin(a.h*D)*a.v*dt;a.y+=Math.cos(a.h*D)*a.v*dt;return d}
const face=(a,x,y,dt,k=3)=>{const d=wrap(Math.atan2(x-a.x,y-a.y)/D-a.h);a.h=norm(a.h+d*Math.min(1,dt*k));return Math.abs(d)};
// flying: left and right turn, up climbs and down dives. A dive makes him faster and a climb makes him slower. He can't crash: near the treetops or the water he levels off.
// o: {cruise, turn, up, down, slow, fast, trade, low, floor(x,y)}. p.lift: rising air. p.push: extra speed
function fly(p,inp,dt,o){const x=clamp(inp.x,-1,1),y=clamp(inp.y,-1,1),R0=p.v*1.0;p.bank+=(x-p.bank)*Math.min(1,dt*3);p.h=norm(p.h+p.bank*o.turn*dt);let want=y>0?y*o.up:y*o.down;const f=Math.max(o.floor(p.x,p.y),o.floor(p.x+Math.sin(p.h*D)*R0*.7,p.y+Math.cos(p.h*D)*R0*.7),o.floor(p.x+Math.sin(p.h*D)*R0*1.5,p.y+Math.cos(p.h*D)*R0*1.5)-2)+o.low,room=p.z-f;want=Math.max(want,-room*5);if(room<0)want=Math.max(want,Math.min(40,-room*9));p.pitch+=(want-p.pitch)*Math.min(1,dt*2.8);
 const s=Math.sin(p.pitch*D),v=clamp(o.cruise-s*o.trade+(p.push||0),o.slow,o.fast);p.v+=(v-p.v)*Math.min(1,dt*(v>p.v?1.3:.8));p.vz=p.v*s+(p.lift||0);p.z+=p.vz*dt;const hard=Math.max(o.floor(p.x,p.y)+o.low*.55,-1e9);if(p.z<hard)p.z+=(hard-p.z)*Math.min(1,dt*9);const g=p.v*Math.cos(p.pitch*D)*dt;p.x+=Math.sin(p.h*D)*g;p.y+=Math.cos(p.h*D)*g;p.gone+=g;
 // he flaps when he climbs or slows down, and glides the rest of the time
 const work=p.pitch>4||p.v<o.cruise-.8?1:p.pitch<-7||p.lift>1?0:Math.sin(p.t*.9)>.35?.8:0;p.flap+=(work-p.flap)*Math.min(1,dt*3)}
// a smooth curve from where he is (and the way he is going) to a place (and the way he should leave). u goes from 0 to 1
function curve(a,va,b,vb,T,u){const q=u*u,c=q*u,h0=2*c-3*q+1,h1=c-2*q+u,h2=3*q-2*c,h3=c-q,k=i=>h0*a[i]+h1*T*va[i]+h2*b[i]+h3*T*vb[i],d=i=>((6*q-6*u)*a[i]+(3*q-4*u+1)*T*va[i]+(6*u-6*q)*b[i]+(3*q-2*u)*T*vb[i])/T;return{x:k(0),y:k(1),z:k(2),vx:d(0),vy:d(1),vz:d(2)}}
const say=(p,k,o)=>{p.events.push({k,...o})};
const api={D,clamp,mix,norm,wrap,ss,hash,bumps,dice,dist,to,ahead,path,terrain,walk,keep,roam,face,fly,curve,say};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ANIMALRULES=api;
})(typeof window!=='undefined'?window:globalThis);
