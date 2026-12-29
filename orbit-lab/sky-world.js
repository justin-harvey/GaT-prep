// Sky Lab pictures: the same sea, sky and cities as Ocean Lab, seen from a little seaplane.
// The plane stays in the middle and the world slides past. A city spot is [right, ahead] in meters, as in ocean-cities.js; the world is x east, y north.
(()=>{
'use strict';
const W=SEAWORLD,S=SKYSIM,D=Math.PI/180,{clamp,mix}=S,FAR=7000,T=THREE;let K,P,col,paint,join,B,plane=null,town=null,cur=null,puffs=null,rings=[],shadow,hazeT=0;
const sky=W.air={extra:[],cam:{mode:0,yaw:0,pitch:0,snap:true},
 cabin:{build(){},inside:()=>false,out(){},seat(){},window(){}}}; // the inside of the plane: sky-cockpit.js fills this in. The harbor pages use this file without it
const rnd=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,((s^s>>>13)>>>0)/4294967296);

// ---------- More land than a boat can see: the coast goes on, with suburbs, woods and hills ----------
const F=W.city.F;
function stretch(P){const o=[],n=P.length,out=p=>Math.abs(p[0])>=F||Math.abs(p[1])>=F,far=p=>{const a=Math.abs(p[0])>=F,b=Math.abs(p[1])>=F;return[a?Math.sign(p[0])*FAR:p[0],b?Math.sign(p[1])*FAR:p[1]]};
 for(let i=0;i<n;i++){const p=P[i],a=P[(i+n-1)%n],b=P[(i+1)%n];if(!out(p))o.push(p);else if(out(a)&&out(b))o.push(far(p));else if(out(b))o.push(p,far(p));else o.push(far(p),p)}return bend(o)}
// far from the city the rivers and coasts wander, so they don't look drawn with a ruler
function bend(P){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=l>500&&!(Math.abs(a[0])===FAR&&a[0]===b[0]||Math.abs(a[1])===FAR&&a[1]===b[1])?Math.ceil(l/220):1;for(let k=0;k<n;k++){const x=mix(a[0],b[0],k/n),y=mix(a[1],b[1],k/n),e=Math.max(0,y-1300),f=Math.max(0,Math.abs(x)-1300);o.push([x+(Math.abs(x)<FAR?150*(1-Math.cos(e/420))+60*Math.sin(e/170):0),y+(Math.abs(y)<FAR?-90*(1-Math.cos(f/380))-35*Math.sin(f/150):0)])}}return o}
// how each city looks away from its middle: two field colors, wood color, how many houses
const LOOK={'Dakar':0,'Sydney':{},'New York':{homes:1},'Tokyo':{homes:1},'Senegal':{f:['#d9c283','#cdb274'],w:['#8fae52','#7c9a48'],homes:.5,trees:.35},'Mumbai':{f:['#a9c46a','#c2b777'],homes:.8},'Chile':{f:['#c2b26f','#a9ad62'],trees:.5},'Lisbon':{f:['#b9bd6c','#a3b35c'],trees:.6},'Cape Town':{f:['#a9b765','#8fae62'],trees:.6},'San Francisco':{f:['#c3b766','#a3b35c'],trees:.6},'Panama':{f:['#52b04c','#3f9f45'],homes:.35,trees:2},'Rio':{f:['#6cbf58','#4fa35a'],trees:1.4},'Perth':{f:['#9dbb62','#86ad58']}};
const looks=n=>({f:['#86c763','#74b957'],w:['#3f9f57','#58b84f','#2f8a4a'],homes:.7,trees:1,...LOOK[n]});
const ready={};
W.city.extra=(X,c,name)=>{if(!sky.on)return;if(sky.crumble)sky.crumble.take(X,name);if(c.own){X.grove=[];return}const L=looks(name),r=rnd(77),cell=60,seen=new Set();for(const b of X.box)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)seen.add(Math.round(b.u/cell)+i+','+(Math.round(b.v/cell)+j));
 const roofs=[...new Set(X.roof.map(q=>q.c))].slice(0,5),walls=['#fff3dc','#fbf6ea','#ffe0b0','#f0e7d6','#ffd9c4'];if(!roofs.length)roofs.push('#c65b43','#8a93a5','#b87556');
 // neighborhoods: small groups of houses with a gap between them
 for(let v=-1500;v<2900;v+=34)for(let u=-2500;u<2500;u+=34){const x=u+(r()-.5)*10,y=v+(r()-.5)*10,a=r(),b=r(),k=r(),near=Math.exp(-((x/1500)**2+((y-700)/1500)**2)),z=Math.sin(x*.0061+1)*Math.sin(y*.0053+2)+Math.sin(x*.0143+y*.011);if(k>near*L.homes*.95||z<-.15||seen.has(Math.round(x/cell)+','+Math.round(y/cell))||!X.inside(x,y,26)||!X.free(x,y,14)||X.up(x,y)>60)continue;X.house(x,y,11+a*7,9+b*5,5+a*3,{c:walls[Math.floor(b*5)],roof:roofs[Math.floor(k*97)%roofs.length],turn:Math.round(a*3)*90+8,look:0})}
 X.grove=[];const n=Math.round(2600*L.trees);const busy=new Set(X.box.map(b=>Math.round(b.u/22)+','+Math.round(b.v/22)));for(let i=0;i<n*3&&X.grove.length<n;i++){const q=r(),a=r()*6.283,m=420+Math.pow(q,.8)*2300,x=Math.cos(a)*m,y=650+Math.sin(a)*m*.95,z=Math.sin(x*.012+y*.007)+Math.sin(y*.013-x*.004+2);if(z<.1&&r()<.75)continue;if(busy.has(Math.round(x/22)+','+Math.round(y/22))||!X.inside(x,y,14)||!X.free(x,y,5)||X.up(x,y)>130)continue;X.grove.push([x,y,X.up(x,y),4+r()*4.5,Math.floor(r()*3)])}};
function groveMesh(X,L){const l=X.grove;if(!l||!l.length)return null;const ico=()=>new T.IcosahedronGeometry(1,1).scale(1,1.05,1).translate(0,.95,0),g=join([paint(ico(),'#ffffff'),paint(new T.CylinderGeometry(.16,.2,.6,5).translate(0,.05,0),'#b9977a')]),soft=K.soft(ico()),mt=K.mat({vc:1,flat:1}),ik=P().ink(1.5,.5),m=new T.Matrix4(),c=L.w.map(q=>col(q)),G=new T.Group(),part={};
 // in squares, so only the woods he can see are drawn, and only the near ones get an outline
 for(const t of l){const k=Math.round(t[0]/650)+','+Math.round(t[1]/650);(part[k]=part[k]||[]).push(t)}G.parts=[];
 for(const k in part){const l=part[k],M=new T.InstancedMesh(g,mt,l.length),I=new T.InstancedMesh(soft,ik,l.length);l.forEach((t,i)=>{m.makeScale(t[3],t[3],t[3]).setPosition(t[0],t[2]-.3,-t[1]);M.setMatrixAt(i,m);I.setMatrixAt(i,m);M.setColorAt(i,c[t[4]%c.length])});M.computeBoundingSphere();I.computeBoundingSphere();G.add(M,I);const[a,b]=k.split(',').map(Number);G.parts.push([a*650,b*650,M,I])}return G}

// ---------- The ground from above: streets, sidewalks and shadows, painted from where the buildings really stand ----------
const TILE=2300,MID=[0,650],PX=2048;
function hull(p){p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const f=l=>{const h=[];for(const q of l){while(h.length>1&&(h[h.length-1][0]-h[h.length-2][0])*(q[1]-h[h.length-2][1])-(h[h.length-1][1]-h[h.length-2][1])*(q[0]-h[h.length-2][0])<=0)h.pop();h.push(q)}h.pop();return h};return f(p).concat(f(p.slice().reverse()))}
function streets(X,c,sun){const cv=document.createElement('canvas');cv.width=cv.height=PX;const g=cv.getContext('2d'),k=PX/TILE,at=(u,v)=>[(u-MID[0]+TILE/2)*k,(MID[1]+TILE/2-v)*k],foot=(b,m)=>{const a=(b.turn||0)*D,C=Math.cos(a),N=Math.sin(a),w=b.w/2+m,d=b.d/2+m;return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[b.u+x*C+y*N,b.v-x*N+y*C])},poly=q=>{g.beginPath();q.forEach((p,i)=>{const[x,y]=at(...p);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()};
 // red: town or country. green: street or sidewalk. blue: shadow
 g.fillStyle='rgb(0,0,255)';g.fillRect(0,0,PX,PX);const low=X.box.filter(b=>b.y<X.up(b.u,b.v)+6&&b.h>2.5);
 g.globalCompositeOperation='lighter';g.fillStyle='rgb(255,0,0)';for(const b of low)if(b.h>10||b.look)poly(foot(b,15));g.fillStyle='rgb(150,0,0)';for(const b of low)if(!(b.h>10||b.look))poly(foot(b,7));g.fillStyle='rgb(0,255,0)';for(const b of low)poly(foot(b,b.h>10||b.look?3.4:2));
 g.globalCompositeOperation='multiply';g.fillStyle='rgb(255,255,0)';if(sun)for(const b of X.box){if(b.h<4)continue;const h=Math.min(b.h,130)+(b.y>8?b.y*0:0),q=foot(b,0),e=q.map(p=>[p[0]+sun[0]*h,p[1]+sun[1]*h]);poly(hull(q.concat(e)))}
 g.globalCompositeOperation='source-over';const t=new T.CanvasTexture(cv);t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
function groundMat(c,L){const U=P().U,base=c.ground||'#d5cdbf';return new T.ShaderMaterial({vertexColors:true,uniforms:{sun:U.sun,amb:U.amb,fog:U.fog,fogD:U.fogD,map:{value:null},base:{value:col(base)},f1:{value:col(L.f[0])},f2:{value:col(L.f[1])},shelf:{value:null},shelfAt:{value:new T.Vector4()},org:{value:new T.Vector2()}},
 vertexShader:`varying vec3 vL,vP,vC,vN;varying float vD;void main(){vL=position;vC=color;vN=normal;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;p=viewMatrix*p;vD=-p.z;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform sampler2D map,shelf;uniform vec4 shelfAt;uniform vec3 sun,amb,fog,base,f1,f2;uniform vec2 org;uniform float fogD;varying vec3 vL,vP,vC,vN;varying float vD;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
void main(){vec3 c=vC;float up=step(.5,vN.y),sh=1.;vec2 q=vec2(vL.x,-vL.z);
if(up>.5){vec2 tq=(q-vec2(${MID[0].toFixed(1)},${MID[1].toFixed(1)}))/${TILE.toFixed(1)}+.5;vec3 m=texture2D(map,clamp(tq,0.,1.)).rgb;m=mix(vec3(0.,0.,1.),m,step(max(abs(tq.x-.5),abs(tq.y-.5)),.498));sh=m.b;
if(distance(vC,base)<.02){float n=ns(q*.006+3.),e=ns(q*.05);c=mix(f1,f2,step(.5,n+(e-.5)*.22));c=mix(c,c*vec3(1.07,1.05,.96),step(.62,ns(q*.017+9.)+(e-.5)*.1));
c=mix(c,base*vec3(.86,.85,.93),smoothstep(.25,.45,m.r));c=mix(c,mix(base,vec3(1.,.97,.91),.45),smoothstep(.35,.65,m.g));
vec2 w=vec2(vP.x,-vP.z)+org,t=(w-shelfAt.xy)/shelfAt.z+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float d=64.-texture2D(shelf,t).r*255.;c=mix(c,vec3(1.,.90,.66),step(d,7.+e*5.));}}}
float l=dot(vN,sun)*.75+vN.y*.25,b=l>.42?1.:l>.08?.84:l>-.2?.66:.52;b=mix(b,min(b,.66),(1.-sh)*.85);
c=c*mix(vec3(.62,.6,.95),vec3(1.),smoothstep(.5,.9,b))*(b*.5+.5)*amb;c=mix(c,fog,1.-exp(-pow(vD/fogD,2.)));gl_FragColor=vec4(c,1.);}`})}

// ---------- What the plane can bump into ----------
const CELL=4,BIN=44,vk=(a,b,c)=>(a+600)*4000000+(b+600)*1000+c;
function solids(X,c){const vox=new Set(),high=new Map(),bins=new Map(),V=(x,y,z)=>{const a=Math.floor(x/CELL),b=Math.floor(y/CELL),h=Math.floor(z/CELL);if(h<0)return;vox.add(vk(a,b,h));const q=a+','+b;if((high.get(q)??-1)<h)high.set(q,h)};
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();for(const g of X.art){const p=g.attributes.position;for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);d.fromBufferAttribute(p,i+2);const n=Math.min(30,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(d),d.distanceTo(a))/3)));for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){const s=j/n,t=k/n,r=1-s-t;V(a.x*r+b.x*s+d.x*t,-(a.z*r+b.z*s+d.z*t),a.y*r+b.y*s+d.y*t)}}}
 for(const o of [...X.box,...(X.spires||[])]){const m=Math.hypot(o.w,o.d)/2+3;for(let i=Math.floor((o.u-m)/BIN);i<=Math.floor((o.u+m)/BIN);i++)for(let j=Math.floor((o.v-m)/BIN);j<=Math.floor((o.v+m)/BIN);j++){const q=i+','+j;bins.has(q)?bins.get(q).push(o):bins.set(q,[o])}}
 const inBox=(o,u,v)=>{const t=(o.turn||0)*D,C=Math.cos(t),N=Math.sin(t),x=u-o.u,y=v-o.v;return Math.abs(x*C-y*N)<o.w/2+1.6&&Math.abs(x*N+y*C)<o.d/2+1.6};
 return{solid:(u,v,z,skip)=>{if(vox.has(vk(Math.floor(u/CELL),Math.floor(v/CELL),Math.floor(z/CELL))))return true;const l=bins.get(Math.floor(u/BIN)+','+Math.floor(v/BIN));if(l)for(const o of l)if(!(skip&&skip(o))&&z>o.y-1&&z<o.y+o.h+1.5&&inBox(o,u,v))return true;return false},
  top:(u,v,skip)=>{let h=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)h=Math.max(h,((high.get((Math.floor(u/CELL)+i)+','+(Math.floor(v/CELL)+j))??-1)+1)*CELL);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=bins.get((Math.floor(u/BIN)+i)+','+(Math.floor(v/BIN)+j));if(l)for(const o of l)if(!(skip&&skip(o))&&Math.hypot(u-o.u,v-o.v)<Math.max(o.w,o.d)*.7+9)h=Math.max(h,o.y+o.h)}return h}}}

// ---------- A city, ready to fly over ----------
const SH=440,SZ=4600; // the picture of the shallows
function load(name){sky.on=true;const c=W.city.CITY[name];if(!c.wide){c.wide=true;c.land=c.land.map(stretch)}const h=c.face,L=looks(name),fwd=(u,v)=>W.city.turnTo([u,v],h),back=(x,y)=>W.city.turnTo([x,y],-h);
 let R=ready[name];
 if(!R){const g=W.city.build(name),X=g.site,mat=c.own?c.groundMat():groundMat(c,L);g.ground.material=mat;const G=groveMesh(X,L);if(G)g.add(G);if(sky.crumble)sky.crumble.build(name,g,X);
  const own=c.own&&c.depth(),N=own?own.N:SH,Z=own?own.Z:SZ,a=own?own.a:new Uint8Array(SH*SH),[cx,cy]=own?[own.x,own.y]:fwd(0,500),polys=c.land.map(p=>p.map(q=>fwd(...q)));if(!own)for(let j=0;j<SH;j++)for(let i=0;i<SH;i++){const x=((i+.5)/SH-.5)*SZ+cx,y=((j+.5)/SH-.5)*SZ+cy;let d=1e9;for(const p of polys){d=Math.min(d,W.shoreDist(p,x,y)[0]);if(d<-64)break}a[j*SH+i]=clamp(d+64,0,255)}
  const t=new T.DataTexture(a,N,N,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;
  const hills=c.hills||[],isles=(c.isles||[]).map(i=>({...i,p:fwd(...i.at)})),so=solids(X,c);
  const dry=(x,y)=>{const i=Math.floor(((x-cx)/SZ+.5)*SH),j=Math.floor(((y-cy)/SZ+.5)*SH);if(i<0||j<0||i>=SH||j>=SH)return X.inside(...back(x,y));const d=a[j*SH+i];return d<48||d<80&&X.inside(...back(x,y))};
  const land=own?(x,y)=>{const[u,v]=back(x,y);return c.inside(u,v,1)?c.rise(u,v)+.2:-1}:(x,y)=>{for(const i of isles)if(Math.hypot(x-i.p[0],y-i.p[1])<i.r*1.02)return i.h+1;const[u,v]=back(x,y);let q=0;for(const k of hills)q=Math.max(q,W.city.hillAt(k,u,v));if(q>2)return q;return dry(x,y)?2.4:-1};
  R=ready[name]={name,c,g,X,G,mat,shelf:t,at:[cx,cy],size:Z,fwd,back,env:{land,dry:(x,y)=>land(x,y)>=0,solid:(x,y,z)=>{if(z>260)return false;const[u,v]=back(x,y);return so.solid(u,v,z,sky.crumble.skip())||sky.crumble.marks(name,u,v,z)},top:(x,y)=>{const[u,v]=back(x,y);return Math.max(so.top(u,v,sky.crumble.skip()),land(x,y),sky.crumble.top(name,u,v))},
   // the same, with every tower that is standing right now. For the camera, the plane's shadow and falling blocks
   wall:(x,y,z)=>{if(z>260)return false;const[u,v]=back(x,y);return so.solid(u,v,z,sky.crumble.fallen)||sky.crumble.marks(name,u,v,z,true)},roof:(x,y)=>{const[u,v]=back(x,y);return Math.max(so.top(u,v,sky.crumble.fallen),land(x,y),sky.crumble.top(name,u,v,true))},art:(x,y,z)=>so.solid(...back(x,y),z,()=>true),mid:c.mid?fwd(...c.mid):fwd(0,620),reach:c.reach||1750,sea:(x,y)=>W.height(x-(sky.px||0),y-(sky.py||0))}}}
 for(const k in ready)if(k!==name){const m=ready[k].mat.uniforms.map;if(m.value){m.value.dispose();m.value=null}} // only one street picture at a time, so tablets don't run out of memory
 if(sky.crumble&&!R.shaded){R.shaded=true;sky.crumble.shade(name,R.X)}
 cur=R;const b=c.buoys||[0,-420,0,-90],A=fwd(b[0],b[1]),Z=fwd(b[2],b[3]),lane=R.env.lane={x:(A[0]+Z[0])/2,y:(A[1]+Z[1])/2,h:S.norm(Math.atan2(Z[0]-A[0],Z[1]-A[1])/D),len:Math.hypot(Z[0]-A[0],Z[1]-A[1]),wide:56};
 const lay=SEALOG.LAYOUTS['city:'+name].filter(o=>o.kind!=='buoy'),n=5;for(let i=0;i<n;i++)for(const k of[-1,1]){const t=i/(n-1)-.5,a=lane.h*D;lay.push({kind:'buoy',color:i===0||i===n-1?'#ff7a1f':'#ffd93d',s:1.5,x:lane.x+Math.sin(a)*t*lane.len+Math.cos(a)*k*lane.wide/2,y:lane.y+Math.cos(a)*t*lane.len-Math.sin(a)*k*lane.wide/2})}
 if(sky.crumble)sky.crumble.reset();W.reset();W.layout(lay);R.mat.uniforms.shelf.value=R.shelf;R.sunKey='';return R}

// ---------- The seaplane ----------
// gap: [from, to, depth] leaves room at the back edge for a part that moves
const back=(x,span,root,tip,sweep)=>root/2+(tip/2+sweep-root/2)*Math.min(1,Math.abs(x)/(span/2-.6));
function wingShape(span,root,tip,sweep,th,gap){const s=new T.Shape(),a=span/2,e=x=>back(x,span,root,tip,sweep),cut=k=>{if(!gap)return;const l=[[gap[1],0],[gap[1],gap[2]],[gap[0],gap[2]],[gap[0],0]];for(const[x,d]of k<0?l:l.reverse())s.lineTo(k*x,e(x)-d)};s.moveTo(-a+.5,-tip/2+sweep);s.quadraticCurveTo(-a,-tip/2+sweep,-a,sweep);s.quadraticCurveTo(-a,tip/2+sweep,-a+.6,tip/2+sweep);cut(-1);s.lineTo(0,root/2);cut(1);s.lineTo(a-.6,tip/2+sweep);s.quadraticCurveTo(a,tip/2+sweep,a,sweep);s.quadraticCurveTo(a,-tip/2+sweep,a-.5,-tip/2+sweep);s.lineTo(0,-root/2);s.closePath();return new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.05,bevelSize:.07,bevelSegments:2,curveSegments:8}).rotateX(Math.PI/2)}
// a flap that swings on its front edge. It sits at the middle of its hinge
function flap(k,span,root,tip,sweep,th,gap,at,rise,c){const e=x=>back(x,span,root,tip,sweep),m=.1,x0=gap[0]+m,x1=gap[1]-m,mx=(x0+x1)/2,hz=e(mx)-gap[2],s=new T.Shape(),q=[[x0,e(x0)-gap[2]+.1],[x1,e(x1)-gap[2]+.1],[x1,e(x1)],[x0,e(x0)]].map(([x,z])=>[k*(x-mx),z-hz]);if(k>0)q.reverse();s.moveTo(...q[0]);for(const p of q.slice(1))s.lineTo(...p);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:th*.7,bevelEnabled:true,bevelThickness:.04,bevelSize:.05,bevelSegments:1}).rotateX(Math.PI/2).translate(0,-th*.15,0),o=new T.Group(),i=new T.Group();i.add(K.toy(join([paint(g,c)]),{flat:1}));o.add(i);o.position.set(k*mx,at[1]+mx*rise,at[2]+hz);o.rotation.z=k*Math.atan(rise);plane.add(o);return i}
function buildPlane(){const {lathe,beam}=W.city.shapes,toy=K.toy,box=(w,h,d,x,y,z,c)=>paint(new T.BoxGeometry(w,h,d).translate(x,y,z),c),red='#e63946',cream='#fff6df',yel='#ffd93d',blue='#2F80ED',ink='#22408f';plane=new T.Group();plane.rotation.order='YXZ';
 const spin=(pts,n,f)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n).rotateX(Math.PI/2);g.computeVertexNormals();return paint(g,f)}; // pts: [radius, along]; the nose is toward -z
 const body=spin([[0,-3.75],[.62,-3.7],[.86,-3.3],[.93,-2.9],[.99,-2.3],[1.03,-1],[.98,.4],[.8,2],[.55,3.4],[.3,4.6],[.12,5.1],[0,5.15]],24,(x,y,z)=>{const a=Math.atan2(Math.abs(x),-y)/D;return z<-2.9?col(yel):a>75&&a<90?col(cream):col(red)}); // the stripe follows the seams, so its edges are clean
 const wing=paint(wingShape(12.4,2.5,1.7,0,.2,[2.1,4.7,.62]),(x,y,z)=>Math.abs(x)>5.6?col(red):Math.abs(x)>5?col(yel):col(cream));{const p=wing.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.38+Math.abs(p.getX(i))*.075);wing.translate(0,0,-.75)}
 const tail=paint(wingShape(4.5,1.35,.9,.15,.13,[.3,1.55,.42]).translate(0,.28,4.35),(x)=>Math.abs(x)>1.7?col(red):col(cream));
 // the fin has waffle squares
 const fs=new T.Shape();fs.moveTo(-1.35,0);fs.quadraticCurveTo(-.75,1.5,.1,1.95);fs.lineTo(.2,1.95);fs.lineTo(.2,0);fs.closePath();const fin=paint(new T.ExtrudeGeometry(fs,{depth:.16,bevelEnabled:true,bevelThickness:.04,bevelSize:.05,bevelSegments:1}).translate(0,0,-.08).rotateY(-Math.PI/2).translate(0,.2,4.4),yel);
 const grid=[];for(let i=0;i<3;i++){grid.push(box(.27,.07,1.12-i*.24,0,.72+i*.42,4.0+i*.12,'#f0a52e'));if(i<2)grid.push(box(.27,1.05+i*.35,.07,0,.8+i*.2,3.85+i*.4,'#f0a52e'))}
 const fl=[],fp=[[0,-3.5],[.24,-3.3],[.4,-2.6],[.47,-1.4],[.47,.2],[.4,1.6],[.24,2.8],[.1,3.3],[0,3.35]];for(const k of[-1,1]){fl.push(spin(fp,16,(x,y)=>y<0?col(blue):col('#ffffff')).scale(1,.92,1).translate(k*2,-1.78,-.35));for(const z of[-1.7,1]){fl.push(beam([k*2,-1.45,z],[k*.75,-.5,z*.75],.15,ink),beam([k*2,-1.45,z],[k*2.3,-.22,z*.7-.2],.13,ink))}}
 const seat=[paint(new T.TorusGeometry(.72,.13,8,20).rotateX(Math.PI/2).scale(1,1,1.35).translate(0,.86,.55),'#7a4a24'),paint(new T.CircleGeometry(.7,20).rotateX(-Math.PI/2).scale(1,1,1.35).translate(0,.89,.55),'#3a2a35')];
 plane.add(toy(join([body]),{}),toy(join([wing,tail]),{flat:1}),toy(join([fin,...grid]),{flat:1}),toy(join(fl),{}),toy(join(seat),{ink:0}));
 // the parts that move: flaps on the wings (ailerons), on the tail (elevator) and on the fin (rudder)
 const wg=[12.4,2.5,1.7,0,.2,[2.1,4.7,.62],[0,-.38,-.75],.075,red],tg=[4.5,1.35,.9,.15,.13,[.3,1.55,.42],[0,.28,4.35],0,red];plane.flaps=[flap(-1,...wg),flap(1,...wg),flap(-1,...tg),flap(1,...tg)];
 {const q=new T.Shape();q.moveTo(.06,0);q.lineTo(.06,1.93);q.quadraticCurveTo(.56,1.98,.6,1.4);q.lineTo(.42,0);q.closePath();const u=plane.rudder=new T.Group();u.add(toy(join([paint(new T.ExtrudeGeometry(q,{depth:.12,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1}).translate(0,0,-.06).rotateY(-Math.PI/2),red)]),{flat:1}));u.position.set(0,.24,4.66);plane.add(u)}
 const glass=new T.Mesh(new T.CylinderGeometry(.74,.86,.6,14,1,true,Math.PI*.66,Math.PI*.68).translate(0,1.2,.34),K.mat({color:'#9fe0ff',alpha:.55,side:T.DoubleSide,glow:.4}));plane.add(glass);plane.glass=glass;
 const prop=plane.prop=new T.Group();prop.position.set(0,0,-3.95);prop.add(toy(join([paint(new T.ConeGeometry(.34,.75,12).rotateX(-Math.PI/2).translate(0,0,-.2),red),...[0,1,2].map(i=>paint(new T.BoxGeometry(.26,1.7,.07).translate(0,.95,0).rotateZ(i*2.094),(x,y)=>Math.hypot(x,y)>1.3?col(yel):col('#4a3a44')))]),{flat:1}));plane.add(prop);
 plane.disc=new T.Mesh(new T.RingGeometry(.35,1.85,28),K.mat({color:'#ffffff',alpha:.22,side:T.DoubleSide,glow:1}));plane.disc.position.z=-3.98;plane.add(plane.disc);
 P().scene.add(plane);
 // her shadow, so he can see how high he is
 const sg=new T.BufferGeometry(),tri=[[0,-3.8],[.9,-2.6],[.9,2],[.3,5],[-.3,5],[-.9,2],[-.9,-2.6]],V=[];for(let i=1;i<6;i++)V.push(0,0,-3.8,tri[i+1][0],0,tri[i+1][1],tri[i][0],0,tri[i][1]);for(const[a,b,z0,z1]of[[-6.2,-.9,-1.9,.3],[.9,6.2,-1.9,.3],[-2.2,-.45,3.8,5],[.45,2.2,3.8,5]])V.push(a,0,z0,a,0,z1,b,0,z0,b,0,z0,a,0,z1,b,0,z1);sg.setAttribute('position',new T.Float32BufferAttribute(V,3));shadow=new T.Mesh(sg,new T.MeshBasicMaterial({color:0x1a1440,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));shadow.frustumCulled=false;P().scene.add(shadow)}
async function pilotIn(){await W.captain();const h=P().hero;if(!h)return;plane.add(h.object);h.object.position.set(0,1.42,.62);h.object.rotation.set(0,Math.PI,0);h.object.scale.setScalar(.66);sky.hero=h}

// ---------- Puffs: splashes, the white water behind the floats, and stars when a ring is caught ----------
const NP=240;function buildPuffs(){const g=new T.IcosahedronGeometry(1,1),m=K.mat({color:'#ffffff',glow:.7});puffs=new T.InstancedMesh(paint(g,'#ffffff'),m,NP);puffs.setColorAt(0,new T.Color(1,1,1));puffs.frustumCulled=false;puffs.l=Array.from({length:NP},()=>({t:9,L:1}));puffs.i=0;P().scene.add(puffs)}
function puff(x,y,z,vx,vy,vz,s,L,c,flat){const q=puffs.l[puffs.i];Object.assign(q,{x,y,z,vx,vy,vz,s,L,t:0,flat});puffs.setColorAt(puffs.i,c||white);puffs.instanceColor.needsUpdate=true;puffs.i=(puffs.i+1)%NP}
const white=new T.Color(1,1,1),gold=new T.Color(1,.85,.24),m4=new T.Matrix4();
sky.splash=(p,k=1)=>{for(let i=0;i<34;i++){const a=i*2.4,q=(2+Math.random()*6)*k;puff(p.x+Math.cos(a)*2.4,p.y+Math.sin(a)*2.4,.5,Math.cos(a)*q+Math.sin(p.h*D)*p.v*.4,Math.sin(a)*q+Math.cos(p.h*D)*p.v*.4,(3+Math.random()*7)*k,.35+Math.random()*.7*k,.9+Math.random()*.6)}};
sky.stars=(p,n=22)=>{for(let i=0;i<n;i++){const a=i*2.4,b=Math.random()*2-1,q=5+Math.random()*9;puff(p.x+Math.sin(p.h*D)*6,p.y+Math.cos(p.h*D)*6,p.z,Math.cos(a)*q+Math.sin(p.h*D)*p.v*.8,Math.sin(a)*q+Math.cos(p.h*D)*p.v*.8,b*8,.3+Math.random()*.4,.7+Math.random()*.4,i%3?gold:white)}};
function movePuffs(p,dt){puffs.l.forEach((q,i)=>{q.t+=dt;if(q.t<q.L){q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(!q.flat){q.vz-=9.8*dt;if(q.z<.1&&q.vz<0&&p.z<30)q.t=q.L}const k=q.t/q.L,s=q.s*(q.flat===2?.5+k*1.5:q.flat?.6+k*1.9:1)*(k>.6?(1-k)/.4:1);m4.makeScale(s,q.flat===true?s*.13:s,s).setPosition(q.x-p.x,q.z,-(q.y-p.y))}else m4.makeScale(0,0,0).setPosition(0,-99,0);puffs.setMatrixAt(i,m4)});puffs.instanceMatrix.needsUpdate=true}

// ---------- Clouds he can fly through ----------
let clouds=null;function buildClouds(){const r=rnd(31),big=new T.IcosahedronGeometry(1,2),l=[],m=new T.Matrix4();for(let i=0;i<46;i++){const a=r()*6.283,d=250+Math.sqrt(r())*3000,x=Math.cos(a)*d,y=Math.sin(a)*d,z=235+r()*210,s=20+r()*34;for(let k=0;k<5;k++)l.push([x+(k-2)*s*.85,y+(r()-.5)*s*.7,z+(k%2)*s*.2,s*(1-.17*Math.abs(k-2))])}
 const cm=K.mat({color:'#ffffff',glow:.5}),A=new T.InstancedMesh(big,cm,l.length),I=new T.InstancedMesh(K.soft(big),P().ink(1.5,3),l.length);l.forEach((c,i)=>{m.makeScale(c[3],c[3]*.5,c[3]*.8).setPosition(c[0],c[2],-c[1]);A.setMatrixAt(i,m);I.setMatrixAt(i,m)});A.frustumCulled=I.frustumCulled=false;clouds=new T.Group();clouds.add(A,I);clouds.m=cm;P().scene.add(clouds)}

// ---------- Rings ----------
let ringG=null;function ringMesh(r){const g=new T.TorusGeometry(r,Math.max(.75,r*.075),8,40),a=paint(g,'#ffffff'),t=new T.Group(),m=K.mat({color:'#ffffff',glow:.75});t.add(new T.Mesh(a,m),new T.Mesh(K.soft(g),P().ink(2,.5)));t.m=m;return t}
sky.setRings=l=>{const s=P().scene;if(ringG)s.remove(ringG);ringG=new T.Group();rings=l.map(r=>{const m=ringMesh(r.r);m.rotation.y=-r.h*D;ringG.add(m);return{r,m,t:0}});s.add(ringG)};
const cGold=()=>col('#ffd93d'),cBlue=()=>col('#5fc3e4'),cDone=()=>col('#7dffb0');
function moveRings(p,dt,next,t){if(!ringG)return;rings.forEach((q,i)=>{const r=q.r,on=i===next;q.m.position.set(r.x-p.x,r.z,-(r.y-p.y));q.m.visible=!!(i>=next&&i<next+3||r.got&&q.t<.6);if(r.got){q.t+=dt;q.m.scale.setScalar(1+q.t*1.3);q.m.m.uniforms.tint.value.copy(cDone())}else{q.m.scale.setScalar(on?1+.035*Math.sin(t*5):1);q.m.m.uniforms.tint.value.copy(on?cGold():cBlue())}})}

// ---------- Drawing ----------
sky.init=async()=>{K=W.kit;P=W.parts;({col,paint,join}=K);const q=P();buildPlane();sky.cabin.build();buildPuffs();buildClouds();for(const k of['boat','streaks','wake','wedge','rain','birds','pod','whale','clouds'])q[k].visible=false;W.lamp.visible=false;
 // a wider sea: from up here he can see much farther
 const a=q.sea.geometry.attributes.position,k=2.15;for(let i=0;i<a.count;i++){a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}a.needsUpdate=true;q.cam.near=.5;q.cam.far=16000};
sky.pilot=pilotIn;sky.load=load;sky.now=()=>cur;
const eye=new T.Vector3(),look=new T.Vector3(),upV=new T.Vector3(0,1,0),v1=new T.Vector3(),head={h:0,p:0,r:0};
const spin=(v,h)=>v.applyAxisAngle(upV,-h*D),e1=new T.Vector3(),l1=new T.Vector3();
function placed(C,p,dt,cam,tall){const A=C.at,q=P();l1.set(...A.look);e1.set(...A.eye).sub(l1).multiplyScalar(tall?A.tall||1.3:1);if(C.yaw||C.pitch){const n=e1.length(),a=Math.atan2(e1.x,e1.z)-C.yaw*D,b=clamp(Math.asin(e1.y/n)+C.pitch,.05,1.3);e1.set(Math.sin(a)*Math.cos(b)*n,Math.sin(b)*n,Math.cos(a)*Math.cos(b)*n)}e1.add(l1);spin(e1,p.h);spin(l1,p.h);if(e1.y<.9)e1.y=.9;
 const f=A.fov||46;if(!C.e||C.cut){C.e=(C.e||new T.Vector3()).copy(e1);C.l=(C.l||new T.Vector3()).copy(l1);C.f=f;C.sh=(A.shift||[0,0]).slice();C.cut=false}const k=1-Math.exp(-dt*3.4);C.e.lerp(e1,k);C.l.lerp(l1,k);C.f+=(f-C.f)*k;const s=A.shift||[0,0];C.sh[0]+=(s[0]-C.sh[0])*k;C.sh[1]+=(s[1]-C.sh[1])*k;
 cam.fov=C.f;cam.up.set(0,1,0);cam.position.copy(C.e);cam.lookAt(C.l);cam.setViewOffset(q.res.x,q.res.y,C.sh[0]*q.res.x,C.sh[1]*q.res.y,q.res.x,q.res.y);cam.updateProjectionMatrix()}
function camera(p,dt,real){const C=sky.cam,q=P(),cam=q.cam,asp=q.res.x/q.res.y,tall=asp<.9,k=C.snap?1:1-Math.exp(-dt*3.2);if(C.snap){head.h=p.h;head.p=0;head.r=0}
 head.h=S.norm(head.h+S.wrap(p.h-head.h)*k);const pt=p.trick&&p.trick.k==='loop'?0:p.pitch;head.p+=(pt-head.p)*k;head.r+=(p.roll*(p.trick?0:1)-head.r)*(C.snap?1:1-Math.exp(-dt*4));C.snap=false;
 if(C.own){C.own(cam,dt,q,tall);return}if(sky.cabin.inside()){C.fade=0;C.near=1;sky.cabin.camera(cam,dt,q,plane,tall);return}sky.cabin.out();if(C.at){placed(C,p,dt,cam,tall);return}
 const h=(head.h+C.yaw)*D,fov=(tall?70:56)+clamp(p.v/S.MAX,0,2.2)*(q.still.matches?4:10);cam.fov=C.fov?C.fov:fov;
 {const d=(C.mode===1?13:19)*(tall?1.18:1)+Math.min(1.5,p.v/S.MAX)*3,e=clamp(-head.p*.65+(C.mode===1?.16:.235)+C.pitch,-.35,1.35),c=Math.cos(e);eye.set(-Math.sin(h)*c*d,p.z+Math.sin(e)*d+.6,Math.cos(h)*c*d);
  // come closer when a building is in the way
  if(cur&&p.z<230){let k=1;while(k>.4&&(cur.env.wall(p.x+eye.x*k,p.y-eye.z*k,p.z+(eye.y-p.z)*k)||cur.env.wall(p.x+eye.x*k*.75,p.y-eye.z*k*.75,p.z+(eye.y-p.z)*k*.75)))k-=.12;C.near=C.near===undefined||k<C.near?k:C.near+(k-C.near)*Math.min(1,dt*2.5);eye.x*=C.near;eye.z*=C.near;eye.y=p.z+(eye.y-p.z)*C.near}else C.near=1;
  const g=Math.max(1.6,cur?cur.env.land(p.x+eye.x,p.y-eye.z)+2:0);if(eye.y<g)eye.y=g;cam.position.copy(eye);const s=Math.sin(head.r*.32);cam.up.set(Math.cos(h)*s,Math.cos(head.r*.32),Math.sin(h)*s);
  const f=C.yaw?0:9;look.set(Math.sin(head.h*D)*f,p.z+1.4+Math.sin(head.p)*f*.8,-Math.cos(head.h*D)*f);cam.lookAt(look)}
 if(C.fade>0){C.fade-=dt;const k=Math.max(0,C.fade/C.fadeL),w=k*k*(3-2*k);cam.position.lerp(C.e,w);look.lerp(C.l,w);cam.fov=mix(cam.fov,C.f,w);cam.up.set(0,1,0);cam.lookAt(look)}
 const u=C.shift||[0,tall?.075:q.G.domElement.clientHeight<460?.02:-.045];cam.setViewOffset(q.res.x,q.res.y,u[0]*q.res.x,u[1]*q.res.y,q.res.x,q.res.y);cam.updateProjectionMatrix()}
let foam=0;
sky.draw=(p,s,dt,o={})=>{const q=P();q.size();q.U.time.value+=dt;const t=q.U.time.value;
 const dx=p.x-(sky.px??p.x),dy=p.y-(sky.py??p.y),jump=Math.hypot(dx,dy)>80;sky.px=p.x;sky.py=p.y;sky.pz=p.wet?0:p.z;q.setWaves(s,Math.min(.05,dt),jump?0:dx,jump?0:dy);q.light(s,dt);
 const night=clamp((.55-q.U.amb.value.g)/.3,0,1);q.U.fogD.value=(s.fog?mix(4300,420,s.fog):4300)*(q.U.fogD.value<2000?.55:1);
 const u=q.sea.material.uniforms;q.waves.forEach((w,i)=>u.wv.value[i].set(w.k[0],w.k[1],w.ph,w.A));u.rough.value=q.crest();u.org.value.set(p.x,p.y);
 if(cur){u.shelf.value=cur.shelf;u.shelfAt.value.set(cur.at[0],cur.at[1],cur.size,1);const m=cur.mat.uniforms;m.shelfAt.value.copy(u.shelfAt.value);m.org.value.set(p.x,p.y);
  // paint the streets again when the sun has moved to a new place
  const sv=q.U.sun.value,key=night>.5?'night':Math.round(sv.x*4)+','+Math.round(sv.y*4)+','+Math.round(sv.z*4);sky.settle=(sky.settle||0)+dt;if(cur.sunKey!==key&&(sky.settle>1.2||!m.map.value)){sky.settle=0;cur.sunKey=key;const e=Math.max(.42,sv.y),[a,b]=cur.back(-sv.x/e,sv.z/e);if(m.map.value)m.map.value.dispose();m.map.value=(cur.c.streets||streets)(cur.X,cur.c,night>.5?null:[clamp(a,-1.4,1.4),clamp(b,-1.4,1.4)])}
  if(cur.G){const[a,b]=cur.back(p.x,p.y);for(const k of cur.G.parts){const d=Math.hypot(k[0]-a,k[1]-b);k[2].visible=d<3600;k[3].visible=d<1050}}
  const isl=u.isl.value,land=q.land;land.position.set(-p.x,0,p.y);for(const it of land.items){if(it.g.userData.tick)it.g.userData.tick(t);if(it.g.isl!==undefined&&it.g.isl<7){const z=isl[it.g.isl];z.x=it.o.x-p.x;z.y=it.o.y-p.y;z.z=Math.abs(z.z)}if(it.g.userData.bob){const e=it.o.x-p.x,n=it.o.y-p.y;it.g.position.y=W.height(e,n)-.1;it.g.rotation.z=Math.sin(t*1.3+e*0+it.o.x)*.1}}}
 plane.position.set(0,p.z,0);plane.rotation.set(p.pitch,-p.h*D,-p.roll);if(p.wet){plane.rotation.x+=Math.sin(t*1.2)*.012;plane.rotation.z+=Math.sin(t*.9+1)*.02}
 {const e=1-Math.exp(-dt*12),c=plane.c=plane.c||[0,0,0];[p.cx||0,p.cy||0,p.cr??(p.wet?p.cx||0:p.roll/S.BANK)].forEach((v,i)=>c[i]+=(clamp(v,-1,1)-c[i])*e);const[f0,f1,f2,f3]=plane.flaps;f0.rotation.x=c[0]*.5;f1.rotation.x=-c[0]*.5;f2.rotation.x=f3.rotation.x=-c[1]*.5;plane.rudder.rotation.y=c[2]*.42}
 const thr=p.off?0:.35+p.thr;if(p.off)plane.prop.rotation.z=.35;else plane.prop.rotation.z+=dt*(6+thr*34);plane.disc.visible=!p.off&&thr>.45;const inside=sky.cabin.inside();plane.glass.visible=plane.children[0].visible=plane.children[4].visible=!inside;
 const g=cur?Math.max(cur.env.land(p.x,p.y),0,p.z<170?cur.env.wall(p.x,p.y,4)?cur.env.roof(p.x,p.y):0:0):0;shadow.position.set(0,g+.35,0);shadow.rotation.y=-p.h*D;const up=p.z-g;shadow.visible=up>1&&up<260&&night<.8;shadow.material.opacity=(p.wet?.2:.36)*clamp(1.15-up/240,0,1);shadow.scale.setScalar(1);
 // white water behind the floats
 if(p.wet&&p.v>2){foam+=dt*p.v;while(foam>1.3){foam-=1.3;for(const k of[-1,1]){const c=Math.cos(p.h*D),n=Math.sin(p.h*D),a=k*2,b=-2.6-Math.random()*2;puff(p.x+c*a+n*b,p.y-n*a+c*b,.12,(Math.random()-.5)+c*k*1.4,(Math.random()-.5)-n*k*1.4,0,.34+p.v*.014,1.5,null,true)}}}
 for(const f of sky.extra)f(p,dt,t,s);movePuffs(p,dt);moveRings(p,dt,o.next??-1,t);clouds.position.set(-p.x+(cur?cur.env.mid[0]:0),0,p.y-(cur?cur.env.mid[1]:0));{const a=q.U.amb.value;clouds.m.uniforms.tint.value.setRGB(.25+.75*a.r,.25+.75*a.g,.25+.75*a.b)}
 if(sky.hero&&!q.still.matches)sky.hero.update(dt);if(sky.hero&&!sky.cam.own)sky.cabin.seat(sky.hero,inside,plane);if(inside)sky.cabin.tick(p,dt,t,plane);camera(p,dt);if(!o.dark){q.G.render(q.scene,q.cam);if(inside)sky.cabin.draw(q,plane);sky.cabin.window(q,plane,sky.hero,p,dt,t)}};
sky.project=(x,y,z)=>W.project(x-(sky.px||0),z,-(y-(sky.py||0)));
sky.plane=()=>plane;sky.puff=puff;
// where a spot on the plane, or on the dock next to it, is on the screen
sky.onPlane=(x,y,z)=>{plane.updateMatrixWorld(true);const v=plane.localToWorld(v1.set(x,y,z));return W.project(v.x,v.y,v.z)};
sky.info=()=>P().G.info.render;
})();
