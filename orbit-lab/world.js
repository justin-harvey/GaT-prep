// Orbit Lab 3D world: draws the planets, the rocket and the orbit lines with three.js.
// Drawing units are kilometres. The camera's focus is always at (0,0,0) so nothing shakes far from Earth.
(function(){
'use strict';
const T=THREE,S=window.SIM,{V}=S,km=a=>[a[0]/1e3,a[1]/1e3,a[2]/1e3];
T.ColorManagement.enabled=false;
const col=h=>new T.Color(h),v3=a=>new T.Vector3(a[0],a[1],a[2]);
const SUN=new T.Vector3(Math.cos(1.0),.34,-Math.sin(1.0)).normalize();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const W=window.WORLD={calm};
let R,scene,cam,cv,res=new T.Vector2(1,1),shared={sun:{value:SUN},res:{value:res},haze:{value:0},hazeCol:{value:col('#bfe9ff')}};

// ---------- Materials: flat comic shading with ink outlines ----------
const LIGHT=`vec3 toon(vec3 c,float l){float b=l>.42?1.0:l>.04?.86:l>-.14?.60:.42;return c*mix(vec3(.50,.46,.92),vec3(1.),smoothstep(.4,.86,b))*(b*.55+.45);}`;
const HAZE=`uniform float haze;uniform vec3 hazeCol;vec3 fogged(vec3 c,float d){return mix(c,hazeCol,haze*(1.-exp(-d/55.)));}`;
const mats=[];
function toon(o={}){
 const m=new T.ShaderMaterial({uniforms:{...shared,color:{value:col(o.color||'#fff')},glow:{value:o.glow||0},uS:o.uS||{value:1},alpha:{value:1}},vertexColors:!!o.vc,side:o.side||T.FrontSide,transparent:!!o.transparent,defines:{...(o.prop?{PROP:1}:{}),...(o.flat?{FLAT:1}:{})},
 vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uS;uniform vec3 sun;varying vec3 vN,vC,vP;varying float vU,vD;
void main(){vec3 p=position*uS;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vN=normalize(mat3(m)*normal);vU=dot(normalize(mat3(m)*vec3(0.,1.,0.)),sun);vC=vec3(1.);
#ifdef USE_COLOR
vC*=color;
#endif
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
vec4 w=m*vec4(p,1.);vP=w.xyz;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`,
 fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 color,sun;uniform float glow,alpha;varying vec3 vN,vC,vP;varying float vU,vD;${LIGHT}${HAZE}
void main(){
#include <logdepthbuf_fragment>
vec3 n=normalize(vN);
#ifdef FLAT
n=normalize(cross(dFdx(vP),dFdy(vP)));
#endif
float l=dot(n,sun)+.12;
#ifdef PROP
l=min(l+.2,vU*2.+.35);
#endif
vec3 c=color*vC;c=mix(toon(c,l),c,glow);gl_FragColor=vec4(fogged(c,vD),alpha);}`});
 mats.push(m);return m;
}
function ink(px,maxW,uS){ // outline: the same shape, pushed out a little and seen from behind
 return new T.ShaderMaterial({side:T.BackSide,uniforms:{...shared,px:{value:px},maxW:{value:maxW},uS:uS||{value:1}},
 vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform float px,maxW,uS;uniform vec2 res;varying float vD;
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vec4 mv=viewMatrix*m*vec4(position*uS,1.);vec3 n=normalize(mat3(viewMatrix)*mat3(m)*normal);vD=-mv.z;gl_Position=projectionMatrix*mv;
float w=min(px,maxW*uS*projectionMatrix[1][1]*res.y*.5/max(-mv.z,1e-6));
gl_Position.xy+=normalize(n.xy+vec2(1e-5))*w*2./res*gl_Position.w;
#include <logdepthbuf_vertex>
}`,
 fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
varying float vD;${HAZE}
void main(){
#include <logdepthbuf_fragment>
gl_FragColor=vec4(fogged(vec3(.075,.05,.17),vD),1.);}`});
}
function globeMat(tex,w,moon){
 return new T.ShaderMaterial({uniforms:{...shared,map:{value:tex},uC:{value:new T.Vector3()},wide:{value:w}},defines:moon?{MOON:1}:{},
 vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform vec3 uC;varying vec3 vL,vP,vS;varying float vD;
void main(){vL=position+uC;vS=normalize(mat3(modelMatrix)*vL);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`,
 fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
uniform sampler2D map;uniform vec3 sun;uniform float wide;varying vec3 vL,vP,vS;varying float vD;${LIGHT}${HAZE}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
#ifdef MOON
float pits(vec3 p){vec3 b=floor(p);float o=0.;for(int i=0;i<27;i++){vec3 g=b+vec3(float(i%3),float((i/3)%3),float(i/9))-1.;float h=h3(g+3.7);if(h<.45)continue;
 vec3 c=g+.5+.35*(vec3(h3(g+11.),h3(g+23.),h3(g+31.))-.5);float d=length(p-c)/(.16+.3*(h-.45));if(d<1.)o=min(o,d<.8?-1.:-.35);else if(d<1.25)o=max(o,1.);}return o;}
#endif
void main(){
#include <logdepthbuf_fragment>
vec3 d=normalize(vL);float px=length(fwidth(d)),l=log2(max(px*wide/6.2832,.0001));
vec3 q=d;if(l<0.){float k=min(-l,2.)*.5,f=wide*.26;q+=(vec3(ns(d*f),ns(d*f+7.),ns(d*f+19.))-.5)*k*7./wide;f*=5.;q+=(vec3(ns(d*f),ns(d*f+7.),ns(d*f+19.))-.5)*k*2./wide;q=normalize(q);}
vec2 uv=vec2(.5+atan(-q.z,q.x)/6.2831853,.5+asin(clamp(q.y,-1.,1.))/3.14159265);
vec3 c=textureLod(map,uv,max(l,0.)).rgb;
#ifdef MOON
vec3 g=d*173.74;float pk=px*173.74;
if(pk<.12){float a=pits(g*1.1);c*=1.+(a>0.?.10:a*.16)*smoothstep(.12,.05,pk);}
if(pk<.012){float a=pits(g*9.);c*=1.+(a>0.?.08:a*.13)*smoothstep(.012,.005,pk);}
if(pk<.0015){float a=pits(g*70.);c*=1.+(a>0.?.07:a*.11)*smoothstep(.0015,.0006,pk);}
#else
if(px*637.<.12){float a=ns(d*637.1*.9)*.6+ns(d*637.1*3.7)*.4;c*=a>.56?1.03:a<.42?.965:1.;}
#endif
vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));n=normalize(n*.75+vS*.45);

#ifdef MOON
float l0=dot(n,sun)+.05;c=l0<.04?c*vec3(.62,.61,.80)*(l0<-.3?.88:1.):toon(c,l0);
#else
c=toon(c,dot(n,sun)+.05);
#endif
gl_FragColor=vec4(fogged(c,vD),1.);}`});
}
// ribbon lines: every segment is a small screen-facing strip
const quad=new Float32Array([0,-1,0, 1,-1,0, 1,1,0, 0,1,0]);
function lineObj(color,px,opts={}){
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(quad,3));g.setIndex([0,1,2,0,2,3]);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,depthTest:opts.depth!==false,uniforms:{res:{value:res},px:{value:px},color:{value:col(color)},alpha:{value:opts.alpha||1},fade:{value:opts.fade?1:0}},
 vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 a,b;attribute float k;uniform vec2 res;uniform float px;varying float vK;
void main(){vec4 p=modelViewMatrix*vec4(a,1.),q=modelViewMatrix*vec4(b,1.);const float n=-1e-3;if(p.z>n&&q.z<n)p=mix(p,q,(p.z-n)/(p.z-q.z));else if(q.z>n&&p.z<n)q=mix(q,p,(q.z-n)/(q.z-p.z));
vec4 A=projectionMatrix*p,B=projectionMatrix*q;vec2 d=normalize((B.xy/B.w-A.xy/A.w)*res+vec2(1e-6));vec4 c=position.x<.5?A:B;c.xy+=vec2(-d.y,d.x)*position.y*px/res*c.w+d*(position.x*2.-1.)*px*.4/res*c.w;gl_Position=c;vK=k;
#include <logdepthbuf_vertex>
}`,
 fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 color;uniform float alpha,fade;varying float vK;void main(){
#include <logdepthbuf_fragment>
gl_FragColor=vec4(color,alpha*(fade>.5?mix(1.,.28,vK):1.));}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=5;o.dash=opts.dash;scene.add(o);
 o.set=pts=>{let n=pts.length-1;if(n<1){o.visible=false;return}const A=[],B=[],K=[];for(let i=0;i<n;i++){if(o.dash&&(i%o.dash)>=o.dash*.55)continue;A.push(...pts[i]);B.push(...pts[i+1]);K.push(i/n)}
  g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(A),3));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(B),3));g.setAttribute('k',new T.InstancedBufferAttribute(new Float32Array(K),1));g.instanceCount=K.length;g._maxInstanceCount=K.length;o.has=true};
 return o;
}
// ---------- Shapes ----------
function paint(g,f){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i),i);c.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
function soft(g){ // copy with averaged normals, so ink outlines close at the corners
 const o=new T.BufferGeometry(),s=g.index?g.toNonIndexed():g,p=s.attributes.position,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*2e3)).join();
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const n=b.clone().sub(a).cross(c.sub(a)).normalize();if(!isFinite(n.x))continue;for(let j=0;j<3;j++){const k=key(i+j);let e=m.get(k);if(!e)m.set(k,e=[]);if(!e.some(q=>q.dot(n)>.98))e.push(n)}}
 const n=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const s=new T.Vector3();(m.get(key(i))||[]).forEach(q=>s.add(q));s.normalize();n.set([s.x,s.y,s.z],i*3)}
 o.setAttribute('position',p.clone());o.setAttribute('normal',new T.BufferAttribute(n,3));return o;
}
function join(list){ // [geometry, colour] pieces into one
 const P=[],N=[],C=[];for(const[g0,c0]of list){const g=g0.index?g0.toNonIndexed():g0,c=c0&&col(c0),n=g.attributes.position.count;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);
  if(c)for(let i=0;i<n;i++)C.push(c.r,c.g,c.b);else C.push(...g.attributes.color.array)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g;
}
const cyl=(a,b,h,y=0,n=18,x=0,z=0)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z),box=(x,y,z,px=0,py=0,pz=0)=>new T.BoxGeometry(x,y,z).translate(px,py,pz),ball=(r,x=0,y=0,z=0,d=2)=>new T.IcosahedronGeometry(r,d).translate(x,y,z);
let mPart,mPartFlat,iPart;
function part(list,flat){const g=join(list),o=new T.Group();o.add(new T.Mesh(g,flat?mPartFlat:mPart),new T.Mesh(soft(g),iPart));return o}

// ---------- Planets ----------
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function img(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
function heightFn(i,scale){const w=1024,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,w,h).data,f=new Float32Array(w*h);for(let k=0;k<w*h;k++)f[k]=d[k*4]/255*scale;
 return p=>{let u=(.5+Math.atan2(-p[2],p[0])/6.2831853)*w-.5,v=(.5-Math.asin(Math.max(-1,Math.min(1,p[1])))/Math.PI)*h-.5;const a=Math.floor(u),b=Math.max(0,Math.min(h-2,Math.floor(v)));u-=a;v=Math.max(0,Math.min(1,v-b));const x0=(a+w)%w,x1=(a+1+w)%w;
  return(f[b*w+x0]*(1-u)+f[b*w+x1]*u)*(1-v)+(f[(b+1)*w+x0]*(1-u)+f[(b+1)*w+x1]*u)*v}}
function globe(Rk,H,n,mat){ // a cube blown up into a ball, corners nudged so the facets look hand-cut
 const P=[],I=[],r=rnd(3),F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 for(const f of F){const a=Math.abs(f[1])?[1,0,0]:[0,1,0],b=V.cross(f,a),o=P.length/3;
  for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const e=x===0||y===0||x===n||y===n?0:.32,u=Math.tan(((x+(r()-.5)*e)/n*2-1)*Math.PI/4),v=Math.tan(((y+(r()-.5)*e)/n*2-1)*Math.PI/4),d=V.norm([0,1,2].map(i=>f[i]+a[i]*v+b[i]*u)),h=Rk+H(d)/1e3;P.push(d[0]*h,d[1]*h,d[2]*h)}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=o+y*(n+1)+x;(x+y)&1?I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2):I.push(k,k+n+2,k+1,k,k+n+1,k+n+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
 const p=g.attributes.position,nn=new Float32Array(P.length);for(let i=0;i<p.count;i++){const l=Math.hypot(P[i*3],P[i*3+1],P[i*3+2]);nn[i*3]=P[i*3]/l;nn[i*3+1]=P[i*3+1]/l;nn[i*3+2]=P[i*3+2]/l}g.setAttribute('normal',new T.BufferAttribute(nn,3));
 const q=I.length&&V.dot(V.cross(V.sub(at3(P,I[1]),at3(P,I[0])),V.sub(at3(P,I[2]),at3(P,I[0]))),at3(P,I[0]));if(q<0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}g.setIndex(I);
 const o=new T.Mesh(g,mat);o.frustumCulled=false;return o}
const at3=(P,i)=>[P[i*3],P[i*3+1],P[i*3+2]];
function patch(body,Rk,reach,mat){ // fine ground that follows the ship when it is low
 const rings=36,sec=56,g=new T.BufferGeometry(),n=1+rings*sec,p=new Float32Array(n*3),I=[];g.setAttribute('position',new T.BufferAttribute(p,3));
 for(let s=0;s<sec;s++)I.push(0,1+s,1+(s+1)%sec);for(let k=0;k<rings-1;k++)for(let s=0;s<sec;s++){const a=1+k*sec+s,b=1+k*sec+(s+1)%sec,c=a+sec,d=b+sec;I.push(a,c,b,b,c,d)}g.setIndex(I);
 const m=mat.clone();m.uniforms={...mat.uniforms,uC:{value:new T.Vector3()}};const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;
 o.place=(d,alt)=>{if(o.c&&V.len(V.sub(d,o.c))*Rk<Math.max(.25,alt*.12))return;o.c=d;let e=V.cross([0,1,0],d);if(V.len(e)<1e-4)e=[1,0,0];e=V.norm(e);const N=V.cross(d,e),H=S.height[body],put=(i,q)=>{const h=Rk+H(q)/1e3-(body==='earth'?.0016:0);p[i*3]=q[0]*h-d[0]*Rk;p[i*3+1]=q[1]*h-d[1]*Rk;p[i*3+2]=q[2]*h-d[2]*Rk};put(0,d);
  for(let k=0;k<rings;k++){const a=.02*Math.pow(reach/.02,k/(rings-1))/Rk,ca=Math.cos(a),sa=Math.sin(a);for(let s=0;s<sec;s++){const f=(s+(k%2)*.5)/sec*6.2831853;put(1+k*sec+s,V.add(V.mul(d,ca),V.add(V.mul(e,Math.cos(f)*sa),V.mul(N,Math.sin(f)*sa))))}}
  g.attributes.position.needsUpdate=true;o.position.set(d[0]*Rk,d[1]*Rk,d[2]*Rk);m.uniforms.uC.value.copy(o.position)};
 return o}
function standAt(d,h,s,spin,out){const y=v3(d),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),y).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),spin));return out.compose(y.multiplyScalar(h),q,typeof s==='number'?new T.Vector3(s,s,s):s)}
function crowd(geo,list,mat,inkMat,colors){const a=new T.InstancedMesh(geo,mat,list.length),b=new T.InstancedMesh(soft(geo),inkMat,list.length);list.forEach((m,i)=>{a.setMatrixAt(i,m);b.setMatrixAt(i,m);if(colors)a.setColorAt(i,colors[i])});a.frustumCulled=b.frustumCulled=false;const g=new T.Group();g.add(a,b);return g}
const EK=S.BODY.earth.R/1e3,MK=S.BODY.moon.R/1e3;
let earth,moon,gE,gM,pE,pM,toy={value:1},toys,rim,skyDome,stars,pad,padClouds,sunBall,rocks,iE,iM;
const CITY=[[40.7,-74],[34,-118],[19.4,-99],[-23.5,-46.6],[-34.6,-58.4],[51.5,0],[41,12.5],[30,31],[6.5,3.4],[-1.3,36.8],[-33.9,18.6],[55.7,37.6],[25,55],[28.6,77.2],[39.9,116.4],[35.7,139.5],[1.3,103.8],[-33.8,151],[49.2,-123],[41.8,-87.6]];
function buildToys(){
 toys=new T.Group();const r=rnd(9),m4=()=>new T.Matrix4(),mt=toon({vc:1,prop:1,uS:toy,flat:1}),mi=toon({prop:1,uS:toy,flat:1}),ms=toon({prop:1,uS:toy}),ik=ink(2.2,1.7,toy);
 const hE=d=>EK+S.height.earth(d)/1e3;
 const pk=paint(new T.ConeGeometry(1,2.1,6,4).translate(0,.9,0).toNonIndexed(),(x,y)=>y>1.08?col('#ffffff'):y>.5?col('#a78a78'):col('#86695c'));
 toys.add(crowd(pk,ART.peaks.map(([a,o])=>{const d=S.llDir(a,o),s=10+r()*11;return standAt(d,hE(d)-5,new T.Vector3(s,s*(.55+r()*.45),s),r()*6,m4())}),mt,ik));
 const tr=join([[new T.CylinderGeometry(.16,.2,.8,5).translate(0,.2,0),'#7a4e34'],[new T.ConeGeometry(.75,1.5,6).translate(0,1.2,0),'#2f9a4c'],[new T.ConeGeometry(.55,1.1,6).translate(0,1.95,0),'#49b957']]);
 const bl=join([[new T.CylinderGeometry(.14,.18,.9,5).translate(0,.3,0),'#7a4e34'],[ball(.8,0,1.3,0,1),'#3fae4f'],[ball(.5,.5,1.05,.2,1),'#63c653']]);
 const A=[],B=[];ART.trees.forEach(([a,o],i)=>{const d=S.llDir(a,o);(Math.abs(a)>40||i%4==0?A:B).push(standAt(d,hE(d)-.5,6+r()*5,r()*6,m4()))});
 toys.add(crowd(tr,A,mt,ik),crowd(bl,B,mt,ik));
 const pm=join([[new T.CylinderGeometry(.09,.14,1.7,5).translate(0,.8,0),'#a8794a'],...[0,1,2,3,4].map(k=>[new T.ConeGeometry(.17,1,3).rotateZ(1.95).translate(.45,1.62,0).rotateY(k*1.257),k%2?'#4fbf55':'#38a64a'])]);
 toys.add(crowd(pm,ART.palms.map(([a,o])=>{const d=S.llDir(a,o);return standAt(d,hE(d)-.4,8+r()*3,r()*6,m4())}),mt,ik));
 const bx=[],bc=[],pal=['#ffffff','#f4f0ff','#ff6b6b','#ffd93d','#7c8cff','#3c3560','#ff9f5a','#5ad1e6'];
 CITY.forEach(([a,o])=>{for(let k=0;k<11;k++){const q=k*2.4,w=.9*Math.sqrt(k),d=S.llDir(a+Math.sin(q)*w*.62,o+Math.cos(q)*w*.62/Math.cos(a/57.3)),h=(k<4?15:8)*(.55+r()*.75);bx.push(standAt(d,hE(d)+h*.42,new T.Vector3(4.6,h,4.6),r()*.5,m4()));bc.push(col(pal[Math.floor(r()*pal.length)]))}});
 toys.add(crowd(new T.BoxGeometry(1,1,1),bx,mi,ik,bc));
 const cl=[],cg=ball(1,0,0,0,2);for(let k=0;k<44;k++){const y=r()*1.7-.85,f=r()*6.283,c=Math.sqrt(1-y*y),d=[c*Math.cos(f),y,c*Math.sin(f)],e=V.norm(V.cross([0,1,0],d)),n=3+Math.floor(r()*3),z=9+r()*8;for(let j=0;j<n;j++){const s=z*(1-.55*Math.abs(j/(n-1)-.5)*1.6),q=V.norm(V.add(d,V.mul(e,(j-(n-1)/2)*z*1.15/EK)));cl.push(standAt(q,EK+34,new T.Vector3(s,s*.78,s),0,m4()))}}
 W.cloudRing=crowd(cg,cl,ms,ik);toys.add(W.cloudRing);
 earth.add(toys);
}
function buildPad(){
 pad=new T.Group();const d=S.llDir(S.PAD.lat,S.PAD.lon);standAt(d,EK,1e-3,0,pad.matrix);pad.matrixAutoUpdate=false;
 // local axes: +Y up. Built in metres.
 const L=[[cyl(46,50,3,-3,24),'#b9bccb'],[cyl(13,14,.8,-.4,20),'#6f7390'],[box(26,.7,9,-34,.1,0),'#8f93ab']];
 for(let y=0;y<34;y+=5.5)for(const[x,z]of[[-12.5,-2],[-12.5,2],[-8.5,-2],[-8.5,2]])L.push([box(.55,5.5,.55,x,y+2.7,z),'#e8483f']);
 for(let y=5.5;y<=33;y+=5.5)L.push([box(5,.5,5,-10.5,y,0),'#ff8c42']);L.push([box(6,.6,1.6,-6,20,0),'#ff8c42'],[box(.5,9,.5,-10.5,38,0),'#e8483f'],[ball(4.2,-34,5,-26),'#ffffff'],[cyl(.7,.7,4,0,8,-34,-26),'#777c98'],[ball(4.2,-24,5,-32),'#ffffff'],[cyl(.7,.7,4,0,8,-24,-32),'#777c98']);
 L.push([box(46,34,40,-150,17,-90),'#f3f1ff'],[box(20,28,.8,-150,14,-69.8),'#4a5bd8'],[box(47,4,41,-150,34,-90),'#e8483f'],[box(26,9,16,-95,4.5,-120),'#ffd93d'],[cyl(.5,.5,14,0,6,-60,60),'#eee'],[box(8,5,.3,-56,11.5,60),'#ff5d7a']);
 pad.add(part(L));
 const r=rnd(4),t=[],g=join([[new T.CylinderGeometry(.16,.22,1,5).translate(0,.4,0),'#7a4e34'],[ball(.9,0,1.5,0,1),'#3fae4f'],[ball(.6,.5,1.2,.3,1),'#5fc453']]);
 for(let i=0;i<420;i++){const a=r()*6.283,k=130+Math.pow(r(),1.6)*2600;if(Math.abs(Math.cos(a)*k+150)<60&&Math.abs(Math.sin(a)*k+90)<60)continue;const s=7+r()*9;t.push(new T.Matrix4().compose(new T.Vector3(Math.cos(a)*k,-k*k/2/EK/1e3-1,Math.sin(a)*k),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),r()*6),new T.Vector3(s,s,s)))}
 pad.add(crowd(g,t,toon({vc:1,prop:1}),ink(2,.5)));
 const h=[],hc=[];for(let i=0;i<26;i++){const a=r()*6.283,k=5200+r()*9000,s=500+r()*900;h.push(new T.Matrix4().compose(new T.Vector3(Math.cos(a)*k,-k*k/2/EK/1e3-s*.33,Math.sin(a)*k),new T.Quaternion(),new T.Vector3(s*1.5,s*.55,s*1.2)));hc.push(col(['#5fbb4a','#4aa845','#7ccb55'][i%3]))}
 pad.add(crowd(ball(1,0,0,0,2),h,toon({prop:1,flat:1}),ink(2,20),hc));
 const c=[];for(let i=0;i<46;i++){const a=r()*6.283,k=1500+r()*26000,y=2200+r()*6500,z=260+r()*520,n=3+Math.floor(r()*3);for(let j=0;j<n;j++){const s=z*(1-.8*Math.abs(j/(n-1)-.5));c.push(new T.Matrix4().compose(new T.Vector3(Math.cos(a)*k+(j-(n-1)/2)*z*1.05,y+(j%2)*z*.2,Math.sin(a)*k),new T.Quaternion(),new T.Vector3(s,s*.75,s)))}}
 padClouds=crowd(ball(1,0,0,0,2),c,toon({prop:1}),ink(2.2,30));pad.add(padClouds);earth.add(pad);
}
function buildRocks(){ // little boulders around a Moon landing
 rocks=new T.Group();const g=new T.DodecahedronGeometry(1,0),a=new T.InstancedMesh(g,toon({flat:1,color:'#bdb7cf'}),260),b=new T.InstancedMesh(soft(g),ink(2,.25),260);a.frustumCulled=b.frustumCulled=false;rocks.add(a,b);rocks.visible=false;moon.add(rocks);
 rocks.place=d=>{if(rocks.c&&V.len(V.sub(d,rocks.c))*MK<.12)return;rocks.c=d;const e=V.norm(V.cross([0,1,0],d)),N=V.cross(d,e),r=rnd(Math.floor(d[0]*1e5)+Math.floor(d[2]*1e5)*7),m=new T.Matrix4();
  for(let i=0;i<260;i++){const f=r()*6.283,k=(12+Math.pow(r(),1.7)*900)/1e3/MK,q=V.norm(V.add(d,V.add(V.mul(e,Math.cos(f)*k),V.mul(N,Math.sin(f)*k)))),s=(.4+Math.pow(r(),4)*6)/1e3;standAt(q,MK+S.height.moon(q)/1e3,new T.Vector3(s,s*.7,s),r()*6,m);a.setMatrixAt(i,m);b.setMatrixAt(i,m)}a.instanceMatrix.needsUpdate=b.instanceMatrix.needsUpdate=true}}

// ---------- Rocket ----------
let ship,flames=[],shipKey='',bits=[],puffs=[],shipH=20,q0=new T.Quaternion();
const stageLen=x=>x.lander?0:1.6+x.max*(x.n==='Stage 1'?.42:.62);
const RAD=1.35;
function flame(y,r){const g=new T.Group(),a=new T.Mesh(new T.ConeGeometry(1,1,14,1).rotateX(Math.PI).translate(0,-.5,0),W.mF0),b=new T.Mesh(new T.ConeGeometry(.66,.72,12,1).rotateX(Math.PI).translate(0,-.36,0),W.mF2),c=new T.Mesh(soft(a.geometry),W.iF);g.add(a,b,c);g.position.y=y;g.r=r;g.visible=false;return g}
const bell=(y,r,h)=>[cyl(r*.45,r,h,y,14),'#5b5f7c'];
function satParts(kind,open=1){const c={weather:'#ff8c42',mapper:'#2bb673',relay:'#ffd93d',probe:'#c9c4e6',orbiter:'#ff6b8a'}[kind]||'#ffd93d',L=[[box(1.3,1.5,1.3,0,.95,0),c],[box(1.36,.25,1.36,0,.95,0),'#ffffff'],[new T.SphereGeometry(.62,12,6,0,6.3,0,1.25).scale(1,.6,1).rotateX(Math.PI).translate(0,2.35,0),'#ffffff'],[cyl(.07,.07,.5,1.7,6),'#5b5f7c'],[cyl(.3,.45,.3,0,10),'#5b5f7c']];
 if(open)for(const s of[-1,1]){L.push([box(.5,.09,.09,s*.9,1,0),'#5b5f7c']);for(let k=0;k<3;k++)L.push([box(.86,1.15,.07,s*(1.55+k*.92),1,0),k%2?'#3d6be0':'#2f55c4'])}return L}
function landerParts(){const L=[[cyl(1.1,1.3,1.25,1.25,8),'#ffc83d'],[cyl(.75,1.0,1.15,2.5,8),'#f4f3ff'],[box(.7,.5,.12,0,3.05,.86),'#3a3f63'],[cyl(.06,.06,.7,3.6,6,.3,0),'#5b5f7c'],[ball(.16,.3,4.35,0,1),'#ff5d7a'],bell(.62,.55,.7)];
 for(let k=0;k<4;k++){const a=k*Math.PI/2+.785,c=Math.cos(a),s=Math.sin(a),g=new T.CylinderGeometry(.075,.075,2.15,6).rotateZ(.62).translate(1.55,.95,0).rotateY(-a);L.push([g,'#8f93ab'],[cyl(.38,.42,.12,0,10,c*2.18,s*2.18),'#5b5f7c'],[box(.95,.08,.08,0,0,0).rotateZ(-.1).translate(1.35,1.5,0).rotateY(-a),'#8f93ab'])}return L}
const capParts=()=>[[cyl(.45,1.2,1.7,.25,16),'#f4f3ff'],[cyl(1.24,1.24,.28,0,16),'#5b4a42'],[cyl(.3,.45,.3,1.95,12),'#ff5d7a'],[box(.5,.4,.12,0,1.1,.86),'#2f55c4']];
function chuteObj(){const g=new T.Group(),s=new T.SphereGeometry(5,16,6,0,6.2832,0,1.25),c=paint(s.toNonIndexed(),(x,y,z,i)=>{const k=Math.floor(i/6)%16;return col(k%2?'#ffffff':'#ff5d5d')});c.translate(0,8,0);g.add(new T.Mesh(c,toon({vc:1,side:T.DoubleSide})),new T.Mesh(soft(c),iPart));for(let k=0;k<8;k++){const a=k*.785,l=new T.CylinderGeometry(.03,.03,10.2,4).translate(0,5.1,0).rotateZ(-.47).rotateY(a).translate(0,1,0);g.add(new T.Mesh(l,W.mInk))}g.position.y=1.2;return g}
function buildShip(s,far){
 ship.clear();flames=[];let y=0;const n=s.stages.length,hasBig=s.stages.some(x=>!x.lander);
 s.stages.forEach((x,i)=>{
  if(x.lander){if(!hasBig){const p=part(landerParts());ship.add(p);const f=flame(.62,.42);f.stage=0;ship.add(f);flames.push(f);y+=4.4}return}
  const L=stageLen(x),first=x.n==='Stage 1',r=first?RAD:RAD*.92,list=[],e=S.ENG[x.e];
  if(i===0){const k=e.thrust>900?[[0,0],[.75,0],[-.75,0]]:[[0,0]];for(const[a,b]of k)list.push([cyl(.28,first?.62:.7,1.2,0,14,a,b),'#5b5f7c'])}
  const b=i===0?1.1:0;
  list.push([cyl(r,r,L,y+b,20),first?'#ffffff':'#fff6e0'],[cyl(r+.03,r+.03,.7,y+b+.25,20),'#e8483f'],[cyl(r+.03,r+.03,.45,y+b+L-.75,20),first?'#2f55c4':'#ff8c42']);
  if(first){for(let k=0;k<4;k++){const f=new T.BufferGeometry(),t=.09,A=[[RAD-.05,2.9],[RAD-.05,.7],[RAD+1.5,-.1],[RAD+1.5,.9]],p=[];const q=(a,z)=>[a[0],a[1]+y+b-.5,z];const tri=(a,b,c)=>p.push(...a,...b,...c);tri(q(A[0],t),q(A[1],t),q(A[2],t));tri(q(A[0],t),q(A[2],t),q(A[3],t));tri(q(A[0],-t),q(A[2],-t),q(A[1],-t));tri(q(A[0],-t),q(A[3],-t),q(A[2],-t));tri(q(A[0],t),q(A[3],t),q(A[3],-t));tri(q(A[0],t),q(A[3],-t),q(A[0],-t));tri(q(A[2],t),q(A[2],-t),q(A[3],-t));tri(q(A[2],t),q(A[3],-t),q(A[3],t));tri(q(A[1],t),q(A[1],-t),q(A[2],-t));tri(q(A[1],t),q(A[2],-t),q(A[2],t));
    f.setAttribute('position',new T.Float32BufferAttribute(p,3));f.computeVertexNormals();f.rotateY(k*Math.PI/2+.785);list.push([f,'#e8483f'])}}
  ship.add(part(list));
  if(i===0){const f=flame(.1,first?.72:.6);f.stage=0;ship.add(f);flames.push(f)}
  y+=b+L;
  if(first&&n>1){ship.add(part([[cyl(RAD*.92,RAD,.7,y,20),'#3a3f63']]));y+=.7}
 });
 if(s.boost){const hb=5.6;for(let k=0;k<s.boost.n;k++){const a=(s.boost.n===2?k*Math.PI:k*Math.PI/2),x=Math.cos(a)*(RAD+.78),z=Math.sin(a)*(RAD+.78);ship.add(part([[cyl(.62,.62,hb,.9,14,x,z),'#fff'],[cyl(.65,.65,.5,1.2,14,x,z),'#ff8c42'],[cyl(.05,.62,1.3,.9+hb,14,x,z),'#ff8c42'],[cyl(.3,.52,.7,.25,12,x,z),'#5b5f7c']]));const f=flame(.3,.5);f.position.x=x;f.position.z=z;f.boost=1;ship.add(f);flames.push(f)}}
 const lan=s.stages[n-1]&&s.stages[n-1].lander;
 if(hasBig&&(s.pay||lan)){
  if(!far){const h=lan?4.8:s.pay==='capsule'?0:3.4;if(s.pay==='capsule'){const p=part(capParts());p.position.y=y;p.scale.setScalar(1.05);ship.add(p);y+=2.4}
   else{const r=lan?1.75:RAD*1.02;ship.add(part([[cyl(r,RAD*.92,.8,y,20),'#ffffff'],[cyl(r,r,h-1.6,y+.8,20),'#ffffff'],[cyl(r+.03,r+.03,.5,y+h-1.5,20),'#e8483f'],[cyl(r*.55,r,1.5,y+h-.8,20),'#ffffff'],[new T.SphereGeometry(r*.55,16,8,0,6.3,0,1.57).translate(0,y+h+.7,0),'#e8483f']]));y+=h+1.4}}
  else{const p=part(lan?landerParts():s.pay==='capsule'?capParts():satParts(s.pay));p.position.y=y;ship.add(p);y+=lan?4.4:2.8}
 }else if(!n&&s.pay){ship.add(part(s.pay==='capsule'?capParts():satParts(s.pay)));y=2.4;if(s.pay==='capsule'&&s.chute){W.ch=chuteObj();ship.add(W.ch);y=14}}
 shipH=y;
}
function shed(s,obj,vel,spinv){obj.vel=vel;obj.spin=spinv;obj.life=14;scene.add(obj);bits.push(obj)}
W.drop=(s,x,kind)=>{ // stages and boosters tumble away
 if(calm)return;const up=new T.Vector3(...s.dir);
 const mk=()=>{const g=new T.Group();g.scale.setScalar(1e-3);g.quaternion.copy(ship.quaternion);return g};
 if(kind==='boost')for(let k=0;k<x;k++){const g=mk();g.add(part([[cyl(.62,.62,5.6,-2.8,14),'#fff'],[cyl(.05,.62,1.3,2.8,14),'#ff8c42'],[cyl(.3,.52,.7,-3.4,12),'#5b5f7c']]));const a=x===2?k*Math.PI:k*Math.PI/2,o=new T.Vector3(Math.cos(a),0,Math.sin(a)).applyQuaternion(ship.quaternion);g.position.copy(o.clone().multiplyScalar(.0024)).add(up.clone().multiplyScalar(.004));shed(s,g,o.multiplyScalar(.009).add(up.clone().multiplyScalar(-.02)),.9)}
 else{const g=mk(),L=x.lander?4:stageLen(x);g.add(part([[cyl(RAD,RAD,L,-L/2,20),'#ffffff'],[cyl(RAD+.03,RAD+.03,.7,-L/2+.3,20),'#e8483f'],[cyl(.28,.62,1.1,-L/2-1.1,14),'#5b5f7c'],[cyl(RAD*.9,RAD,.7,L/2,20),'#3a3f63']]));g.position.copy(up.clone().multiplyScalar(-L/2e3));shed(s,g,up.clone().multiplyScalar(-.012),.25)}
};
W.boom=()=>{for(let k=0;k<26;k++)puff(new T.Vector3((Math.random()-.5)*.02,(Math.random()-.5)*.02,(Math.random()-.5)*.02),.006+Math.random()*.012,k%3===0?1:0,1.6)};
function puff(p,size,hot,life){const o=puffs.find(x=>!x.visible);if(!o)return;o.visible=true;o.position.copy(p);o.age=0;o.life=life;o.size=size;o.vel.set((Math.random()-.5)*.012,(Math.random()-.5)*.012,(Math.random()-.5)*.012);o.children[0].material=hot?W.mF1:W.mSmoke;o.scale.setScalar(size*.3)}

// ---------- Setup ----------
const satObj={};
W.init=async(canvas,progress=()=>{})=>{
 cv=canvas;R=new T.WebGLRenderer({canvas,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;R.setPixelRatio(Math.min(devicePixelRatio||1,2));
 scene=new T.Scene();cam=new T.PerspectiveCamera(40,1,.0005,4e6);scene.add(cam);
 mPart=toon({vc:1});mPartFlat=toon({vc:1,flat:1});iPart=ink(2.4,.00016);
 W.mF1=toon({color:'#ff9a2a',glow:1});W.mF0=toon({color:'#ff7a1f',glow:1,side:T.BackSide});W.mF2=toon({color:'#fff3a8',glow:1});W.iF=new T.MeshBasicMaterial({visible:false});W.mSmoke=toon({color:'#ffffff'});W.mInk=toon({color:'#1a1030',glow:1});
 const[a,b,c,d]=await Promise.all([ART.earth,ART.earthH,ART.moon,ART.moonH].map(img));progress(.35);await 0;
 S.height.earth=heightFn(b,15000);S.height.moon=heightFn(d,5200);
 const tx=i=>{const t=new T.Texture(i);t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
 // sky
 skyDome=new T.Mesh(new T.SphereGeometry(1,24,16),new T.ShaderMaterial({side:T.BackSide,depthTest:false,depthWrite:false,uniforms:{up:{value:new T.Vector3(0,1,0)},air:{value:0},sun:shared.sun},
  vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
  fragmentShader:`varying vec3 d;uniform vec3 up,sun;uniform float air;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.085,.055,.235),vec3(.17,.105,.40),smoothstep(-.7,.8,n.y*.5+n.x*.5));float h=dot(n,up);vec3 s=mix(vec3(.75,.92,1.),vec3(.16,.56,.95),smoothstep(-.02,.55,h));float day=smoothstep(-.25,.25,dot(up,sun));s=mix(vec3(.13,.10,.36),s,day);gl_FragColor=vec4(mix(c,s,air),1.);}`}));
 skyDome.frustumCulled=false;skyDome.renderOrder=-20;scene.add(skyDome);
 const r=rnd(12),sp=[],sz=[];for(let i=0;i<1100;i++){const y=r()*2-1,f=r()*6.283,q=Math.sqrt(1-y*y);sp.push(q*Math.cos(f),y,q*Math.sin(f));sz.push(r()<.06?4.5:1.2+r()*1.6)}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));sg.setAttribute('s',new T.Float32BufferAttribute(sz,1));
 stars=new T.Points(sg,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:1},dpr:{value:R.getPixelRatio()}},vertexShader:`attribute float s;uniform float dpr,a;varying float b;void main(){b=s;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_PointSize=s*dpr*a;}`,fragmentShader:`varying float b;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;if(b>4.?p.x+p.y+3.*p.x*p.y>1.:length(p)>1.)discard;gl_FragColor=vec4(1.,.97,.88,1.);}`}));stars.frustumCulled=false;stars.renderOrder=-19;scene.add(stars);
 sunBall=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:col('#ffe27a')}));const sr=new T.Mesh(new T.SphereGeometry(1.35,24,16),new T.MeshBasicMaterial({color:col('#ffd23f'),transparent:true,opacity:.35,depthWrite:false}));sunBall.add(sr);scene.add(sunBall);
 // Earth and Moon
 earth=new T.Group();moon=new T.Group();scene.add(earth,moon);const me=globeMat(tx(a),4096),mm=globeMat(tx(c),2048,1);
 gE=globe(EK,S.height.earth,96,me);iE=new T.Mesh(gE.geometry,ink(3,3));earth.add(gE,iE);progress(.6);await new Promise(r=>setTimeout(r));
 gM=globe(MK,S.height.moon,80,mm);iM=new T.Mesh(gM.geometry,ink(3,1.2));moon.add(gM,iM);iE.frustumCulled=iM.frustumCulled=false;
 pE=patch('earth',EK,70,me);earth.add(pE);pM=patch('moon',MK,45,mm);moon.add(pM);
 rim=new T.Mesh(new T.SphereGeometry(EK*1.085,96,64),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{k:{value:1},sun:shared.sun},vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`,fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 n,p;uniform float k;uniform vec3 sun;void main(){
#include <logdepthbuf_fragment>
float d=abs(dot(normalize(p),normalize(n)));float a=d>.31?.85:d>.235?.55:d>.15?.28:.10;a*=.35+.65*smoothstep(-.35,.3,dot(normalize(n),sun));gl_FragColor=vec4(.55,.88,1.,a*k);}`}));rim.renderOrder=2;earth.add(rim);
 buildToys();buildPad();buildRocks();progress(.9);
 ship=new T.Group();ship.scale.setScalar(1e-3);scene.add(ship);
 for(let i=0;i<70;i++){const o=new T.Group();o.add(new T.Mesh(W.pg=W.pg||ball(1,0,0,0,2),W.mSmoke),new T.Mesh(W.pi=W.pi||soft(W.pg),W.inkP=W.inkP||ink(2,.0006)));o.vel=new T.Vector3();o.visible=false;scene.add(o);puffs.push(o)}
 W.lines={now:lineObj('#6fe3ff',3.2,{fade:1}),now2:lineObj('#c9a6ff',3.2),now3:lineObj('#6fe3ff',2,{alpha:.55}),plan:lineObj('#ffd93d',3.2,{dash:6}),plan2:lineObj('#ff9f5a',3.2,{dash:6}),plan3:lineObj('#ffd93d',2,{dash:6,alpha:.6}),goal:lineObj('#7dffb0',2.4,{dash:4,alpha:.85}),moon:lineObj('#ffffff',1.6,{alpha:.28})};
 W.satLines=[];for(let i=0;i<14;i++)W.satLines.push(lineObj('#ffffff',1.4,{alpha:.35}));
 const mp=[];for(let i=0;i<=200;i++){const a=i/200*6.2831853;mp.push([38440*Math.cos(a),0,-38440*Math.sin(a)])}W.lines.moon.set(mp);
 ghost=new T.Group();ghost.add(new T.Mesh(gM.geometry,new T.MeshBasicMaterial({color:col('#d9d2ff'),transparent:true,opacity:.35,depthWrite:false})));ghost.visible=false;scene.add(ghost);
 W.resize();progress(1);
};
let ghost;
W.resize=()=>{const w=cv.clientWidth,h=cv.clientHeight,p=R.getPixelRatio();if(W.w===w&&W.h===h)return;W.w=w;W.h=h;R.setSize(w,h,false);res.set(w*p,h*p);cam.aspect=w/h;cam.updateProjectionMatrix()};

// points along a path, in km around its own planet
W.points=(g,n=260)=>{const o=g.o,out=[],R0=S.BODY[g.body].R;let a=S.nuAt(o,g.t0),b;
 if(o.e<1){const f=nu=>2*Math.atan2(Math.sqrt(1-o.e)*Math.sin(nu/2),Math.sqrt(1+o.e)*Math.cos(nu/2)),e0=f(a);let e1=g.t1<Infinity?f(S.nuAt(o,g.t1)):e0+6.2831853;while(e1<=e0+1e-9)e1+=6.2831853;for(let i=0;i<=n;i++){const e=e0+(e1-e0)*i/n;out.push(km(S.atNu(o,2*Math.atan2(Math.sqrt(1+o.e)*Math.sin(e/2),Math.sqrt(1-o.e)*Math.cos(e/2))).r))}}
 else{const f=nu=>2*Math.atanh(Math.max(-.99999999,Math.min(.99999999,Math.sqrt((o.e-1)/(o.e+1))*Math.tan(nu/2)))),h0=f(a),h1=f(S.nuAt(o,g.t1<Infinity?g.t1:g.t0+2e5));for(let i=0;i<=n;i++){const h=h0+(h1-h0)*i/n;out.push(km(S.atNu(o,2*Math.atan(Math.sqrt((o.e+1)/(o.e-1))*Math.tanh(h/2))).r))}}
 return out};
// paths: list of segments. Each Moon part is drawn around where the Moon will be when the ship gets there.
function setPath(names,segs){names.forEach((k,i)=>{const L=W.lines[k],g=segs&&segs[i];L.has=false;if(g){L.set(W.points(g));L.body=g.body;L.at=g.body==='moon'?(i===0?null:g.t0):null}})}
W.setNow=p=>setPath(['now','now2','now3'],p);W.setPlan=p=>setPath(['plan','plan2','plan3'],p);
W.setGoal=(alt,inc=0)=>{const L=W.lines.goal;if(!alt){L.has=false;return}const r=EK+alt/1e3,c=Math.cos(inc/57.29578),s=Math.sin(inc/57.29578),p=[],k=Math.cos(.35),z=-Math.sin(.35);for(let i=0;i<=160;i++){const a=i/160*6.2831853,x=Math.cos(a)*r,y=Math.sin(a)*r;p.push([x*k+y*c*z,y*s,x*z-y*c*k])}L.set(p);L.body='earth';L.at=null};
W.setSats=l=>{W.sats=l.slice(-14).map((x,i)=>{const o=S.orbit(x.r,x.v,S.BODY[x.body].mu,x.t);W.satLines[i].set(W.points({body:x.body,o,t0:x.t,t1:Infinity},140));W.satLines[i].body=x.body;return{...x,o}});W.satLines.forEach((L,i)=>{if(i>=W.sats.length)L.has=false})};
W.sats=[];

const tmp=new T.Vector3(),qA=new T.Quaternion(),Y=new T.Vector3(0,1,0);
W.view={mode:'home',yaw:0,pitch:.3,dist:2400,focus:'earth'};
let lastR=null;
// f: {s: the flight or null, t: the time to draw, dt: real seconds since the last frame, labels}
W.draw=(s,t,dt,fast)=>{
 W.resize();
 if(s){const far=s.status!=='pad'&&(s.topAlt>52000||s.body==='moon'||!s.stages.some(x=>x.n==='Stage 1')&&!s.stages.length),key=[s.stages.map(x=>x.n+x.e+x.max).join(),s.boost?s.boost.n:0,s.pay,far,s.chute>0].join('|');if(key!==shipKey){shipKey=key;buildShip(s,far)}}
 const v=W.view,fly=v.mode==='fly'&&s,map=!fly;
 const mp=km(S.moonPos(t)),sp=s?km(s.r):[0,0,0],sE=s?(s.body==='moon'?V.add(sp,mp):sp):[0,0,0];
 let F=fly?sE:v.focus==='moon'?mp:v.focus==='ship'&&s?sE:[0,0,0];
 // camera
 let up,off;const cp=Math.cos(v.pitch),spt=Math.sin(v.pitch);
 if(fly){const f=S.frame(s),d=s.dir,mid=shipH*.5e-3;F=V.add(F,V.mul(d,mid));up=f.up;off=V.add(V.mul(f.up,spt),V.mul(V.add(V.mul(f.north,-Math.cos(v.yaw)),V.mul(f.east,Math.sin(v.yaw))),cp))}
 else{up=[0,1,0];off=[Math.cos(v.yaw)*cp,spt,-Math.sin(v.yaw)*cp]}
 let C=V.mul(off,v.dist);
 if(fly&&V.len(sp)<(s.body==='earth'?EK:MK)*1.2){ // keep the camera above the ground
  const b=s.body==='earth'?EK:MK,rel=V.add(V.sub(V.add(F,C),s.body==='moon'?mp:[0,0,0]),[0,0,0]),l=V.len(rel),h=b+S.height[s.body](V.norm(S.toFixed(s.body,rel,t)))/1e3+.0025;if(l<h)C=V.add(C,V.mul(rel,(h-l)/l))}
 cam.position.set(...C);cam.up.set(...up);cam.lookAt(0,0,0);
 if(v.shift)cam.setViewOffset(W.w,W.h,v.shift[0]*W.w,v.shift[1]*W.h,W.w,W.h);else if(cam.view)cam.clearViewOffset();
 cam.updateMatrixWorld();
 const camE=V.add(F,C),cE=V.len(camE)-EK,cM=V.len(V.sub(camE,mp))-MK;
 earth.position.set(-F[0],-F[1],-F[2]);earth.rotation.y=S.spin('earth',t);moon.position.set(mp[0]-F[0],mp[1]-F[1],mp[2]-F[2]);moon.rotation.y=S.spin('moon',t);
 const ease=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 toy.value=map?ease(cE,60,260):ease(cE,170,420);toys.visible=toy.value>.02;
 const low=fly&&s.body==='earth'&&S.airAlt(s)<70e3,lowM=fly&&s.body==='moon'&&S.airAlt(s)<70e3;
 pE.visible=low;gE.scale.setScalar(low?.9992:1);iE.visible=cE>25;if(low)pE.place(V.norm(S.toFixed('earth',s.r,t)),S.airAlt(s)/1e3);
 pM.visible=lowM;gM.scale.setScalar(lowM?.9985:1);iM.visible=cM>12;if(lowM){const d=V.norm(S.toFixed('moon',s.r,t));pM.place(d,S.airAlt(s)/1e3);rocks.visible=S.info(s).agl<2500;if(rocks.visible)rocks.place(d)}else rocks.visible=false;
 pad.visible=cE<75;
 const hA=fly&&s.body==='earth'?Math.max(0,cE):1e9,air=Math.exp(-hA/15)*(hA<60?1:Math.max(0,1-(hA-60)/20));
 skyDome.material.uniforms.air.value=air;skyDome.material.uniforms.up.value.set(...(fly?V.norm(sE):[0,1,0]));stars.material.uniforms.a.value=Math.max(0,1-air*1.6);
 shared.haze.value=air*.9;const day=fly&&s.body==='earth'?V.dot(V.norm(sE),[SUN.x,SUN.y,SUN.z]):1;shared.hazeCol.value.set(day>.1?'#c6ecff':day>-.15?'#8b8fd6':'#2c2468');
 rim.material.uniforms.k.value=ease(cE,40,160);rim.visible=cE>40;
 const sd=Math.max(v.dist*4,1.5e5);sunBall.position.copy(cam.position).addScaledVector(SUN,sd*6);sunBall.scale.setScalar(sd*.22);
 if(W.cloudRing&&!calm)W.cloudRing.rotation.y+=dt*.004;
 // ship
 ship.visible=!!s&&s.status!=='crash'&&(fly||v.dist<3);
 if(s){
  qA.setFromUnitVectors(tmp.set(0,1,0).applyQuaternion(q0).normalize(),v3(s.dir));q0.premultiply(qA).normalize();
  if(s.status==='pad')q0.setFromUnitVectors(Y,v3(s.dir));
  ship.quaternion.copy(q0);const o=V.sub(sE,F);ship.position.set(...o);
  if(W.ch&&s.chute)W.ch.scale.set(s.chute,Math.max(.3,s.chute),s.chute);
  const on=s.ign&&s.thr>0&&s.stages[0]&&s.stages[0].fuel>0,vac=s.body==='moon'?1:Math.min(1,S.airAlt(s)/4e4),fl=calm?1:.86+Math.random()*.28;
  for(const f of flames){const k=f.boost?(s.boost&&s.boost.fuel>0&&s.ign?1:0):on?s.thr:0;f.visible=k>0;if(k>0)f.scale.set(f.r*(1+vac*.9),(3.2+7*k)*f.r*1.5*fl,f.r*(1+vac*.9))}
  if(fly&&!calm&&s.body==='earth'&&S.airAlt(s)<13000&&(on||s.boost&&s.boost.fuel>0&&s.ign)&&s.status!=='crash'){W.pt=(W.pt||0)+dt;while(W.pt>.045){W.pt-=.045;const b=tmp.set(0,-7,0).applyQuaternion(q0).multiplyScalar(1e-3).add(ship.position);puff(b,.0035+Math.random()*.0035,0,2.6)}}
  // smoke stays with the air while the ship moves on
  if(fly){const rel=V.sub(s.v,S.airVel(s.body,s.r)),dk=dt*(s.eff||1)/1e3;for(const p of puffs)if(p.visible){p.age+=dt;const k=p.age/p.life;if(k>=1){p.visible=false;continue}if(s.status==='fly')p.position.addScaledVector(v3(rel),-dk);p.position.addScaledVector(p.vel,dt);p.scale.setScalar(p.size*(.4+1.3*Math.sqrt(k))*(k>.7?(1-k)/.3:1)+1e-7)}}
  else puffs.forEach(p=>p.visible=false);
  for(let i=bits.length;i--;){const b=bits[i];b.life-=dt;b.position.addScaledVector(b.vel,dt*Math.min(s.eff||1,4));b.rotateX(b.spin*dt);b.visible=fly;if(b.life<0||(s.eff||1)>10){scene.remove(b);bits.splice(i,1)}}
 }
 // satellites already in orbit
 W.sats.forEach((x,i)=>{let o=satObj[i];if(!o||o.kind!==x.kind){if(o)scene.remove(o);o=satObj[i]=part(satParts(x.kind));o.kind=x.kind;scene.add(o)}const b=x.body==='moon'?mp:[0,0,0],p=V.sub(V.add(b,km(S.at(x.o,t).r)),F);o.position.set(...p);x.pos=V.add(p,F);const d=V.len(V.sub(p,C));o.scale.setScalar(Math.max(1e-3,map?Math.min(d*.0075,22):1e-3));o.visible=map||d<40;o.rotation.y=.6});
 for(const k in satObj)if(+k>=W.sats.length){scene.remove(satObj[k]);delete satObj[k]}
 // lines
 const all=[...Object.values(W.lines),...W.satLines];for(const L of all){L.visible=map&&!!L.has&&!(v.mode==='home'&&W.satLines.indexOf(L)<0);if(!L.visible)continue;const b=L.body==='moon'?(L.at!=null&&s&&s.t<L.at?km(S.moonPos(L.at)):mp):[0,0,0];L.position.set(b[0]-F[0],b[1]-F[1],b[2]-F[2])}
 const gh=W.lines.plan2.visible&&W.lines.plan2.body==='moon'?W.lines.plan2:W.lines.now2.visible&&W.lines.now2.body==='moon'?W.lines.now2:null;ghost.visible=!!gh&&gh.at!=null&&s.t<gh.at;if(ghost.visible)ghost.position.copy(gh.position);
 W.F=F;W.C=camE;W.mp=mp;R.render(scene,cam);
};
// screen position of a point (km, Earth-centred); null when hidden
W.project=(p,solid=true)=>{const q=V.sub(p,W.F);tmp.set(...q).project(cam);if(tmp.z>1||tmp.x<-1.1||tmp.x>1.1||tmp.y<-1.1||tmp.y>1.1)return null;
 if(solid){const d=V.sub(p,W.C),L=V.len(d),u=V.mul(d,1/L);for(const[c,r]of[[[0,0,0],EK],[W.mp,MK]]){const o=V.sub(c,W.C),k=V.dot(o,u);if(k>0&&k<L*.995&&V.len(V.sub(o,V.mul(u,k)))<r*.985&&L-k>r*.05)return null}}
 return[(tmp.x*.5+.5)*W.w,(-tmp.y*.5+.5)*W.h]};
W.info=()=>R.info;
W.shipHeight=()=>shipH;
W.resetShip=()=>{shipKey='';bits.forEach(b=>scene.remove(b));bits=[];puffs.forEach(p=>p.visible=false)};
})();
