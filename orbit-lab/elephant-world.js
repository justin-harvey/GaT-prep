// Be the Forest Elephant pictures: Loango in Gabon, where the rainforest, a lake, grassland and an ocean beach all meet.
(()=>{
'use strict';
const T=THREE,W=SEAWORLD,S=ELEPHANTSIM,{D,clamp,mix,ss,hash,ahead,dist}=S;let L,me,cousin,mom,aunt,calf,hippos=[],fruitT=[],apples,dung,baby,flies,mudU={value:0},wetU={value:0},mudC={value:0},wetC={value:0},none={value:0};
const TR=['trunk1','trunk2','trunk3','trunk4','trunk5','trunk6','trunk7'],TIP=[0,-.144,-.156];
// ---------- Trees ----------
const GREEN=[['#5fa23c','#2c5f2c'],['#7fb145','#3b6b2c'],['#4c9150','#22543a']],BARK=['#8a7462','#6d5a4c','#97877a'];
// a tall forest tree: a bare trunk with roots like fins, then a wide crown
function tree(k,look){const z=R0(k*7+3),l=[],H=[7.2,6.2,8.4][k],n=look===0?8:look===1?6:5,big=look===0?2:1;const bend=(z()-.5)*.8;l.push(L.limb([[0,-.3,0,.62],[0,.7,0,.42],[bend*.3,H*.4,.1,.33],[bend*.7,H*.75,.05,.28],[bend,H,0,.20]],BARK[k],look?5:8,'#4e4036'));
 if(!look)for(let i=0;i<5;i++){const a=i/5*6.283+z();l.push(L.limb([[Math.cos(a)*1.05,-.25,Math.sin(a)*1.05,.10],[Math.cos(a)*.55,.35,Math.sin(a)*.55,.13],[Math.cos(a)*.18,1.3,Math.sin(a)*.18,.12]],BARK[k],5,'#4e4036'))}
 for(let i=0;i<n;i++){const a=i*2.4+z(),q=i?1.35+1.25*z():0,y=H+.4+(i?(z()-.45)*1.7:1.0),r=(i?1.25+.55*z():1.75)*(look>1?1.18:1);l.push(L.lump(r,bend+Math.cos(a)*q,y,Math.sin(a)*q,GREEN[k][0],{low:GREEN[k][1],sy:.72,d:big,rough:.2,seed:i+k*9}));if(!look&&i&&i<5)l.push(L.limb([[bend*.8,H*.8,0,.13],[bend+Math.cos(a)*q*.55,H*.95,Math.sin(a)*q*.55,.09],[bend+Math.cos(a)*q*.9,y-.1,Math.sin(a)*q*.9,.05]],BARK[k],5))}return L.pack(l)}
const R0=s=>{let q=s*7919+1;return()=>(q=(q*16807)%2147483647)/2147483647};
function palm(look){const l=[L.limb([[0,-.2,0,.24],[.12,1.4,0,.17],[.35,3.2,.05,.14],[.75,5.2,.1,.13]],'#a58a68',look?5:7,'#7b644c')],n=look?9:14;for(let i=0;i<n;i++)l.push(L.frond({long:2.5+.5*hash(i,2),wide:.52,up:.75+.55*hash(i,5),drop:1.5,turn:i*2.39996,x:.75,y:5.2,z:.1,n:look?4:7,c:i%3?'#6fae45':'#8dbb50',low:'#3d7434'}));for(let i=0;i<5;i++)l.push(L.lump(.13,.75+Math.cos(i*1.3)*.2,5.0,.1+Math.sin(i*1.3)*.2,'#c98a3a',{d:1,rough:.02}));return addComb(l)}
const addComb=l=>{for(const g of l)if(!g.attributes.comb)g.setAttribute('comb',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return L.pack(l)};
// a smaller tree with fruit he can shake down
function fruitTree(){const l=[L.limb([[0,-.3,0,.30],[.02,1.2,0,.20],[-.05,2.6,.04,.16],[0,3.6,0,.10]],'#8b6f55',8,'#5c4837')];for(let i=0;i<9;i++){const a=i*2.4,q=i?1.0+.55*hash(i,4):0,y=3.9+(i?(hash(i,8)-.4)*1.1:.7);l.push(L.lump(i?.95:1.2,Math.cos(a)*q,y,Math.sin(a)*q,'#86b83e',{low:'#3f7a2e',sy:.8,d:2,rough:.2,seed:i+40}))}return L.pack(l)}
const HANG=Array.from({length:6},(_,i)=>{const a=i*1.05+.4;return[Math.cos(a)*1.5,3.35+.28*hash(i,3),Math.sin(a)*1.5]}),FC=['#ff9b2e','#ffb52e','#f47f2a'];
function build(l){L=l;const leaf=(s)=>L.chalk({leaf:s,sway:.0016,see:1}),bark=leaf(5.5),mid=leaf(4),palmM=L.chalk({comb:1,sway:.004,see:1}),z=R0(11);
 for(let k=0;k<3;k++)L.plant(S.TREES.filter(q=>!q.palm&&q.k===k),[{geo:tree(k,0),mat:bark,to:20,max:60},{geo:tree(k,1),mat:mid,to:52,max:110},{geo:tree(k,2),mat:mid,to:190}],{r:7});
 L.plant(S.TREES.filter(q=>q.palm),[{geo:palm(0),mat:palmM,to:36},{geo:palm(1),mat:palmM,to:160}],{r:5});
 const spots=(n,f,s0,s1,r=70,seed=5)=>{const q=R0(seed),o=[];for(let i=0;i<n*14&&o.length<n;i++){const x=S.MID.x+(q()*2-1)*r,y=S.MID.y+(q()*2-1)*r;if(q()<f(x,y))o.push({x,y,h:q()*360,s:mix(s0,s1,q())})}return o},road=(x,y)=>S.ROAD(x,y).d,clear=(x,y)=>S.ground(x,y)>.12&&Math.hypot(x-S.WALLOW.x,y-S.WALLOW.y)>S.WALLOW.r+.8&&Math.hypot(x-S.STUCK.x,y-S.STUCK.y)>S.STUCK.r+.8;
 // ferns and wide leaves on the forest floor
 const fern=(n,q)=>addComb(Array.from({length:n},(_,i)=>L.frond({long:.95+.3*hash(i,1),wide:.24,up:.75,drop:.85,turn:i*2.39996,n:q,c:i%2?'#6db04a':'#58a04a',low:'#2f6b34'}))),wide=(n,q)=>addComb(Array.from({length:n},(_,i)=>{const g=L.frond({long:.8+.35*hash(i,3),wide:.30,up:1.15,drop:.75,turn:i*2.39996,n:q,c:i%2?'#7cbc4c':'#4f9a4c',low:'#2b6a38'});g.attributes.comb.array.fill(0);return g}));const fm=L.chalk({comb:1,sway:.03,see:1});
 L.plant(spots(330,(x,y)=>clear(x,y)&&road(x,y)>2?S.woods(x,y)*.9:0,.8,1.7),[{geo:fern(9,5),mat:fm,to:18,max:110},{geo:fern(6,2),mat:fm,to:42,max:170}],{r:1.6});
 L.plant(spots(260,(x,y)=>clear(x,y)&&road(x,y)>2.2?S.woods(x,y)*.9:0,.8,2.0,70,8),[{geo:wide(8,5),mat:fm,to:18,max:90},{geo:wide(6,2),mat:fm,to:42,max:140}],{r:1.6});
 const bm=leaf(10),bush=d=>L.pack([[.55,0,.32,0],[.42,.45,.24,.12],[.40,-.35,.22,.25],[.36,.05,.2,-.42]].map((q,i)=>L.lump(q[0],q[1],q[2],q[3],'#76a93f',{low:'#3a6e2e',sy:.8,d,rough:.2,seed:i+70})));
 L.plant(spots(120,(x,y)=>clear(x,y)&&road(x,y)>2.6&&x>S.coast(y)+15?.2+.5*ss(.05,.5,S.woods(x,y))*ss(.95,.5,S.woods(x,y)):0,.9,2.2,70,14),[{geo:bush(2),mat:bm,to:20,max:40},{geo:bush(1),mat:bm,to:70}],{r:1.2});
 // grass, reeds by the lake
 const gm=L.chalk({two:1,sway:.10}),dry=(x,y)=>clear(x,y)&&road(x,y)>1.7&&x>S.coast(y)+13&&Math.hypot(x-S.LAKE.x,y-S.LAKE.y)>S.LAKE.r+2.5?1-S.woods(x,y):0;
 L.plant(spots(2300,dry,.7,1.5,66,21),[{geo:L.tuft({n:11,h:.62,w:.022,r:.24,c:'#c3c566',low:'#7c9a40',seed:4}),mat:gm,to:15,max:420},{geo:L.tuft({n:5,h:.62,w:.045,r:.26,c:'#bcc463',low:'#7c9a40',seed:9}),mat:gm,to:36,max:700}],{r:.8});
 const reed=[];for(let i=0;i<150;i++){const a=z()*6.283,q=S.LAKE.r+(z()-.5)*2.4,x=S.LAKE.x+Math.cos(a)*q,y=S.LAKE.y+Math.sin(a)*q;if(S.SPLASH.some(k=>Math.hypot(k[0]-x,k[1]-y)<3.4)||S.ground(x,y)<-.35||a>4.2&&a<5.4&&z()<.75)continue;reed.push({x,y,h:z()*360,s:.8+z()*.8})}L.plant(reed,[{geo:L.tuft({n:12,h:1.5,w:.022,r:.3,c:'#8fb24c',low:'#4d7a3a',lean:.18,seed:3}),mat:gm,to:60}],{r:1});
 // fruit trees, each one on its own so it can shake
 const fg=fruitTree(),fmat=leaf(6);fruitT=S.FRUIT.map(q=>{const g=new T.Group(),i=new T.Group();i.add(new T.Mesh(fg,fmat));g.add(i);L.add(g,false);g.inner=i;return g});
 apples=new T.InstancedMesh(L.pack([L.lump(.115,0,0,0,'#ffffff',{low:'#c9b3a0',d:2,rough:.02}),L.limb([[0,.10,0,.014],[.01,.17,0,.010]],'#6b5a3a',4)]),L.chalk({gloss:.35}),40);apples.frustumCulled=false;apples.setColorAt(0,L.col('#ffffff'));L.add(apples,false);
 // what an elephant leaves behind, and what comes up out of it
 dung=new T.Mesh(L.pack([[.17,0,.10,0],[.15,.22,.09,.08],[.15,-.16,.09,.16],[.13,.06,.22,.08],[.12,.02,.09,-.21]].map((q,i)=>L.lump(q[0],q[1],q[2],q[3],'#8a6a3c',{low:'#5a4326',d:2,rough:.16,seed:i+3}))),L.chalk({}));L.add(dung,false);baby=new T.Group();baby.sprout=new T.Mesh(addComb([L.limb([[0,0,0,.02],[0,.3,.01,.016]],'#6fae45',5),...[0,1,2,3].map(i=>{const g=L.frond({long:.34,wide:.11,up:.7,drop:.6,turn:i*1.57,y:.28-.03*i,n:4,c:'#9ad45a',low:'#58a040'});g.attributes.comb.array.fill(0);return g})]),L.chalk({comb:1}));baby.tree=new T.Mesh(fg,fmat);baby.add(baby.sprout,baby.tree);L.add(baby,false);
 flies=new T.InstancedMesh(new T.IcosahedronGeometry(.018,0),new T.MeshBasicMaterial({color:0x1c1620}),26);flies.frustumCulled=false;L.add(flies,false)}

// ---------- Elephants ----------
const COAT='uniform float mud,wet;',SKIN='if(mud>.004){float q=n3(vO*5.)*.6+n3(vO*17.)*.4,m=smoothstep(q-.10,q+.06,mud*1.3-.12);c=mix(c,vec3(.255,.125,.055)*(.75+.5*n3(vO*40.)),m*.94);g=mix(g,.30,m);}if(wet>.01){float q=n3(vO*3.)*.7+n3(vO*vec3(24.,3.,24.))*.3,m=smoothstep(q-.12,q+.10,wet*1.2-.08);c*=mix(1.,.55,m);g=mix(g,.75,m);}';
function animals(l){L=l;const e=(id,q)=>L.one(id,q);me=e('forestelephant',{i:1});cousin=e('forestelephant',{i:4,big:.66});mom=e('forestelephant',{i:7,big:.92});aunt=e('forestelephant',{i:9,big:.86});calf=e('elephantcalf',{i:2,big:1});L.coat(me,COAT,SKIN,{mud:mudU,wet:wetU});L.coat(cousin,COAT,SKIN,{mud:mudC,wet:wetC});calf.mudU={value:.9};L.coat(calf,COAT,SKIN,{mud:calf.mudU,wet:none});L.bone(calf,'head').scale.setScalar(1.14);L.bone(cousin,'head').scale.setScalar(1.05);
 hippos=[[-6,35,150],[-3.2,36.4,190]].map(([x,y,h],i)=>{const a=e('hippo',{i,x,y,h,d:{move:'walk',act:'yawn',actT:4.2}});a.t=3+i*5;return a})}
const P0={x:0,y:0,z:0},lerp=(a,b,k,o={})=>{o.x=mix(a.x,b.x,k);o.y=mix(a.y,b.y,k);o.z=mix(a.z,b.z,k);return o},near=(p,d,z,side=0)=>{const q=ahead(p,d,side);q.z=S.ground(p.x,p.y)+z;return q};
// the mouth, the top of the head and the back, on any elephant
const mouth=a=>L.spot(a,'head',0,-.62,-.30),rest=a=>L.spot(a,'trunk7',...TIP);
const flap=(a,t,k)=>{for(const[n,g]of[['earR',1],['earL',-1]])L.bone(a,n).rotation.y+=g*k*(.45+.45*Math.sin(t*5.2+g*.4))};
let sprayT=0;function jet(a,p,far,dt,cs=['#ffffff','#d8f3ff','#bfe9fb']){sprayT+=dt;const q=rest(a),h=a.h*D;while(sprayT>.012){sprayT-=.012;const v=3.2+far*.72,s=(Math.random()-.5)*.09,u=.30+Math.random()*.10;L.bit({x:q.x+Math.random()*.05,y:q.y,z:q.z,vx:Math.sin(h+s)*v*(.92+Math.random()*.14),vy:Math.cos(h+s)*v*(.92+Math.random()*.14),vz:v*u*1.35,g:9.8,s:.035+Math.random()*.045,L:1.4,c:cs[Math.random()*3|0],dies:1})}}
function moveMe(p,w,dt,s,t){const a=me,M=p.mode,E=(n,v,r)=>L.ease(a,n,v,dt,r);a.x=p.x;a.y=p.y;a.h=p.h;a.v=p.v;a.st=p.v>.1?'walk':'idle';L.pose(a,dt,s);const tail=M==='plop'?ss(.2,.7,p.s)*ss(2,1.5,p.s):0,run=E('run',ss(2.6,4.2,p.v));
 if(tail>.01){L.bone(a,'tail1').rotation.x+=1.35*tail;L.bone(a,'hips').rotation.x+=.05*tail}
 const lean=M==='push'?ss(.35,.72,p.s)*ss(1.2,.85,p.s):0,heave=M==='tug'?p.jerk:0;if(M==='tug')L.bone(a,'hips').rotation.x-=.05+.08*heave;
 flap(a,t,E('flap',p.doing==='rumble'?1:run*.5,4)*.6);if(p.doing==='rumble'){const k=E('rum',1,4);L.bone(a,'head').rotation.x+=.16*k+Math.sin(t*60)*.004;L.bone(a,'neck').rotation.x+=.08*k}else a.e.rum=0;L.bone(a,'neck').rotation.x-=.12*lean+.10*heave;L.bone(a,'head').rotation.x-=.10*lean;
 L.stand(a,p,{mid:1.3,pitch:lean*-.03});a.m.root.position.x+=Math.sin(p.h*D)*(lean*.22-heave*.24);a.m.root.position.z-=Math.cos(p.h*D)*(lean*.22-heave*.24);
 // where the trunk goes
 let to=null,k=0;const g=S.ground(p.x,p.y);if(M==='grab'){const f=p.prize,u=p.s,lip=mouth(a);if(!p.did){to={x:f.x,y:f.y,z:f.z+.05};k=ss(0,.5,u)}else{to=lerp({x:f.x,y:f.y,z:f.z},lip,ss(.66,1.12,u));to.z+=.25*Math.sin(clamp((u-.66)/.46,0,1)*3.14);k=ss(1.55,1.22,u)}}
 else if(M==='mud'){const u=p.s,lo=near(p,2.0,.10),hi=near(p,.55,3.35);to=lerp(lo,hi,ss(.55,.98,u));to.x+=Math.sin(p.h*D)*1.0*Math.sin(ss(.55,.98,u)*3.14);to.y+=Math.cos(p.h*D)*1.0*Math.sin(ss(.55,.98,u)*3.14);k=ss(0,.35,u)*ss(1.5,1.2,u)}
 else if(M==='tug'||M==='free'&&p.s<1.0){to=L.spot(calf,'chest',0,.18,-.22);k=M==='tug'?ss(0,.7,p.s):ss(1.0,.8,p.s)}
 else if(p.doing==='slurp'){to=near(p,2.15,0);to.z=Math.max(S.WATER,S.ground(to.x,to.y))-.03;k=1}
 else if(p.doing==='spray'){to=near(p,2.55,1.75+.05*Math.sin(t*9));k=1}
 else if(M==='push'){to=near(p,1.75,.9);k=ss(0,.4,p.s)*ss(1.25,.9,p.s)*.8}
 const w0=E('tw',k,9);if(to)a.to=to;if(a.to&&w0>.01){a.last=a.last||{...a.to};const f=to&&(M==='grab'||M==='mud')?1:Math.min(1,dt*12);lerp(a.last,a.to,f,a.last);L.reach(a,TR,TIP,a.last,w0)}else a.last=null;
 if(p.doing==='spray')jet(a,p,p.far||7,dt);
 L.track(a,[.25,.27],'#4a3a2c',.42);L.cast(a,2.2,1.75,.85);mudU.value+=(w.mud*(1-.0)-mudU.value)*Math.min(1,dt*5);wetU.value=Math.max(0,wetU.value-dt*.03)}
const plod=(a,q,s,dt,o={})=>{a.x=q.x;a.y=q.y;a.h=q.h;a.v=q.v;a.st=q.v>.1?'walk':o.st||'idle';L.pose(a,dt,s)};
function moveOthers(p,w,dt,s,t){const c=w.cousin,a=cousin,E=(n,v,r)=>L.ease(a,n,v,dt,r);plod(a,c,s,dt);const sh=c.st==='shake'&&!w.done?Math.sin(clamp(c.t/1.2,0,1)*3.14):0;L.bone(a,'neck').rotation.z+=Math.sin(t*26)*.14*sh;L.bone(a,'head').rotation.y+=Math.sin(t*26)*.22*sh;flap(a,t*1.6,.3+sh*.7);L.stand(a,p,{mid:1.3});let to=null,k=0;const n2=(d,z)=>{const q=ahead(c,d);q.z=S.ground(c.x,c.y)+z;return q};
 if(!w.done&&c.st==='wait'){to=n2(1.35,2.0+.25*Math.sin(t*3.2));k=.85}if(!w.done&&c.st==='back'){const u=c.t;to=u<.75?n2(1.35,0):n2(1.7,1.35);if(u<.75)to.z=Math.max(0,S.ground(to.x,to.y))-.02;k=ss(0,.3,u)*ss(2,1.7,u);if(u>.95&&u<1.7){jet(a,p,clamp(dist(p,c),4,12),dt);if(dist(p,c)<14)wetU.value=Math.min(1,wetU.value+dt*1.6)}}
 const w0=E('tw',k,7);if(to)a.to=to;if(a.to&&w0>.01){a.last=a.last||{...a.to};lerp(a.last,a.to,Math.min(1,dt*9),a.last);L.reach(a,TR,TIP,a.last,w0)}else a.last=null;wetC.value+=((c.n/3)*(w.done?0:1)-wetC.value)*Math.min(1,dt*(w.done?.03:4));mudC.value+=((w.mud>.9?.7:0)-mudC.value)*Math.min(1,dt*.6);
 for(const[b,q]of[[mom,w.mom],[aunt,w.aunt]]){b.m.root.visible=dist(p,q)<75;if(!b.m.root.visible)continue;plod(b,q,s,dt);if(!w.free){flap(b,t*.8,.25);const k2=ss(24,12,dist(p,q))*(.6+.4*Math.sin(t*.7+b.i));const h=ahead(q,1.9);h.z=S.ground(h.x,h.y)+1.2;L.stand(b,p,{mid:1.3});L.reach(b,TR,TIP,h,k2*.8)}else L.stand(b,p,{mid:1.3})}
 // the calf: up to his tummy in mud, then running along behind
 {const b=calf,q=w.calf,st=q.st==='stuck';b.m.root.visible=dist(p,q)<70;if(b.m.root.visible){plod(b,q,s,dt);b.h=q.h;const kick=p.mode==='tug'?Math.max(0,Math.sin((p.beat%1-.18)*4.6)):Math.max(0,Math.sin(t*2.1))*.4,wob=st?kick:0,sh2=q.st==='pop'?Math.sin(clamp((q.t-1.2)/1.3,0,1)*3.14):0;L.bone(b,'chest').rotation.z+=Math.sin(t*28)*.12*sh2;L.bone(b,'head').rotation.z+=Math.sin(t*28)*.25*sh2;if(st){L.bone(b,'head').rotation.x+=.28+.12*wob;L.bone(b,'hips').rotation.z+=Math.sin(t*9)*.06*wob}flap(b,t*1.8,.35+wob*.4);L.stand(b,p,{mid:.4,air:st?-.46+.16*(q.up||0)+.07*wob:q.st==='pop'&&q.t<.9?.10*Math.sin(q.t*3.5):0,pitch:st?.16+.08*wob:0});
  const H=q.hold&&w.free&&q.st==='walk'?1:0,k=L.ease(b,'hold',H,dt,3);if(st){const h=ahead(q,.75);h.z=S.ground(q.x,q.y)+.62+.12*Math.sin(t*5);L.reach(b,TR,[0,-.065,-.07],h,.7)}else if(k>.02){const tl=L.spot(me,'tail4',0,-.14,0);L.reach(b,TR,[0,-.065,-.07],tl,k)}
  b.mudU.value=st?.92:Math.max(.25,b.mudU.value-dt*.02);if(st&&wob>.6&&Math.random()<dt*9)L.burst(q.x,q.y,S.ground(q.x,q.y)+.05,2,{c:'#6b4a2c',s:.05,up:1.6,v:1,wide:.5});if(!st){L.track(b,.11,'#4a3a2c',.4);L.cast(b,.95,.6,.32)}}}
 L.track(cousin,.17,'#4a3a2c',.4);L.cast(cousin,1.5,1.15,.55);for(const b of[mom,aunt])if(b.m.root.visible){L.track(b,.23,'#4a3a2c',.4);L.cast(b,2.1,1.6,.8)}
 hippos.forEach(h=>{h.m.root.visible=dist(p,h)<60;if(!h.m.root.visible)return;if(h.t<=0){h.st=h.st==='act'?'idle':'act';h.t=h.st==='act'?4.2:6+Math.random()*8}L.pose(h,dt,s);L.stand(h,p,{mid:.8,z:-1.02})})}
const m4=new T.Matrix4(),q1=new T.Quaternion(),e1=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3();
function moveThings(p,w,dt,t){let n=0;const put=(x,y,z,s,c,r=0)=>{if(n>=40)return;m4.compose(v1.set(x-p.x,z,-(y-p.y)),q1.setFromEuler(e1.set(r,r*2,r*.5)),v2.setScalar(s));apples.setMatrixAt(n,m4);apples.setColorAt(n++,L.col(FC[c]))};
 w.trees.forEach((q,i)=>{const g=fruitT[i];g.position.set(q.x-p.x,S.ground(q.x,q.y),-(q.y-p.y));g.inner.rotation.set(q.sway*.09,0,q.sway*.07);g.visible=dist(p,q)<120;for(let k=0;k<q.left;k++){const h=HANG[k];v1.set(...h).applyEuler(g.inner.rotation);const x=v1.x,y=v1.y,z=v1.z;put(q.x+x,q.y-z,S.ground(q.x,q.y)+y,k===q.left-1?mix(.3,1,q.left<6?1:1):1,k%3,k)}});
 for(const f of w.fruit){if(f.st==='held'){const q=rest(me);f.x=q.x;f.y=q.y;f.z=q.z-.04}put(f.x,f.y,f.z,1,f.c,f.x*3+f.z*2)}apples.count=n;apples.instanceMatrix.needsUpdate=true;apples.instanceColor.needsUpdate=true;for(const f of w.fruit)if(f.st==='down')L.cast({x:f.x,y:f.y,h:0},.1,.12,.12);
 const d=w.dung;dung.visible=baby.visible=!!d;if(d){const g=S.ground(d.x,d.y);dung.position.set(d.x-p.x,g,-(d.y-p.y));baby.position.copy(dung.position);const k=w.grow,a=ss(.02,.16,k)*ss(.34,.22,k),b=ss(.18,1,k);baby.sprout.visible=a>.01;baby.sprout.scale.setScalar(Math.max(.01,a*1.5));baby.tree.visible=b>.01;baby.tree.scale.set(Math.max(.02,b*.95),Math.max(.02,b),Math.max(.02,b*.95));dung.scale.setScalar(Math.max(.01,1-ss(.25,.6,k)))}
 const f=clamp(w.flies-w.mud*1.2,0,1);flies.visible=f>.02;if(flies.visible)for(let i=0;i<26;i++){const on=i<26*f,a=t*(1.3+hash(i,1)*1.8)+i*2,r=1.0+.5*Math.sin(t*2.1+i*3),b=ahead(p,Math.cos(a*.7+i)*1.5+.4,Math.sin(a)*r);m4.makeScale(on?1:.001,on?1:.001,on?1:.001).setPosition(b.x-p.x,S.ground(p.x,p.y)+1.5+.7*Math.sin(t*3+i*1.7),-(b.y-p.y));flies.setMatrixAt(i,m4)}if(flies.visible)flies.instanceMatrix.needsUpdate=true}
let ringT=0;function late(p,w,dt,t){ringT-=dt;if(p.doing==='rumble'&&ringT<=0){ringT=.22;L.ring(p.x,p.y,9,'#ffd93d',.75,1.5)}if(w.known&&!w.free&&w.answered>0){w.answered-=dt;if(ringT<=0){ringT=.35;const a=S.to(p,S.STUCK)*D;for(const d of[4])L.ring(p.x+Math.sin(a)*d,p.y+Math.cos(a)*d,2.6,'#6fdcff',.85,1.0)}}
 if(w.calf.st==='stuck'&&dist(p,S.STUCK)<30&&Math.random()<dt*.8)L.ring(S.STUCK.x,S.STUCK.y,1.4,'#8a6440',.5,1.2)}

// ---------- The camera ----------
function view(p,w,C){const M=p.mode;if(M==='push')return{d:7.6,e:.13,a:52,ly:2.2,f:1.2,base:p.h,hole:1.8};if(M==='grab')return{d:5.6,e:.15,a:58,ly:1.05,f:1.4,base:p.h,hole:1.8};if(M==='mud')return{d:7.2,e:.16,a:62,ly:1.5,f:.2,base:p.h,hole:2};
 if(M==='plop')return{d:7.2,e:.12,a:118,ly:1.1,f:-1.1,base:p.h,hole:2};if(M==='watch'){const k=ss(.1,.9,w.grow),q=w.dung;return{d:mix(6.2,11,k),e:mix(.16,.05,k),a:0,ly:mix(.9,2.8,k),at:{x:mix(p.x,q.x,.62),y:mix(p.y,q.y,.62)},base:S.to(p,q)+72,hole:2.6,fast:1.6}}
 if(M==='tug'||M==='free')return{d:7.4,e:.15,a:64,ly:1.0,base:p.h,at:{x:(p.x+w.calf.x)/2,y:(p.y+w.calf.y)/2},hole:2.4,fast:2.4};
 if(p.doing==='slurp')return{d:6.4,e:.18,a:38,ly:1.2,f:1.5,hole:1.8,fast:2};if(p.doing==='spray')return{d:7.4,e:.19,a:8,ly:1.7,f:3.4,hole:1.8};if(p.doing==='rumble')return{d:9,e:.25,ly:1.4,f:.6,shake:.035*ss(.1,.5,p.call),hole:1.8};
 if(w.surf&&w.endT>0)return{d:11,e:.07,a:0,ly:1.9,f:.5,base:278,hole:2,fast:1.1};return{d:7.8,e:.20,ly:1.85,f:1.6,hole:1.7,fast:3}}
const A=W.loango=W.stage(S,{ground:[['#8a9a48','#b9b860','#e0d88a',1],['#7a6040','#a9814d','#d39a50',2],['#dcc193','#f4e2b8','#fff6dc',0],['#6f4c33','#93694a','#5a3c28',3]],wet:'#4d8a86',water:{clear:'#8fd6c6',deep:'#1d6e84',surf:.9,k:.75,edge:.28,where:'step(w.x,-30.)'},animals:['forestelephant','elephantcalf','hippo'],build,cast:animals,
 move(p,w,dt,s,t){const eve=w.eve;s.t=mix(10.4,17.72,Math.pow(eve,1.2))*3600;moveMe(p,w,dt,s,t);moveOthers(p,w,dt,s,t);moveThings(p,w,dt,t)},late,view,air:620,groundTail:'{float q=smoothstep(1.6,2.6,vP.y)*smoothstep(70.,78.,length(w-vec2(-2.,2.)));float t=ns(w*.55)*.5+ns(w*1.7)*.5;k=mix(k,mix(vec3(.10,.27,.13),vec3(.40,.60,.22),t*smoothstep(-.2,.7,l)+.12),q);}',farthest:3000,span:80,bits:320,over:.5,
 reset(){mudU.value=wetU.value=mudC.value=wetC.value=0;if(calf)calf.mudU.value=.92;for(const a of[me,cousin,mom,aunt,calf])if(a){a.e={};a.last=null;a.ox=undefined;a.oy=undefined;a.oh=undefined}}});
A.wet=k=>{wetU.value=Math.min(1,wetU.value+k)};A.mouth=()=>mouth(me);A.tip=()=>rest(me);A.rest=REST=>0;A.who=()=>({me,cousin,mom,aunt,calf});
})();
