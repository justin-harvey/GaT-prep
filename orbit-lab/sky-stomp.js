// Sky Lab's secret: a giant footprint in the water. Park the seaplane on it in Just Fly, wake the giant, and stomp around as a supersize T. rex.
// The city is toy blocks: tall towers tumble and stack themselves back up, low buildings go flat and pop up again (sky-crumble.js).
// Bridges, statues and temples are always solid, and nobody is ever hurt. The T. rex is the one from the World Time Machine, ten times bigger.
(()=>{
'use strict';
const W=SEAWORLD,S=SKYSIM,A=W.air,G=window.__sky,T=THREE,D=Math.PI/180,{clamp,mix}=S,$=i=>document.getElementById(i),TEST=/[?&]test/.test(location.search),BIG=10,TALL=Math.round(4.9*BIG*3.28/10)*10;
// spot: the footprint, where the plane parks. up: where he comes out of the water. to: which way he faces, in city directions
const HOME={'Tokyo':{spot:[-226,322],up:[-222,404],to:0},'New York':{spot:[-14,352],up:[4,424],to:0}},NEAR=42;
const HERE=document.currentScript.src.replace(/[^/]*$/,''),script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=HERE+src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(src))};document.head.append(s)});
let P,print=null,prints=null,rex=null,job=null,X=null,shake=0,bub=0;const v3=new T.Vector3(),q3=new T.Vector3();
const spot=()=>{const h=HOME[G.city];return h&&G.R?G.R.fwd(...h.spot):null},off=()=>{const q=spot();return q&&G.p?Math.hypot(q[0]-G.p.x,q[1]-G.p.y):1e9};
const at=()=>!!(G.mode==='fly'&&G.free&&!G.school&&!X&&G.p.wet&&G.p.v<9&&off()<NEAR&&rex);
// ---------- Footprints: three toes and a heel ----------
function foot(){const s=new T.Shape(),toe=(a,l,w)=>{const c=Math.cos(a),n=Math.sin(a),q=(x,y)=>[x*c+y*n,y*c-x*n];return[[-w,.12],[-w*1.15,l*.55],[-w*.5,l*.86],[0,l],[w*.5,l*.86],[w*1.15,l*.55],[w,.12]].map(p=>q(...p))},l=[[-.17,-.34],[-.26,-.12],...toe(-.72,.78,.125),...toe(0,1,.14),...toe(.72,.78,.125),[.26,-.12],[.17,-.34],[0,-.42]];s.moveTo(...l[0]);for(const p of l.slice(1))s.lineTo(...p);s.closePath();return new T.ShapeGeometry(s).rotateX(-Math.PI/2)}
function build(){P=W.parts;const g=foot(),m=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
 print=new T.Group();const a=new T.Mesh(g,m(0x0b3568,.8)),b=new T.Mesh(g,m(0xc9f6ff,.8));b.scale.setScalar(1.13);b.position.y=-.004;a.renderOrder=3;b.renderOrder=2;print.add(b,a);print.scale.setScalar(27);print.visible=false;P().scene.add(print);
 prints=new T.InstancedMesh(g,m(0x5b4a3a,.42),70);prints.frustumCulled=false;prints.i=0;prints.l=[];prints.visible=false;P().scene.add(prints)}
function mark(x,y,z,h){const i=prints.i++%70;prints.l[i]={x,y,z,h}}
const load=()=>job||(job=(async()=>{if(!W.smooth){await script('ocean-smooth.js');W.smooth.init(W.kit)}W.smooth.add({trex:1});await W.smooth.load('trex');const m=W.smooth.make('trex');if(!m)throw new Error('no trex');m.root.scale.setScalar(BIG);m.root.visible=false;P().scene.add(m.root);rex={m,a:{m,d:{move:'walk',act:'yawn',actT:2.4},st:'idle',x:0,y:0,h:0,ph:0,t:0,k:{},i:1,big:BIG,fear:0}}})().catch(e=>{console.warn('The giant is still asleep',e);setTimeout(()=>{job=null},8000)}));
// ---------- Sounds: deep and low ----------
const U=()=>G.ui,boom=k=>{U().sweep(130,70,32,.5,.5*k,.7);U().tone(46,.34,.42*k,'sine')},rumble=()=>{const u=U();u.sweep(190,120,46,2.2,.75,.8);for(const[f,w]of[[41,0],[55,.05],[62,.12],[49,.5],[37,.9]])u.tone(f,1.5,.2,'sawtooth',w)},pop=n=>{for(let i=0;i<Math.min(4,n);i++)U().tone(420+Math.random()*380,.08,.1,'triangle',i*.07)};
const calm=()=>P().still.matches,quake=k=>{if(!calm())shake=Math.max(shake,k)};
// ---------- Waking up, and going back to the plane ----------
function wake(){if(!at())return;const h=HOME[G.city],[x,y]=G.R.fwd(...h.up),a=rex.a,H=S.norm(h.to+G.R.c.face);A.crumble.reset();
 X=G.stomp={p:{x,y,z:.4,h:H,v:0,thr:0,wet:true,pitch:0,roll:0,off:true,t:0,events:[]},x,y,h:H,v:0,z:-52,rise:0,on:false,towers:0,seen:new Set(),low:0,hop:0,roar:0,ph:[0,0],tail:H,cam:null,said:0};
 Object.assign(a,{x,y,h:H,ox:x,oy:y,oh:H,st:'idle',t:0,k:{},ph:0});rex.m.ph=0;rex.m.root.visible=true;prints.visible=true;prints.l=[];prints.i=0;G.thr(0);G.p.v=0;Object.assign(A.cam,{yaw:0,pitch:0,own:camera});A.crumble.wait=L=>!!X&&Math.hypot(L.u-X.c[0],L.v-X.c[1])<L.r+75;X.c=G.R.back(x,y);
 $('play').classList.add('stomp');$('knob').textContent='🦖';$('sU').textContent='GO';$('sD').textContent='BACK';G.P.rex=G.P.rex||{};const first=!G.P.rex[G.city];G.P.rex[G.city]=G.P.rex[G.city]||1;U().save();X.first=first;U().untell();rumble();quake(1.4);U().toast('You found the secret!',2.4);G.guide();G.hud(true)}
function leave(){if(!X)return;X=G.stomp=null;A.cam.own=null;A.crumble.wait=null;A.cam.yaw=A.cam.pitch=0;A.cam.snap=true;A.crumble.popAll();rex.m.root.visible=false;prints.visible=false;$('play').classList.remove('stomp');$('knob').textContent='✈️';G.labels()}
function back(){const n=X&&X.towers;leave();G.say='';G.hud(true);G.guide();U().toast(n?'What a stomp! Back in the plane.':'Back in the plane!',2)}
// ---------- Moving ----------
// he can't go through a bridge or a statue, off into deep water, or out of the city
function free(x,y,h){const E=G.R.env;if(Math.hypot(x-E.mid[0],y-E.mid[1])>E.reach-60)return'far';const s=Math.sin(h*D),c=Math.cos(h*D);for(const d of[0,14,30])for(const z of[18,24,32])for(const k of d<20?[-9,0,9]:[0])if(E.art(x+s*d+c*k,y+c*d-s*k,z))return'art';if(E.land(x,y)<0){let near=false;for(let i=0;i<12&&!near;i++)for(const r of[70,140])if(E.land(x+Math.sin(i/12*6.283)*r,y+Math.cos(i/12*6.283)*r)>=0)near=true;if(!near)return'deep'}else if(E.land(x,y)>70)return'far';return''}
const WHY={art:'Careful! That one stays up.',deep:'Too deep! Turn around.',far:'Back to the city!'};
function count(n){if(!n)return;const a=X.towers;X.towers+=n;U().sweep(900,260,70,.5,.4,.6);U().sweep(150,110,45,2.4,.55,.5);for(let i=0;i<8;i++)U().tone(170+Math.random()*420,.07,.12,'square',.1+Math.random()*1.6);quake(.8);const pass=k=>a<k&&X.towers>=k;if(a===0)U().toast('CRUMBLE!',1.5);if(pass(10)){U().tada();U().toast('Ten towers! You’re the King of Stomp!',2.8)}if(pass(25)){U().tada();U().toast('25 towers! WOW!',2.4)}if(pass(50)){U().tada();U().toast('50 towers! Unstoppable!',2.6)}G.P.rex[G.city]=Math.max(G.P.rex[G.city]||1,X.towers);U().save();G.hud(true)}
function squish(u,v,r){const n=A.crumble.squash(u,v,r);if(n){X.low+=n;pop(n)}return n}
const go=(x,y)=>G.R.back(x,y),front=d=>go(X.x+Math.sin(X.h*D)*d,X.y+Math.cos(X.h*D)*d);
function dust(x,y,n,k){const wet=G.R.env.land(x,y)<0;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(5+Math.random()*9)*k;if(wet)A.puff(x+Math.cos(a)*5*k,y+Math.sin(a)*5*k,.6,Math.cos(a)*s,Math.sin(a)*s,(8+Math.random()*10)*k,.8+Math.random(),1.3);else A.puff(x+Math.cos(a)*5*k,y+Math.sin(a)*5*k,3+Math.random()*3,Math.cos(a)*s,Math.sin(a)*s,1+Math.random()*3,(1.8+Math.random()*2)*k,1+Math.random()*.9,W.kit.col(i%2?'#efe6d8':'#ffffff'),2)}}
function stomp(){if(!X||!X.on||X.hop||G.paused)return;X.hop=.001;X.far=clamp(X.v,0,34)*1.25;U().tone(150,.32,.12,'triangle')}
function roar(){if(!X||!X.on||X.roar>0||G.paused)return;X.roar=2.4;rex.a.st='act';rex.a.t=2.4;rumble();quake(.9);X.shout=.75}
function tick(dt){const a=rex.a,E=G.R.env,I=G.inp,k=c=>I.keys.has(c)?1:0;X.p.t+=dt;a.ph+=dt;if(a.t>0&&(a.t-=dt)<=0)a.st='idle';if(X.roar>0)X.roar-=dt;
 if(!X.on){X.rise=Math.min(1,X.rise+dt/(TEST?.2:3.1));if(Math.random()<.7)dust(X.x+(Math.random()-.5)*40,X.y+(Math.random()-.5)*70,1,1.2);if(X.rise>=1){X.on=true;roar();G.guide();G.hud(true);if(X.first)X.tell=2.8}}
 if(X.tell&&(X.tell-=dt)<=0){X.tell=0;U().fact({name:'Supersize!',fact:'A real T. rex was 40 feet long. You are ten times bigger!'})}
 const tx=clamp(k('ArrowRight')-k('ArrowLeft')+I.sx,-1,1),ty=clamp(k('ArrowUp')+k('KeyW')-k('ArrowDown')-k('KeyS')+I.sy,-1,1),e=1-Math.exp(-dt*5);I.x+=(tx-I.x)*e;I.y+=(ty-I.y)*e;const can=X.on&&!X.hop?1:0,J=X.hop?W.smooth.leap(X.hop):null,fly=J&&X.hop>J.go&&X.hop<J.land,want=J?fly?X.far:0:can*(I.y>0?I.y*34:I.y*13);X.v+=(want-X.v)*(1-Math.exp(-dt*(fly?14:J?5:2.2)));if(Math.abs(X.v)<.05)X.v=0;
 const turn=X.w=(X.w||0)+(can*I.x*(38+18*Math.abs(I.y))*(X.v<-1?-1:1)-(X.w||0))*(1-Math.exp(-dt*5)),h=S.norm(X.h+turn*dt),x=X.x+Math.sin(h*D)*X.v*dt,y=X.y+Math.cos(h*D)*X.v*dt;X.h=h;X.stop=0;
 if(X.v){const no=free(x,y,h),was=no&&free(X.x,X.y,h);if(!no||was&&was===no&&X.v<0||no!=='art'&&was===no&&Math.hypot(x-E.mid[0],y-E.mid[1])<Math.hypot(X.x-E.mid[0],X.y-E.mid[1])){X.x=x;X.y=y}else{X.v=0;X.stop=1;if(X.p.t>X.said){X.said=X.p.t+3.5;U().toast(WHY[no],1.6)}}}
 // a jump, and a mighty landing
 let up=0;a.leap=null;if(J){const was=X.hop,q=X.hop+=dt,L=W.smooth.leap(q);a.leap=L;up=L.y*BIG;if(was<L.go&&q>=L.go){U().sweep(200,700,260,.6,.3,.8);dust(X.x,X.y,12,1.4)}if(q>=L.end){X.hop=0;a.leap=null}if(was<L.land&&q>=L.land){const[u,v]=front(4);boom(1.3);quake(1.8);dust(X.x,X.y,30,2.2);squish(u,v,52);count(A.crumble.smash([[u,v,44]],X.h));A.crumble.kick(u,v,50,X.h);for(const f of['pawHR','pawHL'])step(f,true)}}
 const g=E.land(X.x,X.y),low=g<0?-7:g-.1;X.z+=((X.on?low:mix(-52,low,X.rise*X.rise*(3-2*X.rise)))-X.z)*(X.on?1-Math.exp(-dt*3):1);
 // towers that touch his nose, chest, hips or swinging tail
 if(X.on){const sw=Math.abs(S.wrap(X.h-X.tail))>.25?1:0;X.tail=X.h;X.c=go(X.x,X.y);if(X.v||sw||X.p.t-(X.poke||0)>.5){X.poke=X.p.t;const l=[[...front(38),7],[...front(16),11],[...front(0),11]];if(sw)l.push([...front(-30),6],[...front(-46),5]);count(A.crumble.smash(l,X.v<0?X.h+180:X.h));if(X.v){squish(...front(14),19);squish(...front(-6),15);A.crumble.kick(...front(8),15,X.v<0?X.h+180:X.h)}}}
 // his rumble shakes the next tower to pieces
 if(X.shout&&(X.shout-=dt)<=0){X.shout=0;const c=G.R.c.face,l=A.crumble.lots().filter(L=>L.state==='whole').map(L=>{const[a,b]=G.R.fwd(L.u,L.v),d=Math.hypot(a-X.x,b-X.y);return[d,Math.abs(S.wrap(Math.atan2(a-X.x,b-X.y)/D-X.h)),L]}).filter(q=>q[0]<210&&q[1]<38).sort((a,b)=>a[0]-b[0]).slice(0,2);for(const q of l)count(A.crumble.smash([[q[2].u,q[2].v,1]],X.h,1))}
 const n=A.crumble.squishTick(dt,(u,v)=>Math.hypot(u-X.c[0],v-X.c[1])>70);if(n)pop(n);for(const q of A.crumble.check({wet:true}))if(q==='up'&&X.p.t>(X.upT||0)){X.upT=X.p.t+9;for(let i=0;i<16;i++)U().tone(260*Math.pow(1.0595,i),.09,.08,'triangle',i*.14)}
 Object.assign(a,{x:X.x,y:X.y,h:X.h});Object.assign(X.p,{x:X.x,y:X.y,h:X.h});X.up=up;const m=rex.m;W.smooth.force=0;const o=X.ph.slice();W.smooth.pose(a,dt,0,{mode:'bay',x:X.x+Math.sin(X.h*D)*300,y:X.y+Math.cos(X.h*D)*300,h:0});W.smooth.force=undefined;m.root.position.set(0,X.z+up,0);m.root.rotation.set(0,-X.h*D,0);
 m.m.legs.forEach((l,i)=>{const u=(m.ph+l.phase+1)%1;X.ph[i]=u;if(X.on&&Math.abs(X.v)>4&&!X.hop&&(X.v>0?o[i]>W.smooth.DUTY&&u<=W.smooth.DUTY:o[i]<W.smooth.DUTY&&u>=W.smooth.DUTY))step(i?'pawHL':'pawHR')})}
function step(n,quiet){const m=rex.m;m.root.updateMatrixWorld(true);v3.setFromMatrixPosition(m.bones[m.m.ix[n]].matrixWorld);const x=X.x+v3.x,y=X.y-v3.z,g=G.R.env.land(x,y);if(g>=0)mark(x,y,g+.35,X.h);const[u,v]=go(x,y);squish(u,v,9);if(quiet)return;boom(.55+.3*Math.min(1,Math.abs(X.v)/30));quake(.38);dust(x,y,7,.9)}
// ---------- Watching him: from behind and above, higher when a tower is in the way ----------
function camera(cam,dt,q,tall){const c=X.cam=X.cam||{h:X.h+(X.on?0:0),e:.3,d:200,z:20},C=A.cam,kk=1-Math.exp(-dt*2.4);c.h=S.norm(c.h+S.wrap(X.h-c.h)*kk);const h=(c.h+C.yaw+(X.on?-20:-20-135*(1-X.rise)**1.5))*D,E=G.R.env,far=(tall?196:150),d0=X.on?far:far*1.12,zt=X.on?30:mix(8,30,X.rise);c.z+=(zt+Math.max(0,X.z)*.6-c.z)*kk;c.d+=(d0-c.d)*kk;let e=.34;for(;e<1.12;e+=.13){let hit=false;for(let k=.4;k<=1.01&&!hit;k+=.12){const l=Math.cos(e)*c.d*k;hit=E.wall(X.x-Math.sin(h)*l,X.y-Math.cos(h)*l,c.z+Math.sin(e)*c.d*k)}if(!hit)break}c.e+=(e-c.e)*(1-Math.exp(-dt*(e>c.e?4:1)));
 const a=clamp(c.e+C.pitch,.08,1.35),l=Math.cos(a)*c.d,sx=shake>0?(Math.random()-.5)*shake*2:0,sy=shake>0?(Math.random()-.5)*shake*2:0;shake=Math.max(0,shake-dt*2.6);cam.position.set(-Math.sin(h)*l+sx,Math.max(4,c.z+Math.sin(a)*c.d+sy),Math.cos(h)*l);cam.fov=tall?62:52;cam.up.set(0,1,0);v3.set(Math.sin(c.h*D)*34,c.z+8+sy*.5,-Math.cos(c.h*D)*34);cam.lookAt(v3);cam.setViewOffset(q.res.x,q.res.y,0,(tall?.15:-.02)*q.res.y,q.res.x,q.res.y);cam.updateProjectionMatrix()}
// ---------- Every moment, also while he flies ----------
const m4=new T.Matrix4(),mr=new T.Matrix4();function extra(p,dt,t){if(!print)build();const q=spot(),show=q&&G.mode==='fly'&&!G.school;print.visible=!!show&&!X;if(show){print.position.set(q[0]-p.x,.75,-(q[1]-p.y));print.rotation.y=-(HOME[G.city].to+G.R.c.face)*D;
  if(!X&&G.free&&off()<420&&!rex)load();
  // something big is breathing down there
  if(!X&&G.p.wet&&off()<150&&dt>0){bub+=dt;if(bub>.12){bub=0;const a=Math.random()*6.283,r=Math.random()*13;A.puff(q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r,.6,0,0,2+Math.random()*3,.5+Math.random()*.9,.9)}}}
 if(X){const o=G.p,g=A.plane(),far=Math.hypot(o.x-p.x,o.y-p.y);g.position.set(o.x-p.x,o.z+Math.sin(t*1.3)*.1,-(o.y-p.y));g.rotation.set(Math.sin(t*1.1)*.015,-o.h*D,Math.sin(t*.9)*.02);g.visible=far<1500;
  for(let i=0;i<70;i++){const k=prints.l[i];if(k)m4.makeRotationY(-k.h*D).scale(v3.set(7.2,1,7.2)).setPosition(k.x-p.x,k.z,-(k.y-p.y));else m4.makeScale(0,0,0);prints.setMatrixAt(i,m4)}prints.instanceMatrix.needsUpdate=true}else if(print)A.plane().visible=true}
A.extra.push(extra);
function hud(){$('wakeB').hidden=!at();if(!X)return;$('nums').innerHTML=`<div><small>You are</small><b>${TALL} ft tall</b></div><div><small>Towers</small><b>${X.towers}</b></div><div><small>Squished</small><b>${X.low}</b></div>`;$('cR').innerHTML=`<span>🦖 ${G.R?SKYTOURS.title(G.city):''}</span>`}
const say=()=>X?!X.on?'Something BIG is waking up…':X.towers<1?'You’re a giant T. rex! Push the stick to walk. It’s all toy blocks!':X.towers<10?'Knock down ten towers! Nobody gets hurt.':'Stomp away! The blocks fix themselves.':G.free&&G.p.wet&&off()<150&&G.phase!=='takeoff'?at()?'Bubbles! Who is sleeping down there?':'What made that giant footprint? Park on it!':'';
$('wakeB').onclick=()=>wake();$('stompB').onclick=stomp;$('roarB').onclick=roar;$('flyB').onclick=()=>back();
addEventListener('keydown',e=>{if(!X||G.paused||e.repeat)return;if(e.code==='Space')stomp();if(e.code==='KeyR')roar()});
G.rex={HOME,BIG,TALL,at,spot,wake,leave,back,tick,hud,say,stomp,roar,load,off,free,get:()=>rex,state:()=>X};
})();
