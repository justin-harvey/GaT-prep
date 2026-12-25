// The people, horses and herons of the two time machines. tools/people and tools/animals make the models; this file puts them in place and moves them a little.
// FOLK.one(id, {wear, act}) makes one person up close. FOLK.geo(name, wear) is a light copy for crowds (people/crowd.js).
window.FOLK=(()=>{
'use strict';
const W=SEAWORLD,PEOPLE={'wabanaki-woman':2,'wabanaki-man':2,'wabanaki-child':2,'clam-digger':2,fisherman:2,'fisherman-hauling':2,townsman:2,townswoman:2,townsboy:2},ANIMALS={horse:1,heron:1},all=[],geos={};let K,T,v0,v1,qa,qb;
const kit=()=>{K=W.kit;T=K.T||THREE;v0=new T.Vector3();v1=new T.Vector3();qa=new T.Quaternion();qb=new T.Quaternion()};
async function load(ids){kit();if(!W.smooth)return;W.smooth.init(Object.assign({T},K));W.smooth.add(PEOPLE);W.smooth.add(ANIMALS);await Promise.race([Promise.all(ids.map(W.smooth.load)),new Promise(r=>setTimeout(r,20000))])}
// a person or an animal, facing the same way as everything else here (z). Nothing if the model couldn't load: then the simple figure stands there
function one(id,o={}){if(!W.smooth||!W.smooth.ready(id))return null;const m=W.smooth.make(id,false,o.wear||0),g=new T.Group();m.root.rotation.y=Math.PI;g.add(m.root);if(o.dark)m.lods.forEach(e=>{const c=e.geometry.attributes.tint,q=new T.BufferGeometry(),u=c.array.slice();for(const n in e.geometry.attributes)q.setAttribute(n,e.geometry.attributes[n]);for(let i=0;i<u.length;i+=4){u[i]*=.62;u[i+1]*=.60;u[i+2]*=.70}q.setAttribute('tint',new T.BufferAttribute(u,4,true));q.setIndex(e.geometry.index);e.geometry=q});if(o.shade===false&&m.shade)m.shade.visible=false;if(o.with)g.add(o.with);
 const a={g,m,id,ix:m.m.ix,act:o.act||'idle',ph:o.ph??all.length*1.7,o};if(ANIMALS[id])Object.assign(a,{x:0,y:0,h:0,st:'idle',t:2+all.length%3,k:{},i:all.length,fear:0,big:1,d:{move:'walk',act:'headup',wade:id==='heron',...(o.d||{})}});all.push(a);g.folk=a;return g}
const raw=(s,O)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new O(u.buffer)};
function geo(name,wear=0){const c=window.CROWDS&&CROWDS[name];if(!c)return null;const k=name+wear%c.c.length;if(geos[k])return geos[k];if(!T)kit();const p=raw(c.v,Int16Array),n=raw(c.n,Int8Array),q=raw(c.c[wear%c.c.length],Uint8Array),P=new Float32Array(p.length),N=new Float32Array(n.length),C=new Float32Array(q.length);for(let i=0;i<p.length;i++){const s=i%3===1?1:-1;P[i]=p[i]/8000*s;N[i]=n[i]/127*s;C[i]=Math.min(1,q[i]/255*1.06+.03)} // turned around, to face z
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(raw(c.t,Uint16Array),1));return geos[k]=g}
// many people at once. list: spots like Pop's, each with who (a name) and wear
function crowd(list,Pop,add,ink=0){const by={};for(const b of list){const n=CROWDS[b.who].c.length,k=b.who+'|'+b.wear%n;(by[k]=by[k]||[]).push({...b,c:undefined,s:(b.s||1)*1.17})}const mat=K.mat({vc:1});for(const k in by){const[w,c]=k.split('|');add(Pop(by[k],geo(w,+c),{mat,how:'all',ink}).g)}}
// ---------- Moving ----------
const turn=(b,x,y,z)=>b&&b.rotation.set(x,y,z,'YXZ');
// an arm reaches for a spot (in the model's own space): shoulder, elbow, wrist
function reach(a,s,to){const B=a.m.m.bones,ix=a.ix,q=n=>B[ix[n+s]][2],S=q('arm'),E=q('fore'),H=q('hand'),d=(p,o)=>[p[0]-o[0],p[1]-o[1],p[2]-o[2]],len=v=>Math.hypot(...v),l1=len(d(E,S)),l2=len(d(H,E));let t=d(to,S),D=len(t);const m=(l1+l2)*.995;if(D>m){t=t.map(c=>c*m/D);D=m}
 const u=t.map(c=>c/D),k=(l1*l1+D*D-l2*l2)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-k*k)),p=[s==='R'?.7:-.7,-1,.25],dot=p[0]*u[0]+p[1]*u[1]+p[2]*u[2],w=p.map((c,i)=>c-u[i]*dot),L=len(w)||1,e=u.map((c,i)=>c*k+w[i]/L*h);
 v0.set(...d(E,S)).normalize();v1.set(...e).normalize();qa.setFromUnitVectors(v0,v1);v0.set(...d(H,E)).normalize();v1.set(...d(t,e)).normalize();qb.setFromUnitVectors(v0,v1);const M=a.m.bones;M[ix['arm'+s]].quaternion.copy(qa);M[ix['fore'+s]].quaternion.copy(qa).invert().multiply(qb)}
function step(dt,t,s,calm){const cam=W.cam();for(const a of all){let p=a.g,on=true;while(p&&on){on=p.visible;p=p.parent}if(!on)continue;const w=calm?.35:1,q=(t+a.ph)*w,m=a.m,B=m.bones,ix=a.ix;
 if(ANIMALS[a.id]){const drink=a.act==='drink';a.t-=dt*w;if(a.t<=0){a.st=a.st==='graze'?'idle':'graze';a.t=a.st==='graze'?(drink?7+a.i%3*2:1.6):(drink?3:4+a.i%4*2)}a.ph+=dt*w;W.smooth.pose(a,dt*w,.13,s)}
 else{const look=.34*Math.sin(q*.41)+.20*Math.sin(q*.93+1),br=Math.sin(q*1.7),f=a.act,b=n=>B[ix[n]],dig=Math.sin(q*2.3);if(f==='haul'){turn(b('head'),.10,-.05+look*.3,0);if(a.hands){reach(a,'R',a.hands[0]);reach(a,'L',a.hands[1])}}
  else{turn(b('hips'),0,0,f==='idle'?.012*Math.sin(q*.6):0);turn(b('chest'),.010*br+(f==='dig'?.07*dig:0),look*.10,0);turn(b('head'),.05*Math.sin(q*.53)+(f==='mend'?-.10+.12*Math.max(0,Math.sin(q*.31)):f==='dig'?-.05*dig:0),look*(f==='idle'?1:f==='watch'?.35:.4),.03*Math.sin(q*.7));
   if(f==='mend'){const k=Math.sin(q*3.1)*(Math.sin(q*.5)>-.3?1:.1);turn(b('foreR'),.10*k,.16*k,0);turn(b('foreL'),.04*k,-.05*k,0)}else if(f==='dig'){turn(b('armR'),.16*dig,0,0);turn(b('armL'),.16*dig,0,0)}
   else if(f==='wave'){turn(b('armR'),.25,0,2.35+.05*br);turn(b('foreR'),0,0,.35+.42*Math.sin(q*7))}else{turn(b('armR'),.03*Math.sin(q*.8),0,.015*br);turn(b('armL'),.03*Math.sin(q*.8+2),0,-.015*br)}}}
 a.g.getWorldPosition(v0);const far=v0.distanceTo(cam.position)>(ANIMALS[a.id]?46:34)*(cam.fov<50?1:.8);m.lods.forEach((e,i)=>e.visible=(i===0)!==(far&&m.lods.length>1))}}
return{load,one,geo,crowd,step,all,kit,mesh:(n,w)=>{const g=geo(n,w);return g&&new T.Mesh(g,K.mat({vc:1}))}}
})();
