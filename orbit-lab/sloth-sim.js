// Be the Sloth: climbing hand over hand along branches, munching leaves, holding still when the eagle looks, sunbathing, turning his head almost all the way around,
// climbing down once a week, swimming a river, and the slowest high five in the world.
// Works in a page (window.SLOTHSIM) and in node. x is east, y is north (away from the camera), z is up, in meters.
(function(root){
'use strict';
const R=typeof module!=='undefined'&&module.exports?require('./animal-rules.js'):root.ANIMALRULES,{D,clamp,mix,norm,wrap,ss,hash,bumps,dice,dist,say}=R;
// ---------- The river and its banks ----------
const WATER=0,RIVER=[5.2,20.4];
function hills(x,y){const w=(bumps(y*.10+3,4)-.5)*3.2*ss(1,9,Math.abs(y)),l=RIVER[0]+w-x,r=x-RIVER[1]-w*.6,d=Math.max(l,r);return d>0?Math.min(.86,d*.36)+(bumps(x*.25,y*.25+7)-.5)*.35*ss(1,5,d)*ss(.4,3,Math.abs(y))+.9*ss(9,40,d):Math.max(-1.7,d*.42)}
const land=R.terrain(hills,.7,72),ground=land.ground,far=(x,y)=>hills(x,y)+ss(51,64,Math.max(Math.abs(x),Math.abs(y)))*ss(1,8,Math.max(RIVER[0]-x,x-RIVER[1]))*(9+6*bumps(x*.11,y*.11));
const kinds=(x,y)=>{const d=Math.max(RIVER[0]-x,x-RIVER[1]);return[ss(1.6,3.6,d),ss(-2,1.2,d)*ss(3.4,1.8,d),0,.55*ss(2,5,d)]};
// ---------- The climbing path: places joined by branches, trunks, ground and water ----------
const N={A0:[-10,.86],A1:[-10,3.4],A2:[-10,5.2],A3:[-10,7.5],A4:[-10,9.4],S:[-6.9,4.0],L:[-13,6.3],Q:[-7.2,6.1],B0:[1,.86],B1:[1,3.0],B2:[1,5.0],B3:[1,7.1],B4:[1,9.2],T:[6.3,10.0],K:[5.5,5.5],W0:[5.3,.02],W1:[20.3,.02],C0:[23.5,.86],C1:[23.5,3.1],C2:[23.5,5.3],C3:[23.5,8],F:[28.2,5.9]};
const E=[];const edge=(id,a,b,kind,r,mid=[])=>{const P=[N[a],...mid,N[b]],l=[];if(P.length<3)for(let i=0;i<=8;i++)l.push([mix(P[0][0],P[1][0],i/8),mix(P[0][1],P[1][1],i/8)]);else{const at=i=>P[clamp(i,0,P.length-1)];for(let i=0;i<P.length-1;i++)for(let k=0;k<(i===P.length-2?9:8);k++){const t=k/8,q=[0,1].map(c=>{const p0=i?at(i-1)[c]:2*at(0)[c]-at(1)[c],p1=at(i)[c],p2=at(i+1)[c],p3=i<P.length-2?at(i+2)[c]:2*p2-p1;return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t)});l.push(q)}}const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));E.push({id,a,b,kind,r,l,s,long:s[s.length-1],i:E.length})};
for(const[t,r,n]of[['A',.17,4],['B',.24,4],['C',.21,3]])for(let i=0;i<n;i++)edge(t+i,t+i,t+(i+1),'trunk',r*(1-i*.13));
edge('start','A1','S','branch',.05,[[-8.6,3.85]]);edge('left','A2','L','branch',.05,[[-11.6,5.95]]);edge('right','A2','Q','branch',.05,[[-8.6,5.85]]);edge('bough','A3','B3','branch',.065,[[-7.4,8.05],[-3.6,7.35]]);
edge('sun','B4','T','branch',.06,[[3.4,9.95]]);edge('look','B2','K','branch',.06,[[3.2,5.6]]);edge('bank','B0','W0','ground',0,[[3.2,.78]]);edge('river','W0','W1','water',0);edge('bank2','W1','C0','ground',0,[[21.9,.55]]);edge('friend','C2','F','branch',.065,[[25.6,5.95]]);
const EDGE={};for(const e of E)EDGE[e.id]=e;
const joins={};for(const e of E){(joins[e.a]=joins[e.a]||[]).push([e,0]);(joins[e.b]=joins[e.b]||[]).push([e,1])}
// a spot s meters along an edge: x, z, and which way the edge runs there
function on(e,s){let i=1;const q=clamp(s,0,e.long);while(i<e.s.length-1&&e.s[i]<q)i++;const a=e.l[i-1],b=e.l[i],n=e.s[i]-e.s[i-1]||1,t=(q-e.s[i-1])/n,x=(b[0]-a[0])/n,z=(b[1]-a[1])/n,o=s-q;return{x:mix(a[0],b[0],t)+x*o,z:mix(a[1],b[1],t)+z*o,tx:x,tz:z}}
const SPEED={branch:.66,trunk:.56,ground:.42,water:1.26};
// ---------- Leaves, the sunny spot, friends to spot ----------
const LEAVES=[['start',2.7],['left',2.1],['left',2.9],['right',1.7],['right',2.6],['bough',1.6]],HIDE=[1.1,4.0,6.8,9.4],FRIENDS=[{id:'toucan',name:'a toucan',x:9.4,y:3.65,z:6.25},{id:'capybara',name:'a capybara',x:2.8,y:-5.4,z:1.0},{id:'scarletibis',name:'a scarlet ibis',x:-1.2,y:3.7,z:5.2}],KID={s:3.55};
const world=()=>({leaves:LEAVES.map(([id,s],i)=>({...on(EDGE[id],s),e:EDGE[id],s,i,left:1})),ate:0,eagle:{st:'away',t:0,on:false,swoop:0,n:0},crossed:false,warm:0,sun:2.2,sunT:0,seen:[false,false,false],poo:0,pooped:false,green:0,swam:false,five:0,kid:{t:0}});
// mode: climb, munch, hide, look, poo, plop, five
const make=o=>{const p={e:EDGE.start,s:2.1,x:0,y:0,z:0,h:270,v:0,face:-1,mode:'climb',t:0,u:0,gone:0,step:0,idle:0,neck:0,nod:0,aim:0,push:0,quiet:1,events:[],...o};place(p);return p};
const place=p=>{const q=on(p.e,p.s);p.x=q.x;p.z=q.z;p.tx=q.tx;p.tz=q.tz;p.kind=p.e.kind};
const begin=(p,m)=>{p.mode=m;p.u=0;p.v=0;p.did=false};
function step(p,inp,dt,w){p.t+=dt;p.u+=dt;const M=p.mode;if(M==='climb')climb(p,inp,dt,w);else{p.v=0;p.push=0;ACT[M](p,inp,dt,w)}place(p);eagle(p,dt,w);sun(p,dt,w);p.h=p.face>0?90:270;if(!w.swam&&p.e.id==='bank2'&&p.s>.5){w.swam=true;say(p,'swam')}return p}
function climb(p,inp,dt,w){const m=Math.min(1,Math.hypot(inp.x,inp.y));p.push=m;if(m<.12){p.v+=(0-p.v)*Math.min(1,dt*8);if(Math.abs(p.v)<.01)p.v=0;p.idle+=dt;return}p.idle=0;let ix=inp.x/m,iy=inp.y/m,q=on(p.e,p.s),along=ix*q.tx+iy*q.tz;
 // near a fork he can pick another way
 for(const[n,end]of[[p.e.a,0],[p.e.b,1]]){const d=end?p.e.long-p.s:p.s;if(d>.16)continue;let best=null,top=Math.max(.34,(end?-along:along)+.12);for(const[e,z]of joins[n]){if(e===p.e||w.shut&&w.shut(e,p))continue;const a=on(e,z?e.long-.25:.25),b=on(e,z?e.long:0),L=Math.hypot(a.x-b.x,a.z-b.z),c=((a.x-b.x)*ix+(a.z-b.z)*iy)/L;if(c>top){top=c;best=[e,z]}}if(best){p.e=best[0];p.s=best[1]?best[0].long:0;return climbOn(p,ix,iy,m,dt,w)}}
 // pushing toward a branch that is a little way off takes him there first
 if(Math.abs(along)<.42){let go=null,far=3.4;for(const[n,end]of[[p.e.a,0],[p.e.b,1]]){const d=end?p.e.long-p.s:p.s;if(d>far)continue;for(const[e,z]of joins[n]){if(e===p.e)continue;const a=on(e,z?e.long-.4:.4),b=on(e,z?e.long:0),L=Math.hypot(a.x-b.x,a.z-b.z);if(((a.x-b.x)*ix+(a.z-b.z)*iy)/L>.6){go=end?1:-1;far=d}}}if(go!==null){ix=q.tx*go;iy=q.tz*go}}
 climbOn(p,ix,iy,m,dt,w)}
function climbOn(p,ix,iy,m,dt,w){const q=on(p.e,p.s),a=ix*q.tx+iy*q.tz,k=Math.abs(a)<.22?0:Math.sign(a),go=SPEED[p.e.kind]*mix(.45,1,m)*k*clamp(Math.abs(a)*1.4,0,1);p.v+=(go-p.v)*Math.min(1,dt*3);let s=p.s+p.v*dt;const was=p.s;if(s<0||s>p.e.long){const n=s<0?p.e.a:p.e.b;s=clamp(s,0,p.e.long);if(joins[n].length<2){if(!p.end){p.end=true;say(p,'end')}p.v=0}}else p.end=false;
 if(w.wall){const c=w.wall(p.e,s,was);if(c!==undefined){s=c;p.v=0;if(!p.no){p.no=true;say(p,'no')}}else p.no=false}
 p.s=s;const d=Math.abs(p.s-was);p.gone+=d;p.step+=d;if(p.e.kind!=='trunk'&&k&&Math.abs(q.tx)>.3)p.face=Math.sign(k*q.tx);if(p.kind==='trunk'&&Math.abs(ix)>.6&&Math.abs(iy)<.5)p.face=Math.sign(ix)}
// ---------- Munch, slowly ----------
const nearLeaf=(p,w)=>w.leaves.filter(q=>q.left>0&&q.e===p.e&&Math.abs(q.s-p.s)<.75).sort((a,b)=>Math.abs(a.s-p.s)-Math.abs(b.s-p.s))[0]||null;
function munch(p,w){const q=nearLeaf(p,w);if(p.mode!=='climb'||!q)return false;begin(p,'munch');p.leaf=q;return true}
// ---------- The eagle: move when she looks away, hold still when she looks ----------
const AWAY=[2.6,4.0],WARN=.9,LOOK=[1.9,2.6];
function eagle(p,dt,w){const g=w.eagle;g.swoop=Math.max(0,g.swoop-dt);g.on=!w.crossed&&w.hunt&&p.e.id==='bough'&&p.s>.5;if(!g.on){if(g.st!=='away'){g.st='away';g.t=0}return}const z=p.rnd||Math.random;g.t-=dt;if(g.t<=0){if(g.st==='away'){g.st='warn';g.t=WARN;say(p,'warn')}else if(g.st==='warn'){g.st='look';g.t=mix(...LOOK,z());g.moved=0;say(p,'look')}else{g.st='away';g.t=mix(...AWAY,z());say(p,'away')}}
 if(g.st==='look'&&p.mode==='climb'){if(p.push>.12||Math.abs(p.v)>.12)g.moved+=dt;if(g.moved>.55){g.n++;g.swoop=2.4;begin(p,'hide');p.back=HIDE.filter(h=>h<=p.s).pop()??HIDE[0];p.from=p.s;g.st='away';g.t=6;say(p,'spotted')}}
 if(p.s>p.e.long-.35){w.crossed=true;g.on=false;say(p,'crossed')}}
// ---------- The warm spot of sun slides slowly along the branch ----------
function sun(p,dt,w){if(!w.sunny)return;w.sunT+=dt;w.sun=4.0-Math.cos(w.sunT*.14)*1.75;p.lit=p.e.id==='sun'&&Math.abs(p.x-w.sun)<.75;const was=w.warm;if(w.warm<1){w.warm=clamp(w.warm+(p.lit?dt/11:-dt/50),0,1);if(was<1&&w.warm>=1)say(p,'warm')}if(p.lit)w.green=Math.min(1,w.green+dt/9)}
// ---------- Turning his head: 270 degrees each way ----------
const NECK=270,EYE=.42;
function look(p){if(p.mode!=='climb'||p.e.id!=='look'||p.s<p.e.long-1.5)return false;begin(p,'look');p.neck=0;p.nod=0;p.aim=0;p.face=1;return true}
// which way he looks right now, as a compass heading, and how far off a friend is
const gaze=p=>norm((p.face>0?90:270)+p.neck);
function off(p,f){const dx=f.x-p.x,dy=f.y,d=Math.hypot(dx,dy),a=wrap(Math.atan2(dx,dy)/D-gaze(p)),b=Math.atan2(f.z-(p.z-EYE),d)/D-p.nod;return{a,b,d:Math.hypot(a*Math.cos(b*D),b)}}
const ACT={
 munch(p,inp,dt,w){if(!p.did&&p.u>1.15){p.did=true;p.leaf.left=0;w.ate++;say(p,'munch',{n:w.ate})}if(p.u>2.7)p.mode='climb'},
 hide(p){p.s=mix(p.from,p.back,ss(0,.7,p.u));if(p.u>2.3)p.mode='climb'},
 look(p,inp,dt,w){const v=(x,k)=>Math.abs(x)<.1?0:x*k;p.neck=clamp(p.neck+v(inp.x,82)*dt,-NECK,NECK);p.nod=clamp(p.nod+v(inp.y,48)*dt,-52,38);if(Math.abs(p.neck)>=NECK&&!p.far){p.far=true;say(p,'far')}else if(Math.abs(p.neck)<NECK-20)p.far=false;let near=null;FRIENDS.forEach((f,i)=>{if(!w.seen[i]&&off(p,f).d<11)near=i});if(near===null||near!==p.near)p.aim=0;p.near=near;if(near!==null&&(p.aim+=dt/.75)>=1){w.seen[near]=true;p.aim=0;say(p,'spot',{i:near,n:w.seen.filter(Boolean).length})}},
 poo(p,inp,dt,w){p.wig=Math.max(0,(p.wig||0)-dt*1.6);if(w.poo>.99&&p.wig<=.05){p.mode='plop';p.u=0}},
 plop(p,inp,dt,w){if(!p.did&&p.u>.5){p.did=true;w.pooped=true;say(p,'plop')}if(p.u>2.6){p.mode='climb'}},
 five(p,inp,dt,w){if(w.five<1){if(p.on)w.five=Math.min(1,w.five+dt/5.5);if(w.five>=1)say(p,'five')}else if((p.done=(p.done||0)+dt)>3)p.mode='climb'}};
// ---------- Once a week, all the way down ----------
const byTree=p=>p.kind==='ground'&&p.e.id==='bank'&&p.s<1.2||p.e.id==='B0'&&p.s<.25;
function wiggle(p,w){if(p.mode==='poo'){if(p.wig>.35||w.poo>.99)return false;p.wig=1;w.poo=Math.min(1,w.poo+.2);say(p,'wiggle',{n:Math.round(w.poo*5)});return true}if(p.mode!=='climb'||w.pooped||!byTree(p))return false;begin(p,'poo');p.e=EDGE.bank;p.s=.95;p.face=-1;p.wig=0;return wiggle(p,w)}
// ---------- The high five ----------
const byKid=p=>p.e.id==='friend'&&p.s>KID.s-1.25;
function reach(p){if(p.mode!=='climb'||!byKid(p))return false;begin(p,'five');p.face=1;p.s=KID.s-.93;return true}
// the way to a place: which spot to climb to next
function route(p,e1,s1){if(p.e===e1)return on(e1,s1);const cost={},from={},q=[];for(const[n,d]of[[p.e.a,p.s],[p.e.b,p.e.long-p.s]]){cost[n]=d;from[n]=null;q.push(n)}while(q.length){q.sort((a,b)=>cost[a]-cost[b]);const n=q.shift();for(const[e]of joins[n]){const m=e.a===n?e.b:e.a,c=cost[n]+e.long;if(e!==p.e&&!(cost[m]<=c)){cost[m]=c;from[m]=[n,e];q.push(m)}}}
 let end=(cost[e1.a]??1e9)+s1<(cost[e1.b]??1e9)+e1.long-s1?e1.a:e1.b,next=[e1,end];while(from[end]){next=[from[end][1],from[end][0]];end=from[end][0]}const d=end===p.e.a?p.s:p.e.long-p.s;if(d<.5){const[e,n]=next;if(e===e1&&from[n]===null)return on(e1,s1);return on(e,e.a===n?Math.min(1.2,e.long):Math.max(0,e.long-1.2))}return{x:N[end][0],z:N[end][1]}}
const press=(p,on)=>{p.on=on},quit=p=>{if(p.mode==='look'||p.mode==='poo'||p.mode==='five'){p.mode='climb';p.neck=p.nod=0;return true}return false};
const api={D,WATER,RIVER,N,E,EDGE,LEAVES,HIDE,FRIENDS,KID,SPEED,NECK,EYE,WARN,land,ground,far,kinds,on,world,make,step,nearLeaf,munch,look,gaze,off,byTree,wiggle,byKid,reach,route,press,quit,clamp,mix,norm,wrap,ss,dist,bumps,hash};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SLOTHSIM=api;
})(typeof window!=='undefined'?window:globalThis);
