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
let R,scene,cam,cv,res=new T.Vector2(1,1),shared={sun:{value:SUN},lamp:{value:new T.Vector4(0,0,0,0)}, // lamp.w=1: light comes from a point (the Sun in the planet tour)
 res:{value:res},haze:{value:0},hazeD:{value:55},hazeCol:{value:col('#bfe9ff')}};

// ---------- Materials: flat comic shading with ink outlines ----------
const LIGHT=`vec3 toon(vec3 c,float l){float b=l>.42?1.0:l>.04?.86:l>-.14?.60:.42;return c*mix(vec3(.50,.46,.92),vec3(1.),smoothstep(.4,.86,b))*(b*.55+.45);}`;
const HAZE=`uniform float haze,hazeD;uniform vec3 hazeCol;vec3 fogged(vec3 c,float d){return mix(c,hazeCol,haze*(1.-exp(-d/hazeD)));}`;
const mats=[];
function toon(o={}){
 const m=new T.ShaderMaterial({uniforms:{...shared,color:{value:col(o.color||'#fff')},glow:{value:o.glow||0},uS:o.uS||{value:1},alpha:{value:1}},vertexColors:!!o.vc,side:o.side||T.FrontSide,transparent:!!o.transparent,defines:{...(o.prop?{PROP:1}:{}),...(o.flat?{FLAT:1}:{})},
 vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uS;uniform vec3 sun;uniform vec4 lamp;varying vec3 vN,vC,vP;varying float vU,vD;
void main(){vec3 p=position*uS;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vN=normalize(mat3(m)*normal);vC=vec3(1.);
#ifdef USE_COLOR
vC*=color;
#endif
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
vec4 w=m*vec4(p,1.);vP=w.xyz;vU=dot(normalize(mat3(m)*vec3(0.,1.,0.)),lamp.w>.5?normalize(lamp.xyz-vP):sun);vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`,
 fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 color,sun;uniform vec4 lamp;uniform float glow,alpha;varying vec3 vN,vC,vP;varying float vU,vD;${LIGHT}${HAZE}
void main(){
#include <logdepthbuf_fragment>
vec3 n=normalize(vN);
#ifdef FLAT
n=normalize(cross(dFdx(vP),dFdy(vP)));
#endif
float l=dot(n,lamp.w>.5?normalize(lamp.xyz-vP):sun)+.12;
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
function globeMat(tex,w,kind,rk=173.74){ // kind: 'moon' or 'mars' add small craters up close, 'glow' is the Sun, 'plain' is everything else
 return new T.ShaderMaterial({uniforms:{...shared,map:{value:tex},uC:{value:new T.Vector3()},wide:{value:w},rk:{value:rk}},defines:kind==='moon'?{MOON:1,PITS:1}:kind==='mars'?{PITS:1}:kind==='glow'?{GLOW:1,PLAIN:1}:kind==='plain'?{PLAIN:1}:{},
 vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform vec3 uC;varying vec3 vL,vP,vS;varying float vD;
void main(){vL=position+uC;vS=normalize(mat3(modelMatrix)*vL);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 mv=viewMatrix*w;vD=-mv.z;gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`,
 fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
uniform sampler2D map;uniform vec3 sun;uniform vec4 lamp;uniform float wide,rk;varying vec3 vL,vP,vS;varying float vD;${LIGHT}${HAZE}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
#ifdef PITS
float pits(vec3 p){vec3 b=floor(p);float o=0.;for(int i=0;i<27;i++){vec3 g=b+vec3(float(i%3),float((i/3)%3),float(i/9))-1.;float h=h3(g+3.7);if(h<.45)continue;
 vec3 c=g+.5+.35*(vec3(h3(g+11.),h3(g+23.),h3(g+31.))-.5);float d=length(p-c)/(.16+.3*(h-.45));if(d<1.)o=min(o,d<.8?-1.:-.35);else if(d<1.25)o=max(o,1.);}return o;}
#endif
void main(){
#include <logdepthbuf_fragment>
vec3 d=normalize(vL);float px=length(fwidth(d)),l=log2(max(px*wide/6.2832,.0001));
vec3 q=d;if(l<0.){float k=min(-l,2.)*.5,f=wide*.26;q+=(vec3(ns(d*f),ns(d*f+7.),ns(d*f+19.))-.5)*k*7./wide;f*=5.;q+=(vec3(ns(d*f),ns(d*f+7.),ns(d*f+19.))-.5)*k*2./wide;q=normalize(q);}
vec2 uv=vec2(.5+atan(-q.z,q.x)/6.2831853,.5+asin(clamp(q.y,-1.,1.))/3.14159265);
vec3 c=textureLod(map,uv,max(l,0.)).rgb;
#ifdef PITS
vec3 g=d*rk;float pk=px*rk;
if(pk<.12){float a=pits(g*1.1);c*=1.+(a>0.?.10:a*.16)*smoothstep(.12,.05,pk);}
if(pk<.012){float a=pits(g*9.);c*=1.+(a>0.?.08:a*.13)*smoothstep(.012,.005,pk);}
if(pk<.0015){float a=pits(g*70.);c*=1.+(a>0.?.07:a*.11)*smoothstep(.0015,.0006,pk);}
#elif !defined(PLAIN)
if(px*637.<.12){float a=ns(d*637.1*.9)*.6+ns(d*637.1*3.7)*.4;c*=a>.56?1.03:a<.42?.965:1.;}
#endif
vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));n=normalize(n*.75+vS*.45);vec3 sd=lamp.w>.5?normalize(lamp.xyz-vP):sun;
#ifdef GLOW
gl_FragColor=vec4(c,1.);return;
#endif

#ifdef MOON
float l0=dot(n,sd)+.05;c=l0<.04?c*vec3(.62,.61,.80)*(l0<-.3?.88:1.):toon(c,l0);
#else
c=toon(c,dot(n,sd)+.05);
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

// soft glow around a world, in three comic steps
function halo(rad,c){const o=new T.Mesh(new T.SphereGeometry(rad,96,64),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{k:{value:1},tint:{value:col(c)},sun:shared.sun,lamp:shared.lamp},vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`,fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 n,p;uniform float k;uniform vec3 sun,tint;uniform vec4 lamp;void main(){
#include <logdepthbuf_fragment>
float d=abs(dot(normalize(p),normalize(n)));float a=d>.31?.85:d>.235?.55:d>.15?.28:.10;a*=.35+.65*smoothstep(-.35,.3,dot(normalize(n),lamp.w>.5?normalize(lamp.xyz-(p+cameraPosition)):sun));gl_FragColor=vec4(tint,a*k);}`}));o.renderOrder=2;return o}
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
const ORDER=W.ORDER=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'],TINT=W.TINT={sun:'#ffd23f',mercury:'#cbbcad',venus:'#f3cf86',earth:'#4fb3f5',mars:'#ff7d4d',jupiter:'#e9bd90',saturn:'#f5dc98',uranus:'#a5ecee',neptune:'#6f98ff',moon:'#d9d2ff'};
const EK=S.BODY.earth.R/1e3,MK=S.BODY.moon.R/1e3;
let earth,moon,gE,gM,pE,pM,toy={value:1},toys,rim,skyDome,stars,pad,padClouds,sunBall,iE,iM,worlds={};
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
function buildRocks(parent,body,RB,tint,flat=.7){ const // little boulders around a landing
  rocks=new T.Group();const g=new T.DodecahedronGeometry(1,0),a=new T.InstancedMesh(g,toon({flat:1,color:tint}),260),b=new T.InstancedMesh(soft(g),ink(2,.25),260);a.frustumCulled=b.frustumCulled=false;rocks.add(a,b);rocks.visible=false;parent.add(rocks);
 rocks.place=d=>{if(rocks.c&&V.len(V.sub(d,rocks.c))*RB<.12)return;rocks.c=d;const e=V.norm(V.cross([0,1,0],d)),N=V.cross(d,e),r=rnd(Math.floor(d[0]*1e5)+Math.floor(d[2]*1e5)*7),m=new T.Matrix4();
  for(let i=0;i<260;i++){const f=r()*6.283,k=(12+Math.pow(r(),1.7)*900)/1e3/RB,q=V.norm(V.add(d,V.add(V.mul(e,Math.cos(f)*k),V.mul(N,Math.sin(f)*k)))),s=(.4+Math.pow(r(),4)*6)/1e3;standAt(q,RB+S.height[body](q)/1e3,new T.Vector3(s,s*flat,s),r()*6,m);a.setMatrixAt(i,m);b.setMatrixAt(i,m)}a.instanceMatrix.needsUpdate=b.instanceMatrix.needsUpdate=true};return rocks}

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
  if(x.lander){if(!hasBig){const p=part(landerParts());ship.add(p);if(s.chute){W.ch=chuteObj();W.ch.position.y=3.6;ship.add(W.ch);y+=11}const f=flame(.62,.42);f.stage=0;ship.add(f);flames.push(f);y+=4.4}return}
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
function puff(p,size,hot,life){const o=puffs.find(x=>!x.visible);if(!o)return;o.visible=true;o.position.copy(p);o.age=0;o.life=life;o.size=size;o.vel.set((Math.random()-.5)*.012,(Math.random()-.5)*.012,(Math.random()-.5)*.012);o.children[0].material=hot===1?W.mF1:hot===2?W.mDust:W.mSmoke;o.scale.setScalar(size*.3)}

// ---------- Setup ----------
const satObj={};let fov=40;
W.init=async(canvas,progress=()=>{})=>{
 cv=canvas;R=new T.WebGLRenderer({canvas,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;R.setPixelRatio(Math.min(devicePixelRatio||1,2));
 scene=new T.Scene();cam=new T.PerspectiveCamera(40,1,.0005,8e9);scene.add(cam);
 mPart=toon({vc:1});mPartFlat=toon({vc:1,flat:1});iPart=ink(2.4,.00016);
 W.mF1=toon({color:'#ff9a2a',glow:1});W.mF0=toon({color:'#ff7a1f',glow:1,side:T.BackSide});W.mF2=toon({color:'#fff3a8',glow:1});W.iF=new T.MeshBasicMaterial({visible:false});W.mSmoke=toon({color:'#ffffff'});W.mDust=toon({color:'#e6b48c'});W.mInk=toon({color:'#1a1030',glow:1});
 const[a,b,c,d]=await Promise.all([ART.earth,ART.earthH,ART.moon,ART.moonH].map(img));progress(.35);await 0;
 S.height.earth=heightFn(b,15000);S.height.moon=heightFn(d,5200);
 const tx=i=>{const t=new T.Texture(i);t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
 // sky
 skyDome=new T.Mesh(new T.SphereGeometry(1,24,16),new T.ShaderMaterial({side:T.BackSide,depthTest:false,depthWrite:false,uniforms:{up:{value:new T.Vector3(0,1,0)},air:{value:0},sun:shared.sun,lo:{value:col('#bfebff')},hi:{value:col('#298ff2')}},
  vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
  fragmentShader:`varying vec3 d;uniform vec3 up,sun,lo,hi;uniform float air;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.085,.055,.235),vec3(.17,.105,.40),smoothstep(-.7,.8,n.y*.5+n.x*.5));float h=dot(n,up);vec3 s=mix(lo,hi,smoothstep(-.02,.55,h));float day=smoothstep(-.25,.25,dot(up,sun));s=mix(vec3(.13,.10,.36),s,day);gl_FragColor=vec4(mix(c,s,air),1.);}`}));
 skyDome.frustumCulled=false;skyDome.renderOrder=-20;scene.add(skyDome);
 const r=rnd(12),sp=[],sz=[];for(let i=0;i<1100;i++){const y=r()*2-1,f=r()*6.283,q=Math.sqrt(1-y*y);sp.push(q*Math.cos(f),y,q*Math.sin(f));sz.push(r()<.06?4.5:1.2+r()*1.6)}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));sg.setAttribute('s',new T.Float32BufferAttribute(sz,1));
 stars=new T.Points(sg,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:1},dpr:{value:R.getPixelRatio()}},vertexShader:`attribute float s;uniform float dpr,a;varying float b;void main(){b=s;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_PointSize=s*dpr*a;}`,fragmentShader:`varying float b;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;if(b>4.?p.x+p.y+3.*p.x*p.y>1.:length(p)>1.)discard;gl_FragColor=vec4(1.,.97,.88,1.);}`}));stars.frustumCulled=false;stars.renderOrder=-19;scene.add(stars);
 sunBall=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:col('#ffe27a')}));const sr=new T.Mesh(new T.SphereGeometry(1.35,24,16),new T.MeshBasicMaterial({color:col('#ffd23f'),transparent:true,opacity:.35,depthWrite:false}));sunBall.add(sr);scene.add(sunBall);
 // Earth and Moon
 earth=new T.Group();moon=new T.Group();scene.add(earth,moon);const me=globeMat(tx(a),4096),mm=globeMat(tx(c),2048,'moon');W.tx=tx;
 gE=globe(EK,S.height.earth,96,me);iE=new T.Mesh(gE.geometry,ink(3,3));earth.add(gE,iE);progress(.6);await new Promise(r=>setTimeout(r));
 gM=globe(MK,S.height.moon,80,mm);iM=new T.Mesh(gM.geometry,ink(3,1.2));moon.add(gM,iM);iE.frustumCulled=iM.frustumCulled=false;
 pE=patch('earth',EK,70,me);earth.add(pE);pM=patch('moon',MK,45,mm);moon.add(pM);
 rim=halo(EK*1.085,'#8ce0ff');earth.add(rim);
 buildToys();buildPad();worlds.earth={g:earth,globe:gE,ink:iE,patch:pE,R:EK,near:25,sink:.9992,low:70e3};worlds.moon={g:moon,globe:gM,ink:iM,patch:pM,R:MK,near:12,sink:.9985,low:70e3,rocks:buildRocks(moon,'moon',MK,'#bdb7cf')};progress(.9);
 ship=new T.Group();ship.scale.setScalar(1e-3);scene.add(ship);
 for(let i=0;i<70;i++){const o=new T.Group();o.add(new T.Mesh(W.pg=W.pg||ball(1,0,0,0,2),W.mSmoke),new T.Mesh(W.pi=W.pi||soft(W.pg),W.inkP=W.inkP||ink(2,.0006)));o.vel=new T.Vector3();o.visible=false;scene.add(o);puffs.push(o)}
 W.lines={now:lineObj('#6fe3ff',3.2,{fade:1}),now2:lineObj('#c9a6ff',3.2),now3:lineObj('#6fe3ff',2,{alpha:.55}),plan:lineObj('#ffd93d',3.2,{dash:6}),plan2:lineObj('#ff9f5a',3.2,{dash:6}),plan3:lineObj('#ffd93d',2,{dash:6,alpha:.6}),goal:lineObj('#7dffb0',2.4,{dash:4,alpha:.85}),moon:lineObj('#ffffff',1.6,{alpha:.28})};
 for(const k of ORDER){const L=W.lines['o_'+k]=lineObj(TINT[k],1.8,{alpha:.55}),D=S.BODY[k].D/1e3,p=[];for(let i=0;i<=220;i++){const a=i/220*6.2831853;p.push([D*Math.cos(a),0,-D*Math.sin(a)])}L.set(p);L.body='sun';L.at=null;L.big=true}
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
 else{const f=nu=>2*Math.atanh(Math.max(-.99999999,Math.min(.99999999,Math.sqrt((o.e-1)/(o.e+1))*Math.tan(nu/2)))),h0=f(a),h1=f(S.nuAt(o,g.t1<Infinity?g.t1:g.t0+(g.body==='sun'?S.YEAR*6:2e5)));for(let i=0;i<=n;i++){const h=h0+(h1-h0)*i/n;out.push(km(S.atNu(o,2*Math.atan(Math.sqrt((o.e+1)/(o.e-1))*Math.tanh(h/2))).r))}}
 return out};
// paths: list of segments. Each Moon part is drawn around where the Moon will be when the ship gets there.
function setPath(names,segs){names.forEach((k,i)=>{const L=W.lines[k],g=segs&&segs[i];L.has=false;if(g){L.set(W.points(g));L.body=g.body;L.at=g.body==='earth'||g.body==='sun'||i===0?null:g.t0}})}
W.setNow=p=>setPath(['now','now2','now3'],p);W.setPlan=p=>setPath(['plan','plan2','plan3'],p);
W.setGoal=(alt,inc=0)=>{const L=W.lines.goal;if(!alt){L.has=false;return}const r=EK+alt/1e3,c=Math.cos(inc/57.29578),s=Math.sin(inc/57.29578),p=[],k=Math.cos(.35),z=-Math.sin(.35);for(let i=0;i<=160;i++){const a=i/160*6.2831853,x=Math.cos(a)*r,y=Math.sin(a)*r;p.push([x*k+y*c*z,y*s,x*z-y*c*k])}L.set(p);L.body='earth';L.at=null};
W.setSats=l=>{W.sats=l.slice(-14).map((x,i)=>{const o=S.orbit(x.r,x.v,S.BODY[x.body].mu,x.t);W.satLines[i].set(W.points({body:x.body,o,t0:x.t,t1:Infinity},140));W.satLines[i].body=x.body;return{...x,o}});W.satLines.forEach((L,i)=>{if(i>=W.sats.length)L.has=false})};
W.sats=[];

const tmp=new T.Vector3(),qA=new T.Quaternion(),Y=new T.Vector3(0,1,0);
W.view={mode:'home',yaw:0,pitch:.3,dist:2400,focus:'earth'};
let lastR=null;
// f: {s: the flight or null, t: the time to draw, dt: real seconds since the last frame, labels}
W.pos=(b,t)=>b==='earth'?[0,0,0]:b==='moon'?km(S.moonPos(t)):km(V.sub(S.fromSun(b,t),S.fromSun('earth',t))); // km, Earth-centred
const ease=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},RK=b=>S.BODY[b].R/1e3;
const SKY={earth:['#bfebff','#298ff2','#c6ecff'],mars:['#f8d3ac','#d0906a','#f2c9a2'],venus:['#f6cf74','#d8923a','#efbf66']};
// how thick the sky looks, 0 to 1, for a camera at height h (km)
const SKYAIR={earth:h=>Math.exp(-h/15)*(h<60?1:Math.max(0,1-(h-60)/20)),mars:h=>(h=Math.max(0,h-7),Math.exp(-h/12)*(h<50?1:Math.max(0,1-(h-50)/20))),venus:h=>1-ease(h,46,62)};
W.draw=(s,t,dt)=>{
 W.resize();const v=W.view,fv=v.mode==='tour'?40:v.fov||40;if(fv!==fov){fov=fv;cam.fov=fv;cam.updateProjectionMatrix()}if(v.mode==='tour')return drawTour(t,dt);
 shared.lamp.value.w=0;if(solar)solar.sun.visible=false;
 if(s){const far=s.status!=='pad'&&(s.topAlt>52000||s.body!=='earth'||!s.stages.some(x=>x.n==='Stage 1')&&!s.stages.length),key=[s.stages.map(x=>x.n+x.e+x.max).join(),s.boost?s.boost.n:0,s.pay,far,s.chute>0].join('|');if(key!==shipKey){shipKey=key;buildShip(s,far)}}
 const fly=v.mode==='fly'&&s,map=!fly,B=s?s.body:'earth',at={},pos=b=>at[b]||(at[b]=W.pos(b,t)),mp=pos('moon'),sp=s?km(s.r):[0,0,0],sE=s?V.add(sp,pos(B)):[0,0,0];
 let F=fly||v.focus==='ship'&&s?sE:pos(v.focus==='ship'?'earth':v.focus);
 // camera
 let up,off;const cp=Math.cos(v.pitch),spt=Math.sin(v.pitch);
 if(fly){const f=S.frame(s),d=s.dir,mid=shipH*.5e-3;F=V.add(F,V.mul(d,mid));up=f.up;off=V.add(V.mul(f.up,spt),V.mul(V.add(V.mul(f.north,-Math.cos(v.yaw)),V.mul(f.east,Math.sin(v.yaw))),cp))}
 else{up=[0,1,0];off=[Math.cos(v.yaw)*cp,spt,-Math.sin(v.yaw)*cp]}
 let C=V.mul(off,v.dist);
 if(fly&&worlds[B]&&V.len(sp)<RK(B)*1.2){ // keep the camera above the ground
  const rel=V.sub(V.add(F,C),pos(B)),l=V.len(rel),h=RK(B)+S.height[B](V.norm(S.toFixed(B,rel,t)))/1e3+.0025;if(l<h)C=V.add(C,V.mul(rel,(h-l)/l))}
 cam.position.set(...C);cam.up.set(...up);cam.lookAt(0,0,0);
 if(v.shift)cam.setViewOffset(W.w,W.h,v.shift[0]*W.w,v.shift[1]*W.h,W.w,W.h);else if(cam.view)cam.clearViewOffset();
 cam.updateMatrixWorld();
 const camE=V.add(F,C),wide=map&&v.focus==='sun',sv=V.sub(pos('sun'),F),sl=Math.hypot(sv[0],sv[2]);
 SUN.set(sv[0],sl*.36,sv[2]).normalize(); // the light is lifted a little so shadows fall nicely
 // worlds
 for(const b in worlds){const w=worlds[b],p=pos(b),c=V.len(V.sub(camE,p))-w.R,low=fly&&B===b&&S.airAlt(s)<w.low;w.c=c;w.g.visible=true;
  w.g.position.set(p[0]-F[0],p[1]-F[1],p[2]-F[2]);w.g.scale.setScalar(1);if(w.giant){const p=s&&s.pose&&s.pose.b===b?s.pose:null;qT.setFromAxisAngle(p?v3(p.axis):LEAN[b],TILT[b]/57.29578);qS.setFromAxisAngle(Y,S.spin(b,t)+(p?p.off:0));w.g.quaternion.copy(qT).multiply(qS);w.halo.visible=true;w.ink.visible=true;w.globe.scale.setScalar(1);continue}
  w.g.rotation.set(0,S.spin(b,t),0);w.patch.visible=low;w.globe.scale.setScalar(low?w.sink:1);w.ink.visible=c>w.near;if(w.cloud){const up=fly&&B===b,k=up?1+w.cloud/w.R:1,over=!up||c>w.cloud;for(const o of[w.globe,w.ink,w.halo,solar.props[b]]){o.scale.setScalar(k);o.visible=over}w.patch.visible=!over}
  if(low){const d=V.norm(S.toFixed(b,s.r,t));w.patch.place(d,S.info(s).agl/1e3);if(w.rocks){w.rocks.visible=S.info(s).agl<2500;if(w.rocks.visible)w.rocks.place(d)}}else if(w.rocks)w.rocks.visible=false;
  if(w.halo&&!w.cloud)w.halo.visible=c>40}
 if(solar)for(const k in solar.g)if(!worlds[k])solar.g[k].visible=false;if(solar){solar.moons.visible=true;W.moonTags=[];for(const o of solar.moons.children){const b=o.of,near_=(B===b||v.focus===b)&&o.rd;o.visible=!!near_;if(!near_)continue;const p=pos(b),pz=s&&s.pose&&s.pose.b===b?v3(s.pose.axis):LEAN[b],a=o.i*2.1+6.2831853*t/(o.pd*27322),q=new T.Vector3(Math.cos(a)*o.rd,0,-Math.sin(a)*o.rd).applyAxisAngle(pz,TILT[b]/57.29578);o.position.set(p[0]+q.x-F[0],p[1]+q.y-F[1],p[2]+q.z-F[2]);const dd=Math.hypot(o.position.x-C[0],o.position.y-C[1],o.position.z-C[2]);o.scale.setScalar(Math.max(o.rr,map?dd*.006:0));W.moonTags.push([[p[0]+q.x,p[1]+q.y,p[2]+q.z],o.n,o.rr])}solar.lines.forEach(l=>l.visible=false)}
 const cE=worlds.earth.c;toy.value=map?ease(cE,60,260):ease(cE,170,420);toys.visible=toy.value>.02;if(solar){const n=worlds[B]&&solar.g[B]?B:worlds[v.focus]&&solar.g[v.focus]?v.focus:'mars',c=worlds[n].c;toyP.value=worlds[n].cloud||worlds[n].giant?1:map?ease(c,40,160):ease(c,130,300);for(const b in worlds)if(solar.props[b]&&!worlds[b].cloud&&!worlds[b].giant)solar.props[b].visible=toyP.value>.02}
 pad.visible=cE<75;
 const sk=SKY[B],air=fly&&sk&&worlds[B]?SKYAIR[B](Math.max(0,worlds[B].c)):0;shared.hazeD.value=B==='venus'?7:55;
 const su=skyDome.material.uniforms,uv=fly?V.norm(sp):[0,1,0];su.air.value=air;su.up.value.set(...uv);if(sk){su.lo.value.set(sk[0]);su.hi.value.set(sk[1])}stars.material.uniforms.a.value=Math.max(0,1-air*1.6);
 const day=fly&&sk?V.dot(uv,[SUN.x,SUN.y,SUN.z]):1;shared.haze.value=air*.9;shared.hazeCol.value.set(day>.1?(sk||SKY.earth)[2]:day>-.15?'#8b8fd6':'#2c2468');
 rim.material.uniforms.k.value=ease(cE,40,160);rim.visible=cE>40;
 if(wide){sunBall.position.set(...sv);sunBall.scale.setScalar(Math.max(RK('sun'),v.dist*.022))}else{const sd=Math.max(v.dist*4,1.5e5);sunBall.position.copy(cam.position).addScaledVector(SUN,sd*6);sunBall.scale.setScalar(sd*.22)}sunBall.visible=true;
 if(W.cloudRing&&!calm)W.cloudRing.rotation.y+=dt*.004;
 // ship
 ship.visible=!!s&&s.status!=='crash'&&(fly||v.dist<3);
 if(s){
  qA.setFromUnitVectors(tmp.set(0,1,0).applyQuaternion(q0).normalize(),v3(s.dir));q0.premultiply(qA).normalize();
  if(s.status==='pad')q0.setFromUnitVectors(Y,v3(s.dir));
  ship.quaternion.copy(q0);const o=V.sub(sE,F);ship.position.set(...o);
  if(W.ch&&s.chute)W.ch.scale.set(s.chute,Math.max(.3,s.chute),s.chute);
  const on=s.ign&&s.thr>0&&s.stages[0]&&s.stages[0].fuel>0,vac=B==='earth'?Math.min(1,S.airAlt(s)/4e4):1,fl=calm?1:.86+Math.random()*.28;
  for(const f of flames){const k=f.boost?(s.boost&&s.boost.fuel>0&&s.ign?1:0):on?s.thr:0;f.visible=k>0;if(k>0)f.scale.set(f.r*(1+vac*.9),(3.2+7*k)*f.r*1.5*fl,f.r*(1+vac*.9))}
  const dusty=fly&&on&&B!=='earth'&&worlds[B]&&S.airAlt(s)<9000&&S.info(s).agl<70;
  if(fly&&!calm&&s.status!=='crash'&&(dusty||B==='earth'&&S.airAlt(s)<13000&&(on||s.boost&&s.boost.fuel>0&&s.ign))){W.pt=(W.pt||0)+dt;while(W.pt>.045){W.pt-=.045;const b=tmp.set(0,dusty?-Math.max(0,S.info(s).agl-1):-7,0).applyQuaternion(q0).multiplyScalar(1e-3).add(ship.position);puff(b,dusty?.0012+Math.random()*.0016:.0035+Math.random()*.0035,dusty&&B!=='moon'?2:0,dusty?1.4:2.6)}}
  // smoke stays with the air while the ship moves on
  if(fly){const rel=V.sub(s.v,S.airVel(B,s.r)),dk=dt*(s.eff||1)/1e3;for(const p of puffs)if(p.visible){p.age+=dt;const k=p.age/p.life;if(k>=1){p.visible=false;continue}if(s.status==='fly')p.position.addScaledVector(v3(rel),-dk);p.position.addScaledVector(p.vel,dt);p.scale.setScalar(p.size*(.4+1.3*Math.sqrt(k))*(k>.7?(1-k)/.3:1)+1e-7)}}
  else puffs.forEach(p=>p.visible=false);
  for(let i=bits.length;i--;){const b=bits[i];b.life-=dt;b.position.addScaledVector(b.vel,dt*Math.min(s.eff||1,4));b.rotateX(b.spin*dt);b.visible=fly;if(b.life<0||(s.eff||1)>10){scene.remove(b);bits.splice(i,1)}}
 }
 // satellites already in orbit
 W.sats.forEach((x,i)=>{let o=satObj[i];if(!o||o.kind!==x.kind){if(o)scene.remove(o);o=satObj[i]=part(satParts(x.kind));o.kind=x.kind;scene.add(o)}const p=V.sub(V.add(pos(x.body),km(S.at(x.o,t).r)),F);o.position.set(...p);x.pos=V.add(p,F);const d=V.len(V.sub(p,C));o.scale.setScalar(Math.max(1e-3,map?Math.min(d*.0075,22):1e-3));o.visible=(map||d<40)&&!wide;o.rotation.y=.6});
 for(const k in satObj)if(+k>=W.sats.length){scene.remove(satObj[k]);delete satObj[k]}
 // lines
 const all=[...Object.values(W.lines),...W.satLines],base=L=>{const b=L.body||'earth';return L.at!=null&&s&&s.t<L.at?V.add(km(S.place(b,L.at)),pos(S.BODY[b].up)):pos(b)};
 for(const L of all){L.visible=map&&!!L.has&&!(v.mode==='home'&&W.satLines.indexOf(L)<0)&&(!L.big||wide)&&!(wide&&(W.satLines.indexOf(L)>=0||L===W.lines.goal));if(!L.visible)continue;const b=base(L);L.position.set(b[0]-F[0],b[1]-F[1],b[2]-F[2])}
 const G_=['plan2','now2','plan3','now3'].map(k=>W.lines[k]).find(L=>L.visible&&L.at!=null&&s.t<L.at);ghost.visible=!!G_;if(G_){ghost.position.copy(G_.position);ghost.scale.setScalar(RK(G_.body)/MK)}
 W.F=F;W.C=camE;W.mp=mp;W.solid=[[[0,0,0],EK],[mp,MK],...ORDER.filter(b=>b!=='earth').filter(b=>worlds[b]).map(b=>[pos(b),worlds[b].R])];R.render(scene,cam);
};
// screen position of a point (km, Earth-centred); null when hidden
W.project=(p,solid=true)=>{const q=V.sub(p,W.F);tmp.set(...q).project(cam);if(tmp.z>1||tmp.x<-1.1||tmp.x>1.1||tmp.y<-1.1||tmp.y>1.1)return null;
 if(solid&&W.solid){const d=V.sub(p,W.C),L=V.len(d),u=V.mul(d,1/L);for(const[c,r]of W.solid){const o=V.sub(c,W.C),k=V.dot(o,u);if(k>0&&k<L*.995&&V.len(V.sub(o,V.mul(u,k)))<r*.985&&L-k>r*.05)return null}}
 return[(tmp.x*.5+.5)*W.w,(-tmp.y*.5+.5)*W.h]};

// ---------- The planets ----------
// Painted globes plus little 3D details. Made the first time they are needed.
let solar=null,loading=null;const toyP={value:1};
const TILT={sun:7,mercury:0,venus:3,earth:23.4,mars:25.2,jupiter:3.1,saturn:26.7,uranus:97.8,neptune:28.3},HALO={venus:'#ffe9b0',mars:'#ffc49a',jupiter:'#ffe3c2',saturn:'#fff0c4',uranus:'#d9ffff',neptune:'#8fb8ff'};
const MOONS={mars:[['Phobos','#a08a7c',.075,1.75,1],['Deimos','#b8a596',.055,2.35,1]],jupiter:[['Io','#f5dc5a',.06,1.55,0,42170,182,1.769],['Europa','#efe6d6',.055,1.95,0,67100,156,3.551],['Ganymede','#b9a48e',.085,2.45,0,107040,263,7.155],['Callisto','#8b7868',.08,3,0,188270,241,16.689]],saturn:[['Enceladus','#ffffff',.045,2.75,0,23800,25,1.37],['Titan','#f0a94b',.1,3.3,0,122190,257,15.945]],uranus:[['Titania','#c9c2c4',.06,2.3,0,43630,79,8.706]],neptune:[['Triton','#f3cdbf',.08,2,0,35480,135,5.877]]};
// the tour squeezes sizes and distances so that everything fits on one screen
const tourR=W.tourR=b=>b==='sun'?3600:637*Math.sqrt(S.BODY[b].R/S.BODY.earth.R),tourD=b=>b==='sun'?0:3500+9000*Math.sqrt(S.BODY[b].D/S.AU);
W.tourPos=(b,t)=>{if(b==='sun')return[0,0,0];const o=S.BODY[b],a=o.theta0+o.n*t,d=tourD(b);return[d*Math.cos(a),0,-d*Math.sin(a)]};
const script=u=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=u;e.onload=ok;e.onerror=no;document.head.appendChild(e)});
W.planets=()=>loading||(loading=(async()=>{
 if(!window.ART_P)await script('planets.js');const A=window.ART_P,pic={};await Promise.all(Object.keys(A).map(async k=>{pic[k]=await img(A[k])}));
 const so={g:{},props:{},moons:new T.Group(),lines:[],sun:new T.Group()},r=rnd(77);
 S.height.mars=heightFn(pic.marsH,13000);const hMe=S.height.mercury=heightFn(pic.mercuryH,7000),none=()=>0;
 const mt=toon({vc:1,prop:1,uS:toyP,flat:1}),mi=toon({prop:1,uS:toyP,flat:1}),ms=toon({prop:1,uS:toyP}),ik=ink(2.2,3,toyP);
 const spots=(n,f)=>{const o=[];for(let i=0;i<n;i++){const y=r()*2-1,a=r()*6.283,c=Math.sqrt(1-y*y),d=[c*Math.cos(a),y,c*Math.sin(a)];if(!f||f(d,Math.asin(y)*57.3))o.push(d)}return o};
 const clouds=(g,Rk,list,z,cols,flat=.7)=>{const M=[],C=[];for(const d of list){const e=V.norm(V.cross([0,1,0],d)),n=3+Math.floor(r()*4),s0=Rk*z*(.7+r()*.8),c=col(cols[Math.floor(r()*cols.length)]);const N=V.cross(d,e);for(let j=0;j<n;j++){const s=s0*(1-1.15*Math.abs(j/(n-1)-.5))*(.75+r()*.45),q=V.norm(V.add(d,V.add(V.mul(e,(j-(n-1)/2)*s0*1.05/Rk),V.mul(N,(r()-.5)*s0*.9/Rk))));M.push(standAt(q,Rk*1.02,new T.Vector3(s,s*flat,s),0,new T.Matrix4()));C.push(c)}}g.add(crowd(ball(1,0,0,0,2),M,ms,ik,C))};
 for(const k of ORDER){if(k==='earth')continue;
  const Rk=RK(k),g=new T.Group(),mat=globeMat(W.tx(pic[k]),2048,k==='mars'||k==='mercury'?'mars':'plain',Rk),H=k==='mars'?S.height.mars:k==='mercury'?hMe:none,m=globe(Rk,H,k==='mars'?110:k==='mercury'?90:64,mat),io=new T.Mesh(m.geometry,ink(3,Rk*.006)),pr=new T.Group();io.frustumCulled=false;g.add(m,io,pr);so.g[k]=g;so.props[k]=pr;g.visible=false;scene.add(g);
  if(HALO[k]){const h=halo(Rk*(k==='mars'?1.05:1.06),HALO[k]);h.material.uniforms.k.value=k==='mars'?.6:.75;g.add(h);g.halo=h}
  if(k==='mars'){
   const pt=patch('mars',Rk,60,mat);g.add(pt);worlds.mars={g,globe:m,ink:io,patch:pt,R:Rk,near:18,sink:.9965,low:60e3,rocks:buildRocks(g,'mars',Rk,'#c8603a'),halo:g.halo};
   const mesa=join([[new T.CylinderGeometry(.62,1,.8,7).translate(0,.3,0),'#b9512f'],[new T.CylinderGeometry(.6,.62,.16,7).translate(0,.78,0),'#ee9d66']]);
   pr.add(crowd(mesa,spots(80,(d,la)=>Math.abs(la)<62&&H(d)<7000&&H(d)>2500).map(d=>standAt(d,Rk+H(d)/1e3-1.5,new T.Vector3(6+r()*7,6+r()*8,6+r()*7),r()*6,new T.Matrix4())),mt,ik));
   clouds(pr,Rk,spots(16,(d,la)=>Math.abs(la)<65),.022,['#ffe9d6','#ffffff']);
   const rov=join([[box(2,.5,1.3,0,1.05,0),'#ffffff'],[box(1.5,.12,1.2,-.2,1.38,0),'#3d6be0'],[cyl(.07,.07,1.1,1.3,6,.8,.3),'#5b5f7c'],[box(.42,.26,.5,.8,2.45,.3),'#ffffff'],...[-.85,0,.85].flatMap(x=>[-.78,.78].map(z=>[new T.CylinderGeometry(.36,.36,.28,10).rotateX(1.5708).translate(x,.36,z),'#3a3f63']))]);
   pr.add(crowd(rov,[[18.4,77.5],[-4.6,137.4],[-2,-6],[25,-60]].map(([a,o])=>{const d=S.llDir(a,o);return standAt(d,Rk+H(d)/1e3-.5,9,r()*6,new T.Matrix4())}),mt,ik))}
  if(k==='mercury'){const pt=patch(k,Rk,45,mat);g.add(pt);worlds.mercury={g,globe:m,ink:io,patch:pt,R:Rk,near:14,sink:.997,low:60e3,rocks:buildRocks(g,k,Rk,'#a89a8c')}}
  if(k==='venus'){const pt=patch(k,Rk,60,globeMat(W.tx(pic.venusG),2048,'plain',Rk));g.add(pt);worlds.venus={g,globe:m,ink:io,patch:pt,R:Rk,near:0,sink:1,low:69e3,cloud:46,halo:g.halo,rocks:buildRocks(g,k,Rk,'#8d5730',.28)}}
  if(k==='venus')clouds(pr,Rk,spots(64),.05,['#fdf0c6','#f6dc9c','#efc877'],.55);
  if(k==='jupiter')clouds(pr,Rk,spots(130,(d,la)=>Math.abs(la)<58&&!(Math.abs(la+22)<13&&Math.abs(Math.atan2(-d[2],d[0])*57.3+60)<26)),.026,['#fff6e6','#f3d9b8','#ffffff'],.5);
  if(k==='uranus')clouds(pr,Rk,spots(12),.035,['#ecffff'],.5);if(k==='neptune')clouds(pr,Rk,spots(34,(d,la)=>Math.abs(la)<60),.035,['#ffffff','#dfeaff'],.45);
  const band=(a,b)=>new T.RingGeometry(a*Rk,b*Rk,120,1).rotateX(-Math.PI/2),ringM=W.ringM=W.ringM||toon({vc:1,glow:.82,side:T.DoubleSide});
  if(k==='saturn'){clouds(pr,Rk,spots(16,(d,la)=>Math.abs(la)>18),.03,['#fff6d8'],.45);
   const L=[[1.26,1.275,'#1a1030'],[1.275,1.38,'#a58a5a'],[1.38,1.5,'#bd9f69'],[1.5,1.53,'#8f7648'],[1.53,1.66,'#e2c88f'],[1.66,1.7,'#c9ab6d'],[1.7,1.84,'#f7e6b8'],[1.84,1.87,'#d9bd82'],[1.87,2.02,'#fff3cf'],[2.02,2.035,'#1a1030'],[2.1,2.115,'#1a1030'],[2.115,2.2,'#d8bc82'],[2.2,2.28,'#e6cd98'],[2.28,2.295,'#6d5836'],[2.295,2.345,'#d2b67c'],[2.345,2.36,'#1a1030']];
   g.add(new T.Mesh(join(L.map(q=>[band(q[0],q[1]),q[2]])),ringM));const ice=[];for(let i=0;i<260;i++){const a=r()*6.283,q=(r()<.7?1.55+r()*.45:2.13+r()*.2)*Rk,z=Rk*(.006+r()*.012);ice.push(new T.Matrix4().compose(new T.Vector3(q*Math.cos(a),(r()-.5)*Rk*.01,q*Math.sin(a)),new T.Quaternion().setFromEuler(new T.Euler(r()*6,r()*6,0)),new T.Vector3(z,z*.8,z)))}
   pr.add(crowd(new T.DodecahedronGeometry(1,0),ice,toon({color:'#fffaf0',flat:1,uS:toyP}),ik))}
  if(k==='uranus')g.add(new T.Mesh(join([[band(1.62,1.635),'#e9ffff'],[band(1.72,1.73),'#cdeef0'],[band(1.95,1.985),'#ffffff']]),ringM));
  if(S.BODY[k].giant)worlds[k]={g,globe:m,ink:io,R:Rk,giant:1,halo:g.halo};
  // moons
  (MOONS[k]||[]).forEach(([n,c,z,d,lump,rd,rr,pd],i)=>{const geo=lump?new T.IcosahedronGeometry(1,1).scale(1.25,.9,.95):ball(1,0,0,0,3),o=new T.Group();o.add(new T.Mesh(geo,toon({color:c,flat:lump})),new T.Mesh(soft(geo),ink(2.4,.12)));o.of=k;o.rd=rd;o.rr=rr;o.pd=pd;o.z=z;o.d=d;o.i=i;o.n=n;so.moons.add(o)});
 }
 {const o=ball(1,0,0,0,4),R0=3600;so.sun.add(new T.Mesh(globe(1,none,40,globeMat(W.tx(pic.sun),2048,'glow')).geometry,globeMat(W.tx(pic.sun),2048,'glow')),new T.Mesh(soft(o),ink(3.5,.03)));so.sun.scale.setScalar(R0);
  for(const[a,b]of[[1.07,.5],[1.17,.26],[1.32,.13]])so.sun.add(new T.Mesh(o,new T.MeshBasicMaterial({color:col('#ffcf4a'),transparent:true,opacity:b,side:T.BackSide,depthWrite:false}))).scale;
  so.sun.children.slice(2).forEach((m,i)=>m.scale.setScalar([1.07,1.17,1.32][i]))}
 scene.add(so.sun,so.moons);so.sun.visible=false;
 for(const k of ORDER){const L=lineObj(TINT[k],2,{alpha:.5}),D=tourD(k),p=[];for(let i=0;i<=200;i++){const a=i/200*6.2831853;p.push([D*Math.cos(a),0,-D*Math.sin(a)])}L.set(p);so.lines.push(L)}
 solar=so;return so})());
// each planet starts with its best side to the visitor, leaning a little toward them
const FACE={mercury:120,venus:0,earth:-35,mars:-88,jupiter:-52,saturn:0,uranus:0,neptune:-24},LEAN={};
W.tourYaw=(b,t)=>{const p=W.tourPos(b,t);return b==='sun'?1:Math.atan2(-p[2],p[0])+Math.PI-.72};
for(const b of ORDER){const y=W.tourYaw(b,0),to=[Math.cos(y),0,-Math.sin(y)],rt=V.cross([0,1,0],to),d=V.add(V.mul(rt,.8),V.mul(to,.6));LEAN[b]=v3(V.norm(V.cross([0,1,0],d)))}
let zoomF=0;
const qT=new T.Quaternion(),qS=new T.Quaternion();
let tF=null,tD=0;
W.tourReset=()=>{tF=null};
function drawTour(t,dt){
 const v=W.view;if(!solar){R.render(scene,cam);return}
 const want=W.tourPos(v.focus,t),k=tF&&!calm?1-Math.exp(-dt*3.2):1;if(!tF){tF=want;tD=v.dist}tF=V.add(V.mul(tF,1-k),V.mul(want,k));if(V.len(V.sub(tF,want))<1)tF=want;tD=tD*Math.pow(v.dist/tD,k);
 zoomF+=((v.focus==='sun'&&!v.compare?1:0)-zoomF)*k;
 const F=tF,cp=Math.cos(v.pitch),off=[Math.cos(v.yaw)*cp,Math.sin(v.pitch),-Math.sin(v.yaw)*cp],C=V.mul(off,tD);
 cam.position.set(...C);cam.up.set(0,1,0);cam.lookAt(0,0,0);if(v.shift)cam.setViewOffset(W.w,W.h,v.shift[0]*W.w,v.shift[1]*W.h,W.w,W.h);else if(cam.view)cam.clearViewOffset();cam.updateMatrixWorld();
 shared.lamp.value.set(-F[0],-F[1]+(v.focus==='sun'?0:tourD(v.focus)*.32),-F[2],1);shared.haze.value=0;skyDome.material.uniforms.air.value=0;stars.material.uniforms.a.value=1;
 for(const L of[...Object.values(W.lines),...W.satLines])L.visible=false;for(const i in satObj)satObj[i].visible=false;ghost.visible=ship.visible=sunBall.visible=pad.visible=false;puffs.forEach(p=>p.visible=false);bits.forEach(b=>b.visible=false);
 toy.value=toyP.value=1;toys.visible=true;rim.visible=true;rim.material.uniforms.k.value=1;
 const spinT=(v.clock=(v.clock||0)+(calm?0:dt)),right=V.norm(V.cross([0,1,0],off)),cmp=v.compare&&v.focus!=='earth';
 for(const b in worlds){if(worlds[b].giant)continue;worlds[b].patch.visible=false;if(worlds[b].rocks)worlds[b].rocks.visible=false;const w=worlds[b];w.globe.scale.setScalar(1);w.globe.visible=w.ink.visible=true;w.ink.scale.setScalar(1);if(w.halo){w.halo.visible=true;w.halo.scale.setScalar(1)}if(solar.props[b]){solar.props[b].visible=true;solar.props[b].scale.setScalar(1)}}
 for(const b of ORDER){const g=b==='earth'?earth:solar.g[b];let p=W.tourPos(b,t),z=tourR(b)*(1+zoomF*(ORDER.indexOf(b)<4?.7:.25))/RK(b);if(b==='earth'&&cmp){const f=tourR(v.focus),q=f*S.BODY.earth.R/S.BODY[v.focus].R;p=V.add(W.tourPos(v.focus,t),V.mul(right,(f+q)*(v.focus==='saturn'?1.95:v.focus==='sun'?1.12:1.12)));z=q/EK}
  g.visible=!v.only||v.focus===b||(b==='earth'&&cmp);g.position.set(p[0]-F[0],p[1]-F[1],p[2]-F[2]);g.scale.setScalar(z);qT.setFromAxisAngle(LEAN[b],TILT[b]/57.29578);qS.setFromAxisAngle(Y,(b==='venus'?-.03:b==='jupiter'||b==='saturn'?.09:.05)*spinT+W.tourYaw(b,0)-FACE[b]/57.29578);g.quaternion.copy(qT).multiply(qS);if(g.halo)g.halo.visible=true}
 // our Moon beside the Earth, and the big moons of other planets
 {const e=W.tourPos('earth',t),a=spinT*.25+.6,p=[e[0]+1500*Math.cos(a),e[1]+120,e[2]-1500*Math.sin(a)];moon.visible=(!v.only||v.focus==='earth')&&!cmp;moon.position.set(p[0]-F[0],p[1]-F[1],p[2]-F[2]);moon.scale.setScalar(1);moon.rotation.set(0,a+Math.PI,0);W.moonAt=p}
 solar.moons.visible=true;W.moonTags=[];for(const o of solar.moons.children){const f=tourR(o.of),p=W.tourPos(o.of,t),a=spinT*.5/Math.pow(o.d,1.5)+o.i*2.1+1,q=new T.Vector3(Math.cos(a)*o.d*f,0,-Math.sin(a)*o.d*f).applyAxisAngle(LEAN[o.of],TILT[o.of]/57.29578),w=[p[0]+q.x,p[1]+q.y,p[2]+q.z];o.visible=v.focus===o.of&&!v.only;o.position.set(w[0]-F[0],w[1]-F[1],w[2]-F[2]);o.scale.setScalar(o.z*f);if(o.visible)W.moonTags.push([w,o.n,o.z*f])}
 solar.sun.visible=!v.only||v.focus==='sun';solar.sun.position.set(-F[0],-F[1],-F[2]);solar.sun.rotation.y=spinT*.03;solar.lines.forEach(l=>{l.visible=!v.only;l.position.set(-F[0],-F[1],-F[2])});
 if(W.cloudRing&&!calm)W.cloudRing.rotation.y+=dt*.004;
 W.F=F;W.C=V.add(F,C);W.solid=[[W.tourPos(v.focus,t),tourR(v.focus)]];W.tourAt=tD;R.render(scene,cam);
}
// when a ship reaches a giant planet, turn the planet so its best side faces the closest point
W.sunny=(b,t)=>{const q=S.fromSun(b,t);return Math.atan2(q[2],-q[0])}; // the camera angle with the Sun behind it
W.pose=(s)=>{const g=S.path(s)[0];if(!S.BODY[s.body].giant)return;const P=g.o.P,t=S.nextPe(g.o,s.t),q=S.fromSun(s.body,s.t),J=s.body==='jupiter'&&g.o.rp-S.BODY.jupiter.R<1.2e7,cy=W.sunny(s.body,s.t)+.55,sa=cy+{jupiter:0,saturn:.15,uranus:1,neptune:.9}[s.body],d=J?V.norm([P[0],0,P[2]]):[Math.cos(sa),0,-Math.sin(sa)];s.pose={b:s.body,axis:V.norm(V.cross([0,1,0],d)),off:(J?Math.atan2(-P[2],P[0]):cy)-(FACE[s.body]-(s.body==='jupiter'?8:0))/57.29578-S.spin(s.body,isFinite(t)?t:s.t)}};
W.info=()=>R.info;
W.shipHeight=()=>shipH;
W.resetShip=()=>{shipKey='';bits.forEach(b=>scene.remove(b));bits=[];puffs.forEach(p=>p.visible=false)};
})();
