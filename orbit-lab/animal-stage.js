// The stage for the newer animal games: ground, water, plants, splashes, soft shadows, posing and the camera.
// SEAWORLD.stage(S, o) gives back a stage L. S holds the game's rules (see animal-rules.js), and o says how this place looks.
// The player always stands in the middle and the world slides past him. East is +x, up is +y, north is -z.
(()=>{
'use strict';
const T=THREE,W=SEAWORLD,R=ANIMALRULES,{D,clamp,mix,ss,norm,wrap,bumps,hash,dice}=R;
W.stage=(S,o)=>{
const L={},G=S.land,m4=new T.Matrix4(),m5=new T.Matrix4(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),e1=new T.Euler(),UP=new T.Vector3(0,1,0),org={value:new T.Vector2()},focus={value:new T.Vector3(0,1,0)},hole={value:1.2};
let K,P,U,col,paint,join;const slide=[],flora=[],me=L.me={x:0,y:0};const level=S.WATER??-1e4;
const ground=G.ground,slope=(x,y,out,e=.15)=>out.set(ground(x-e,y)-ground(x+e,y),2*e,-(ground(x,y-e)-ground(x,y+e))).normalize();
const NOISE='float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}';
const LIGHT='vec3 lamp(vec3 a){return mix(a,vec3(dot(a,vec3(.3,.5,.2)))*vec3(.98,1.,1.03),.6*smoothstep(.30,.75,a.g));}';

// ---------- The ground ----------
// Up to four kinds of ground melt into each other. Each has a dark color, a light color, a speck color and a style: 0 sand, 1 grass, 2 leaves and litter, 3 rock or mud
function buildLand(){const c=o.ground,vec=k=>c.map(q=>col(q[k])),tex=depthMap(),mat=new T.ShaderMaterial({extensions:{derivatives:true},uniforms:{...U,org,lo:{value:vec(0)},hi:{value:vec(1)},sp:{value:vec(2)},sty:{value:c.map(q=>q[3])},level:{value:level},wetC:{value:col(o.wet||'#5b7f86')},season:L.season={value:0},...(o.groundU||{})},vertexShader:'uniform vec2 org;attribute vec4 kind;varying vec3 vP,vN;varying vec2 w;varying vec4 vK;varying float vD;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vN=normal;vK=kind;w=vec2(vP.x+org.x,org.y-vP.z);vec4 p=viewMatrix*vec4(vP,1.);vD=-p.z;gl_Position=projectionMatrix*p;}',
 fragmentShader:`uniform vec3 sun,amb,fog;uniform float fogD,time,level,season;uniform vec3 lo[4],hi[4],sp[4],wetC;uniform float sty[4];varying vec3 vP,vN;varying vec2 w;varying vec4 vK;varying float vD;${NOISE}${LIGHT}
${o.groundHead||''}
vec3 surf(int i,float a,float b,float c,float near){vec3 L0,H,X;float s;
#define PICK(j) if(i==j){L0=lo[j];H=hi[j];X=sp[j];s=sty[j];}
PICK(0) PICK(1) PICK(2) PICK(3)
vec3 k=mix(L0,H,clamp(a*.5+b*.35+c*.25-.05,0.,1.));
if(s<.5){k=mix(k,H,near*.35*smoothstep(.55,.9,ns(vec2(w.x*.7+ns(w*.5)*3.,w.y*3.4))));k=mix(k,X,near*.5*step(.965,hs(floor(w*34.))));}
else if(s<1.5){float t=ns(w*vec2(17.,5.)+b*4.)*.6+ns(w.yx*vec2(23.,6.)+3.)*.4;k*=mix(1.,.72+.62*t,near);k=mix(k,X,near*.5*smoothstep(.72,.9,t)*smoothstep(.3,.7,a));}
else if(s<2.5){vec2 g=w*6.5,id=floor(g);float h=hs(id),r=length((fract(g)-.5-vec2(h-.5,hs(id+3.)-.5)*.5)*mat2(cos(h*6.),sin(h*6.),-sin(h*6.)*2.2,cos(h*6.)*2.2));k*=mix(1.,.78+.4*c,near);k=mix(k,mix(X,H,hs(id+9.)),near*.8*step(.42,h)*smoothstep(.34,.24,r));}
else{k*=mix(1.,.80+.35*c,near);k=mix(k,X,near*.45*smoothstep(.05,.0,abs(ns(w*1.3+20.)-.5)));}
return k;}
void main(){vec3 n=normalize(vN);float near=1.-smoothstep(7.,42.,vD),a=ns(w*.16+3.),b=ns(w*.61+7.),c=mix(ns(w*4.3),.5,smoothstep(25.,90.,vD));
vec4 q=vK+vec4((b-.5)*.36+(c-.5)*.22);vec3 k=surf(0,a,b,c,near);q=smoothstep(.40,.60,q);if(q.x>.01)k=mix(k,surf(1,a,b,c,near),q.x);if(q.y>.01)k=mix(k,surf(2,a,b,c,near),q.y);if(q.z>.01)k=mix(k,surf(3,a,b,c,near),q.z);
n=normalize(n+vec3(ns(w*2.3+3.)-.5,0.,ns(w*2.3+19.)-.5)*.28*near);float l=dot(n,sun)*.72+n.y*.28,shade=clamp(vK.w,0.,1.),spot=smoothstep(.52,.70,ns(w*.85+vec2(time*.05,0.))*.65+ns(w*2.4)*.35);shade*=1.-spot*.6;
k*=mix(vec3(.60,.68,.84),vec3(1.06,1.03,.98),smoothstep(-.1,.62,l));k*=mix(vec3(1.),vec3(.50,.58,.66),shade);
float up=(vP.y-level);k=mix(k,k*vec3(.62,.60,.62),smoothstep(.22,.02,up)*step(level,900.));
if(up<0.){float z=ns(w*1.6+time*.35)+ns(w*1.6-time*.31+9.);k*=1.+.5*smoothstep(.12,.0,abs(z-1.))*exp(up*.9)*near;k=mix(k,wetC,1.-exp(up*${(o.murk||.55).toFixed(2)}));}
${o.groundTail||''}
k*=lamp(amb);k=mix(k,fog,1.-exp(-pow(vD/fogD,2.)));gl_FragColor=vec4(k,1.);}`});L.groundMat=mat;
 const N=G.N,H=G.half,net=G.net(),V=new Float32Array(N*N*3),k=new Float32Array(N*N*4),I=new Uint32Array((N-1)*(N-1)*6);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,x=(i-H)*G.cell,y=(j-H)*G.cell;V.set([x,net[q],-y],q*3);k.set(S.kinds(x,y),q*4)}let n=0;for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i;I.set([a,a+1,a+N,a+N+1,a+N,a+1],n);n+=6}
 // cut the net into tiles, so the ones behind him are skipped
 const all=new T.BufferAttribute(V,3),kk=new T.BufferAttribute(k,4),g=new T.BufferGeometry();g.setAttribute('position',all);g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();const tiles=o.tiles||6,step=Math.ceil((N-1)/tiles);for(let tj=0;tj<tiles;tj++)for(let ti=0;ti<tiles;ti++){const ix=[];for(let j=tj*step;j<Math.min(N-1,(tj+1)*step);j++)for(let i=ti*step;i<Math.min(N-1,(ti+1)*step);i++){const a=j*N+i;ix.push(a,a+1,a+N,a+N+1,a+N,a+1)}if(!ix.length)continue;const e=new T.BufferGeometry();e.setAttribute('position',all);e.setAttribute('normal',g.attributes.normal);e.setAttribute('kind',kk);e.setIndex(new T.BufferAttribute(new Uint32Array(ix),1));const c0=((ti+.5)*step-H)*G.cell,c1=((tj+.5)*step-H)*G.cell;e.boundingSphere=new T.Sphere(new T.Vector3(c0,ground(clamp(c0,-H*G.cell,H*G.cell),clamp(c1,-H*G.cell,H*G.cell)),-c1),step*G.cell*.95+4);add(new T.Mesh(e,mat))}
 // rings of bigger and bigger triangles, all the way to the horizon
 const big=S.far||G.hills,edge=H*G.cell,M=o.rings||46,A=o.spokes||140,v=[],kf=[],ix=[],r=i=>edge*.94+1.1*i+Math.pow(i/M,3)*(o.reach||1500);for(let i=0;i<=M;i++)for(let j=0;j<A;j++){const a=(j+(i%2)*.5)/A*6.28319,q=r(i),x=q*Math.cos(a),y=q*Math.sin(a),in_=Math.max(Math.abs(x),Math.abs(y));v.push(x,big(x,y)-.6*ss(edge+3,edge-2,in_),-y);kf.push(...S.kinds(x,y))}for(let i=0;i<M;i++)for(let j=0;j<A;j++){const a=i*A+j,b=i*A+(j+1)%A,p=a+A,q=(i+1)*A+(j+1)%A;i%2?ix.push(a,p,q,a,q,b):ix.push(a,p,b,b,p,q)}
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(v,3));f.setAttribute('kind',new T.Float32BufferAttribute(kf,4));f.setIndex(ix);f.computeVertexNormals();const far=new T.Mesh(f,mat);far.frustumCulled=false;add(far)}
const add=L.add=(m,moves=true)=>{P.scene.add(m);if(moves)slide.push(m);return m};

// ---------- Water ----------
// a small picture of how deep it is everywhere tells the water where to be clear, where to be dark and where to foam
let depth=null;const SPAN=o.span||G.half*G.cell,LOW=-6,TALL=8;function depthMap(){const n=256,b=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=((i+.5)/n*2-1)*SPAN,y=((j+.5)/n*2-1)*SPAN,q=clamp((ground(x,y)-LOW)/TALL,0,1)*255,k=(j*n+i)*4;b[k]=Math.floor(q);b[k+1]=Math.floor((q%1)*255);b[k+3]=255}const t=new T.DataTexture(b,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return depth=t}
function buildWater(){if(level<-999)return;const w=o.water||{},g=new T.BufferGeometry(),v=[],ix=[],M=34,A=72;for(let i=0;i<=M;i++)for(let j=0;j<A;j++){const r=i?.9*Math.pow(i,1.35)+Math.pow(i/M,5)*2600:0,a=(j+(i%2)*.5)/A*6.28319;v.push(r*Math.cos(a),0,r*Math.sin(a))}for(let i=0;i<M;i++)for(let j=0;j<A;j++){const a=i*A+j,b=i*A+(j+1)%A,p=a+A,q=(i+1)*A+(j+1)%A;i%2?ix.push(a,q,p,a,b,q):ix.push(a,b,p,b,q,p)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);
 const m=L.waterMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,extensions:{derivatives:true},uniforms:{...U,org,dep:{value:depth},span:{value:SPAN},level:{value:level},clear:{value:col(w.clear||'#7fd0c4')},deep:{value:col(w.deep||'#1f6f8c')},skyC:L.skyC={value:col('#bfe6ff')},surf:{value:w.surf||0},k:{value:w.k||.9},calm:{value:w.calm||0}},
  vertexShader:'uniform vec2 org;varying vec3 vP;varying vec2 w;varying float vD;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;w=vec2(vP.x+org.x,org.y-vP.z);vec4 p=viewMatrix*vec4(vP,1.);vD=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform vec3 sun,amb,fog,clear,deep,skyC;uniform float fogD,time,span,level,surf,k,calm;uniform sampler2D dep;varying vec3 vP;varying vec2 w;varying float vD;${NOISE}${LIGHT}
void main(){vec2 u=w/span*.5+.5;vec4 t=texture2D(dep,clamp(u,.002,.998));float g=t.r*${TALL.toFixed(1)}+(${LOW.toFixed(1)}),sw=surf*${w.where||'1.'}*(.16*sin(time*.55+ns(w*.05)*5.)+.05*sin(time*1.3+w.y*.2)),d=level+sw-g;if(d<0.)discard;
float far=smoothstep(8.,120.,vD),c1=ns(w*.9+time*vec2(.30,.22)),c2=ns(w*2.3-time*vec2(.42,.3)),c3=ns(w*6.+time*.8);vec2 b=vec2(c1-ns(w*.9+vec2(.4,0.)+time*vec2(.30,.22)),c1-ns(w*.9+vec2(0.,.4)+time*vec2(.30,.22)))+.45*vec2(c2-ns(w*2.3+vec2(.4,0.)-time*vec2(.42,.3)),c2-ns(w*2.3+vec2(0.,.4)-time*vec2(.42,.3)));
vec3 n=normalize(vec3(b.x*(1.-.7*calm),1.,-b.y*(1.-.7*calm))*vec3(mix(.55,.10,far),1.,mix(.55,.10,far))),v=normalize(cameraPosition-vP);bool under=cameraPosition.y<vP.y;if(under)n=-n;float f=pow(1.-max(dot(n,v),0.),4.);
vec3 e=mix(clear,deep,1.-exp(-d*k));e*=lamp(amb);vec3 sk=skyC;e=mix(e,sk,clamp(f*.85+.05,0.,.85));vec3 h=normalize(sun+v);e+=lamp(amb)*vec3(1.,.95,.8)*(pow(max(dot(n,h),0.),220.)*.9+pow(max(dot(n,h),0.),40.)*.10);
float a=mix(${(w.thin??.30).toFixed(2)},${(w.thick??.97).toFixed(2)},1.-exp(-d*k*1.7));a=max(a,f*.9);float edge=smoothstep(.10+.06*c3,.0,d);float fo=edge*${(w.edge??.5).toFixed(2)};
if(surf>.01){float z=d*1.15-time*.55+ns(w*.11)*2.2,s=fract(z),ww=${w.where||'1.'},br=ww*smoothstep(.0,.06,s)*smoothstep(.34,.06,s)*smoothstep(1.9,.25,d)*smoothstep(.02,.12,d);fo=max(fo,br*smoothstep(.30,.62,c2*.5+c3*.5+br*.35)*surf);}
e=mix(e,vec3(1.)*lamp(amb),fo);a=max(a,fo);if(under){a=mix(.35,.9,f);e=mix(e,sk,.35);}
gl_FragColor=vec4(mix(e,fog,1.-exp(-pow(vD/fogD,2.))),a);}`});const e=new T.Mesh(g,m);e.position.y=level;e.frustumCulled=false;e.renderOrder=3;P.scene.add(e);L.water=e}

// ---------- Things made of wood, leaves, stone and clay ----------
// sway: leaves move in the wind. leaf: ragged leafy edges. comb: cut into leaflets (palms and ferns). see: turns see-through when it stands between him and the camera
const chalk=L.chalk=(f={})=>new T.ShaderMaterial({extensions:{derivatives:true},vertexColors:true,side:f.comb||f.two?T.DoubleSide:T.FrontSide,defines:{...(f.flat?{FLAT:1}:{}),...(f.sway?{SWAY:f.sway.toFixed(3)}:{}),...(f.leaf?{LEAF:f.leaf.toFixed(2)}:{}),...(f.comb?{COMB:1}:{}),...(f.see?{SEE:1}:{}),...(f.tintLeaf?{TINTLEAF:1}:{}),...(f.gloss?{GLOSS:f.gloss.toFixed(2)}:{})},uniforms:{...U,org,focus,hole,...(f.u||{})},
 vertexShader:`uniform float time;uniform vec2 org;varying vec3 vC,vN,vP,vL;varying float vD,vO2;varying vec2 vQ;
#ifdef COMB
attribute vec2 comb;
#endif
void main(){vC=color;vec4 p=vec4(position,1.);vec3 n=normal;vL=position;vQ=vec2(0.);vO2=0.;
#ifdef TINTLEAF
vO2=color.r>color.b+.05?0.:1.;
#endif
#ifdef COMB
vQ=comb;
#endif
#ifdef USE_INSTANCING_COLOR
#ifdef TINTLEAF
vC*=color.r>color.b+.05?vec3(1.):instanceColor;
#else
vC*=instanceColor;
#endif
#endif
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=modelMatrix*p;
#ifdef SWAY
{vec2 w=vec2(p.x+org.x,org.y-p.z);float a=SWAY*(sin(time*1.15+w.x*.35+w.y*.27)+.45*sin(time*2.7+w.x*1.3-w.y*.9)),b=position.y*position.y;p.x+=a*b;p.z+=a*b*.6;}
#endif
vP=p.xyz;vN=mat3(modelMatrix)*n;p=viewMatrix*p;vD=-p.z;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform vec3 sun,amb,fog,focus;uniform float fogD,hole;varying vec3 vC,vN,vP,vL;varying float vD,vO2;varying vec2 vQ;${LIGHT}float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec3 n=normalize(vN),v=cameraPosition-vP;float vl=length(v);v/=vl;
#ifdef SEE
{vec3 a=focus-cameraPosition;float l=length(a);a/=l;float t=dot(-v,a)*vl,r=length(-v*vl-a*t),q=h3(floor(vec3(gl_FragCoord.xy,1.)));float cut=t<l*.93?smoothstep(hole*mix(.55,1.,t/l)*.75,hole*mix(.55,1.,t/l)*1.25,r):1.;cut=min(cut,smoothstep(.5,1.4,vl));if(q>cut)discard;}
#endif
#ifdef COMB
if(vQ.x>.001){float e=fwidth(vQ.x*vQ.y)*0.+.0,s=abs(fract(vQ.x*13.+abs(vQ.y)*.9)-.5)*2.;if(abs(vQ.y)>.10&&s<.30+.45*abs(vQ.y))discard;}
if(dot(n,v)<0.)n=-n;
#endif
#ifdef FLAT
n=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(n,v)<0.)n=-n;
#endif
vec3 c=vC;
#ifdef LEAF
float nr=smoothstep(60.,9.,vD);if(vC.g>vC.r+.01||vO2>.5){vec3 a=abs(n);vec2 u=(a.y>.62?vL.xz:a.x>a.z?vL.zy:vL.xy)*LEAF;float nv=dot(n,v),k=0.,h=.5;for(int i=0;i<2;i++){vec2 g=u*(1.+.37*float(i))+float(i)*vec2(3.7,1.9),id=floor(g);float q=h3(vec3(id,float(i)*7.+2.)),t=q*6.283;vec2 d=fract(g)-.5-(vec2(h3(vec3(id,5.)),h3(vec3(id,9.)))-.5)*.35;d=vec2(d.x*cos(t)+d.y*sin(t),d.y*cos(t)-d.x*sin(t));float e=smoothstep(.50,.40,length(d*vec2(1.,1.9)));if(e>k){k=e;h=q;}}
if(nv<.34&&k<.5&&nv<.10+.24*nr+.1)discard;c*=mix(1.,mix(.62,.88+.36*h,k),nr);c=mix(c,c*vec3(1.20,1.14,.70),step(.70,h)*k*.6*nr);n=normalize(n+(vec3(h,h3(vec3(h*91.,2.,3.)),h3(vec3(h*37.,4.,1.)))-.5)*.5*nr*k);}
else{float q=h3(floor(vec3(vL.x*9.,vL.y*2.2,vL.z*9.)));c*=mix(1.,.86+.26*q,nr);}
#endif
float l=dot(n,sun)*.72+n.y*.28;c*=mix(vec3(.56,.64,.80),vec3(1.05,1.03,.98),smoothstep(-.4,.6,l));
#ifdef LEAF
c+=vC*vec3(.30,.34,.05)*pow(max(dot(-v,sun),0.),3.)*.6;
#endif
#ifdef GLOSS
c+=pow(max(dot(n,normalize(sun+v)),0.),60.)*GLOSS;
#endif
c*=lamp(amb);gl_FragColor=vec4(mix(c,fog,1.-exp(-pow(vD/fogD,2.))),1.);}`});
const thing=L.thing=(g,f)=>new T.Mesh(g,chalk(f));
// a lump with smooth sides. kids of these make bushes, leaves and boulders
L.lump=(r,x,y,z,c,{sx=1,sy=1,sz=1,d=2,rough=.14,seed=1,low=null}={})=>{const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,n=g.attributes.normal,C=new Float32Array(p.count*3),a=typeof c==='string'?col(c):c,b=low?col(low):a.clone().multiplyScalar(.62);for(let i=0;i<p.count;i++){v1.fromBufferAttribute(p,i).normalize();const q=1+rough*2*(bumps(v1.x*2.1+seed*3.7+v1.z,v1.y*2.1+seed*1.3-v1.z*1.7)-.5);n.setXYZ(i,v1.x/sx,v1.y/sy,v1.z/sz);v2.fromBufferAttribute(n,i).normalize();n.setXYZ(i,v2.x,v2.y,v2.z);p.setXYZ(i,x+v1.x*q*r*sx,y+v1.y*q*r*sy,z+v1.z*q*r*sz);const t=ss(-.9,.6,v1.y);C.set([mix(b.r,a.r,t),mix(b.g,a.g,t),mix(b.b,a.b,t)],i*3)}g.setAttribute('color',new T.BufferAttribute(C,3));g.deleteAttribute('uv');return g};
// a bendy round branch through points [x,y,z,r]
L.limb=(l,c,n=7,low)=>{const P0=[],N0=[],C0=[],I0=[],a=typeof c==='string'?col(c):c,b=low?col(low):a,m=l.length;for(let i=0;i<m;i++){const p=l[i],q=l[Math.min(m-1,i+1)],o0=l[Math.max(0,i-1)];v1.set(q[0]-o0[0],q[1]-o0[1],q[2]-o0[2]).normalize();v2.set(0,0,1);if(Math.abs(v1.z)>.9)v2.set(1,0,0);v2.cross(v1).normalize();v3.copy(v1).cross(v2);for(let j=0;j<=n;j++){const t=j/n*6.28319,c1=Math.cos(t),s1=Math.sin(t),nx=v2.x*c1+v3.x*s1,ny=v2.y*c1+v3.y*s1,nz=v2.z*c1+v3.z*s1,r=p[3]*(1+.10*Math.sin(j*2.4+i));P0.push(p[0]+nx*r,p[1]+ny*r,p[2]+nz*r);N0.push(nx,ny,nz);const k=clamp(.82+.30*hash(i*3+j%n,m),0,1.1),t2=i/(m-1);C0.push(mix(b.r,a.r,t2)*k,mix(b.g,a.g,t2)*k,mix(b.b,a.b,t2)*k)}}for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const q=i*(n+1)+j;I0.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P0,3));g.setAttribute('normal',new T.Float32BufferAttribute(N0,3));g.setAttribute('color',new T.Float32BufferAttribute(C0,3));g.setIndex(I0);return g.toNonIndexed()};
// a long leaf that bends over: a palm leaf or a fern. comb is where to cut the leaflets
L.frond=({long=2,wide=.5,up=.9,drop=1.4,turn=0,x=0,y=0,z=0,c='#4f9a3a',low='#2f6a2a',n=7,fold=.35})=>{const A=[],N=[],C=[],Q=[],a=col(c),b=col(low),pt=(i,s)=>{const t=i/n,r=long*Math.sin(t*1.25)/Math.sin(1.25)*.95,h=up*t*1.6-drop*t*t*1.35,w=wide*Math.sin(Math.PI*Math.pow(t*.94+.03,.75))*s;return[Math.cos(turn)*r-Math.sin(turn)*w+x,h-Math.abs(w)*fold+y,Math.sin(turn)*r+Math.cos(turn)*w+z,t,s]};const tri=(...l)=>{v1.set(l[1][0]-l[0][0],l[1][1]-l[0][1],l[1][2]-l[0][2]);v2.set(l[2][0]-l[0][0],l[2][1]-l[0][1],l[2][2]-l[0][2]);v1.cross(v2).normalize();if(v1.y<0)v1.negate();for(const q of l){A.push(q[0],q[1],q[2]);N.push(v1.x,v1.y,v1.z);Q.push(q[3]+.002,q[4]);const k=.35+.65*q[3];C.push(mix(b.r,a.r,k),mix(b.g,a.g,k),mix(b.b,a.b,k))}};for(let i=0;i<n;i++)for(const s of[1,-1]){const p=pt(i,0),q=pt(i+1,0),r=pt(i,s),u=pt(i+1,s);tri(p,q,u);tri(p,u,r)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('comb',new T.Float32BufferAttribute(Q,2));return g};
// a handful of grass blades
L.tuft=({n=7,h=.5,w=.03,r=.12,c='#8fae4a',low='#5c7a35',lean=.35,seed=1})=>{const A=[],N=[],C=[],a=col(c),b=col(low),z=dice(seed);for(let i=0;i<n;i++){const t=i/n*6.283+z(),q=r*Math.sqrt(z()),x=Math.cos(t)*q,y=Math.sin(t)*q,H=h*(.6+.55*z()),l=lean*(.5+z()),dx=Math.cos(t)*l*H,dy=Math.sin(t)*l*H,px=-Math.sin(t)*w,py=Math.cos(t)*w;const p=[[x-px,0,y-py,0],[x+px,0,y+py,0],[x+dx*.4+px*.7,H*.6,y+dy*.4+py*.7,.6],[x+dx*.4-px*.7,H*.6,y+dy*.4-py*.7,.6],[x+dx,H,y+dy,1]];for(const k of[0,1,2,0,2,3,3,2,4]){const e=p[k];A.push(e[0],e[1],e[2]);N.push(Math.cos(t)*.35,.93,Math.sin(t)*.35);C.push(mix(b.r,a.r,e[3]),mix(b.g,a.g,e[3]),mix(b.b,a.b,e[3]))}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
// joins pieces that all have the same parts
L.pack=l=>{l=l.map(g=>g.index?g.toNonIndexed():g);const g=new T.BufferGeometry();for(const k of['position','normal','color','comb']){if(!l.some(q=>q.attributes[k]))continue;const s=k==='comb'?2:3,n=l.reduce((a,q)=>a+q.attributes.position.count,0),A=new Float32Array(n*s);let at=0;for(const q of l){if(q.attributes[k])A.set(q.attributes[k].array,at);at+=q.attributes.position.count*s}g.setAttribute(k,new T.BufferAttribute(A,s))}return g};

// ---------- Many of the same plant ----------
// list: {x,y,h,s,z?,lean?}. looks: [{geo, mat, to}] from near to far. Only the ones he can see are drawn
L.plant=(list,looks,{r=2,up=0,sink=.03,tilted=false,tint=null}={})=>{const F={list,r,n:0};const place=(q,i)=>{const s=q.s||1;q.gz=q.z??ground(q.x,q.y)-sink*s;if(tilted){slope(q.x,q.y,v2,.4);q1.setFromUnitVectors(UP,v2);q2.setFromAxisAngle(UP,-(q.h||0)*D);q1.multiply(q2)}else q1.setFromEuler(e1.set(q.lean||0,-(q.h||0)*D,0,'YXZ'));m4.compose(v1.set(q.x,q.gz,-q.y),q1,v3.set(s*(q.w||1),s*(q.tall||1),s*(q.w||1)));q.m=q.m||new Float32Array(16);m4.toArray(q.m);if(tint)q.c=tint(q,i)};list.forEach(place);F.place=q=>place(q,0);
 F.looks=looks.map(k=>{const e=new T.InstancedMesh(k.geo,k.mat,Math.max(1,Math.min(list.length,k.max||list.length)));e.frustumCulled=false;e.to=k.to||1e9;e.renderOrder=k.order||0;if(tint)e.setColorAt(0,col('#ffffff'));add(e);return e});flora.push(F);return F};
const cd=new T.Vector3();function showPlants(p){P.cam.getWorldDirection(cd);const c=P.cam.position,cx=c.x+p.x,cz=c.z-p.y,wide=Math.cos(Math.atan(Math.tan(P.cam.fov*D/2)*Math.hypot(1,P.cam.aspect)))-.03;for(const F of flora){for(const e of F.looks)e.k=0;for(const q of F.list){if(q.gone)continue;const dx=q.x-cx,dz=-q.y-cz,dy=q.gz+F.r*.5*(q.s||1)-c.y,R0=F.r*(q.s||1),d=Math.hypot(dx,dy,dz);if(d>R0*1.4){const f=(dx*cd.x+dy*cd.y+dz*cd.z)/d;if(f<wide-R0/d*1.1)continue}for(const e of F.looks)if(d<e.to){if(e.k>=e.instanceMatrix.count)break;e.instanceMatrix.array.set(q.m,e.k*16);if(q.c)e.setColorAt(e.k,q.c);e.k++;break}}for(const e of F.looks){e.count=e.k;e.visible=e.k>0;e.instanceMatrix.needsUpdate=true;if(e.instanceColor)e.instanceColor.needsUpdate=true}}}

// ---------- Splashes, dust, rings and footprints ----------
const NB=o.bits||260,NR=26,NP=o.prints||360;let bits,rings,prints;function buildBits(){bits=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),chalk({gloss:.35}),NB);{const g=bits.geometry,c=new Float32Array(g.attributes.position.count*3).fill(1),n=g.attributes.normal;for(let i=0;i<n.count;i++){v1.fromBufferAttribute(g.attributes.position,i).normalize();n.setXYZ(i,v1.x,v1.y,v1.z)}g.setAttribute('color',new T.BufferAttribute(c,3))}bits.frustumCulled=false;bits.setColorAt(0,col('#ffffff'));bits.i=0;bits.l=Array.from({length:NB},()=>({t:9,L:1}));P.scene.add(bits);
 const quad=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),flat=(n,fs,order)=>{const g=quad.clone();g.setAttribute('k',new T.InstancedBufferAttribute(new Float32Array(n*4),4));const e=new T.InstancedMesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...U},vertexShader:'attribute vec4 k;varying vec2 u;varying vec4 q;varying float vD;void main(){u=vec2(position.x,-position.z);q=k;vec4 p=viewMatrix*(modelMatrix*(instanceMatrix*vec4(position,1.)));vD=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:`uniform vec3 amb,fog;uniform float fogD;varying vec2 u;varying vec4 q;varying float vD;void main(){${fs}}`}),n);e.frustumCulled=false;e.renderOrder=order;e.i=0;e.l=Array(n).fill(null);P.scene.add(e);return e};
 rings=flat(NR,'float r=length(u);if(r>1.)discard;float a=smoothstep(.16,.03,abs(r-.82))*q.a;if(a<.02)discard;gl_FragColor=vec4(q.rgb,a);',4);prints=flat(NP,`float a=${o.foot||'smoothstep(1.,.55,length(u))'};a*=q.a*exp(-vD*.02);if(a<.02)discard;gl_FragColor=vec4(q.rgb*amb,a);`,1);slide.push(prints)}
const lay=L.lay=(m,x,y,h,sx,sy,up=.02,z)=>{if(z===undefined){slope(x,y,v2);q1.setFromUnitVectors(UP,v2)}else{v2.set(0,1,0);q1.identity()}q2.setFromAxisAngle(UP,-h*D);q1.multiply(q2);return m.compose(v1.set(x,z??ground(x,y),-y).addScaledVector(v2,up),q1,v3.set(sx,1,sy))};
const cc=new T.Color();
// one drop, crumb or puff. g: how fast it falls. stop: where it lands
L.bit=q=>{const b=bits.l[bits.i];b.t=0;b.vx=b.vy=b.vz=0;b.g=9;b.L=.9;b.s=.05;b.c='#ffffff';b.z=0;b.air=0;b.dies=0;Object.assign(b,q);b.C=b.C||new T.Color();b.C.copy(typeof b.c==='string'?col(b.c):b.c);bits.i=(bits.i+1)%NB};
L.burst=(x,y,z,n,q={})=>{const w=q.wide??.5,v=q.v??1.4,up=q.up??2;for(let i=0;i<n;i++){const a=Math.random()*6.283,k=Math.sqrt(Math.random());L.bit({...q,x:x+Math.cos(a)*w*k,y:y+Math.sin(a)*w*k,z:z+(q.tall||0)*Math.random(),vx:Math.cos(a)*v*(.3+k)+(q.vx||0),vy:Math.sin(a)*v*(.3+k)+(q.vy||0),vz:up*(.4+Math.random()),s:(q.s||.05)*(.5+Math.random()),c:q.cs?q.cs[i%q.cs.length]:q.c||'#ffffff'})}};
L.ring=(x,y,s=1,c='#ffffff',a=.8,T0=1.1,z)=>{rings.l[rings.i]={x,y,s,c:col(c),a,L:T0,t:0,z};rings.i=(rings.i+1)%NR};
L.print=(x,y,h,sx,sy=sx,c=o.printC||'#3c3026',a=.5)=>{const i=prints.i,k=prints.geometry.attributes.k,q=col(c);prints.i=(i+1)%NP;prints.setMatrixAt(i,lay(m4,x,y,h,sx,sy,.015));k.array.set([q.r,q.g,q.b,a],i*4);prints.instanceMatrix.needsUpdate=k.needsUpdate=true};
function moveBits(p,dt){const k=rings.geometry.attributes.k;rings.l.forEach((q,i)=>{if(q&&(q.t+=dt)<q.L){const u=q.t/q.L,s=q.s*(.10+.95*u);lay(m4,q.x,q.y,0,s,s,.05,q.z);m4.elements[12]-=p.x;m4.elements[14]+=p.y;rings.setMatrixAt(i,m4);k.array.set([q.c.r,q.c.g,q.c.b,q.a*(1-u)*Math.min(1,q.t*9)],i*4)}else{rings.setMatrixAt(i,m4.makeScale(0,0,0));k.array[i*4+3]=0}});rings.instanceMatrix.needsUpdate=k.needsUpdate=true;
 let any=0;bits.l.forEach((q,i)=>{q.t+=dt;if(q.t<q.L){any=1;const f=Math.exp(-dt*q.air);q.vx*=f;q.vy*=f;q.vz=(q.vz-q.g*dt)*(q.air?f:1);q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const g=Math.max(ground(q.x,q.y),q.wet===false?-99:level);if(q.z<g+q.s*.5&&q.vz<0&&q.g>0){if(q.dies){if(g===level&&Math.random()<.25)L.ring(q.x,q.y,.35,'#ffffff',.5,.6,level);q.t=q.L}q.z=g+q.s*.4;q.vx=q.vy=q.vz=0;q.g=0}const s=q.s*Math.min(1,(q.L-q.t)*5)*(q.grow?1+q.grow*q.t:1);m4.makeScale(s,s,s).setPosition(q.x-p.x,q.z,-(q.y-p.y));bits.setColorAt(i,q.C)}else m4.makeScale(0,0,0);bits.setMatrixAt(i,m4)});bits.visible=!!any;bits.instanceMatrix.needsUpdate=true;bits.instanceColor.needsUpdate=true}

// ---------- Soft shadows ----------
const NS=o.shades||26;let shades;const casts=[];function buildShades(){shades=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{amb:U.amb,k:{value:.46}},vertexShader:'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*viewMatrix*(modelMatrix*(instanceMatrix*vec4(position,1.)));}',fragmentShader:'varying vec2 u;uniform vec3 amb;uniform float k;void main(){float r=length(u);if(r>1.)discard;gl_FragColor=vec4(vec3(.09,.10,.20)*amb,k*smoothstep(1.,.25,r));}'}),NS);shades.frustumCulled=false;shades.renderOrder=2;P.scene.add(shades)}
// a shadow for an animal: tall is his height, half his half length, wide his half width, air how high he is
L.cast=(a,tall,half,wide,air=0,z)=>{if(casts.length<NS)casts.push([a.x,a.y,a.h,tall,half,wide,air,z])};
function dropShades(p){const l=U.sun.value,h=Math.atan2(-l.x,l.z)/D,q=clamp(l.y/Math.hypot(l.x,l.z),.45,4),c=Math.sin(h*D),n=Math.cos(h*D);for(let i=0;i<NS;i++){const s=casts[i];if(!s){shades.setMatrixAt(i,m5.makeScale(0,0,0));continue}const[x,y,ah,tall,half,wide,air,z]=s,far=(tall*.42+air)/q,al=Math.abs(Math.cos((ah-h)*D)),b=Math.min(tall/q,tall*1.6)*.42,sx=x+c*far,sy=y+n*far,fade=1/(1+air*.12);lay(m4,sx,sy,h,mix(half,wide,al)*1.05*fade,(mix(wide,half,al)+b)*fade,.03,z);m4.elements[12]-=p.x;m4.elements[14]+=p.y;shades.setMatrixAt(i,m4)}shades.instanceMatrix.needsUpdate=true;shades.material.uniforms.k.value=.46*(1-(W.dark||0)*.6);casts.length=0}

// ---------- Animals ----------
L.one=(id,q={})=>{const m=W.smooth.make(id);if(!m)throw new Error('no '+id);P.scene.add(m.root);if(m.shade)m.shade.visible=false;return{m,d:{move:'walk',act:'headup',...(q.d||{})},st:'idle',ph:Math.random()*9,k:{},e:{},i:3,big:1,x:0,y:0,h:0,t:1,v:0,...q,d:{move:'walk',act:'headup',...(q.d||{})}}};
// a new skin for one animal: adds code just before the light falls on it. The color is c, and vO is the place on his body
L.coat=(a,head,body,u={})=>{const m0=a.m.lods[0].material,m=new T.ShaderMaterial({uniforms:{...m0.uniforms,...u},vertexShader:m0.vertexShader.replace('varying vec3 vN,vP,vB;','varying vec3 vN,vP,vB,vO;').replace('void main(){','void main(){vO=position;'),fragmentShader:m0.fragmentShader.replace('varying vec3 vN,vP,vB;','varying vec3 vN,vP,vB,vO;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}'+head).replace('vec3 a=pow(amb,',body+'vec3 a=pow(amb,'),extensions:{derivatives:true}});m.defaultAttributeValues=m0.defaultAttributeValues;a.m.lods.forEach(l=>l.material=m);return m};
L.ease=(a,n,v,dt,r=6)=>a.e[n]=a.e[n]===undefined?v:a.e[n]+(v-a.e[n])*Math.min(1,dt*r);
L.pose=(a,dt,s)=>{a.ph+=dt;a.t-=dt;W.smooth.pose(a,dt,.13,s)};
// puts him on the ground, leaning with the hill. air: how high he jumps. pitch: nose up. mid: the height he turns around
L.stand=(a,p,{air=0,pitch=0,roll=0,mid=.5,z,lean=1}={})=>{const g=z??ground(a.x,a.y),k=a.big,w=Math.min(1,Math.abs(pitch)*2+Math.abs(air)*3),tl=z===undefined?G.tilt(a.x,a.y,a.h,mid*k)*lean*(1-w):0,r=a.m.root;r.scale.setScalar(k);r.quaternion.setFromEuler(e1.set(tl+pitch,-a.h*D,roll,'YXZ'));v1.set(0,mid*k,0).applyQuaternion(r.quaternion);r.position.set(a.x-p.x-v1.x,g+mid*k*Math.cos(tl)+air-v1.y,-(a.y-p.y)-v1.z);if(a.m.shade)a.m.shade.visible=false};
L.bone=(a,n)=>a.m.bones[a.m.m.ix[n]];
// where a spot on his body is in the world right now: out gets x, y and z (up)
L.spot=(a,n,x=0,y=0,z=0,out={})=>{const b=L.bone(a,n);b.updateWorldMatrix(true,false);v1.set(x,y,z).applyMatrix4(b.matrixWorld);out.x=v1.x+me.x;out.y=me.y-v1.z;out.z=v1.y;return out};
// a chain of bones (a trunk or a neck) bends until its tip touches a place. w: how much, 0 to 1. tip: where the end is, next to the last bone
const cj=new T.Vector3(),ce=new T.Vector3(),ct=new T.Vector3(),cq=new T.Quaternion(),pq=new T.Quaternion(),ca=new T.Vector3();
L.reach=(a,names,tip,spot,w=1,{loops=7,max=.45,most=2.2}={})=>{if(w<.002)return 0;const b=names.map(n=>L.bone(a,n)),was=b.map(q=>q.quaternion.clone()),end=b[b.length-1];b[0].parent.updateWorldMatrix(true,false);const refresh=i=>{for(let j=i;j<b.length;j++){b[j].updateMatrix();b[j].matrixWorld.multiplyMatrices(b[j].parent.matrixWorld,b[j].matrix)}};refresh(0);ct.set(spot.x-me.x,spot.z,-(spot.y-me.y));let d=9;for(let k=0;k<loops;k++){for(let i=b.length-1;i>=0;i--){cj.setFromMatrixPosition(b[i].matrixWorld);ce.set(...tip).applyMatrix4(end.matrixWorld).sub(cj);ca.copy(ct).sub(cj);const l1=ce.length(),l2=ca.length();if(l1<1e-4||l2<1e-4)continue;ce.divideScalar(l1);ca.divideScalar(l2);let an=Math.acos(clamp(ce.dot(ca),-1,1));if(an<1e-3)continue;an=Math.min(an,max);ce.cross(ca).normalize();if(ce.lengthSq()<.5)continue;b[i].parent.getWorldQuaternion(pq);cq.copy(pq).invert();ce.applyQuaternion(cq);q2.setFromAxisAngle(ce,an);b[i].quaternion.premultiply(q2);const off=2*Math.acos(clamp(Math.abs(b[i].quaternion.w),0,1));if(off>most/2)b[i].quaternion.slerp(q1.identity(),1-most/2/off);refresh(i)}d=ce.set(...tip).applyMatrix4(end.matrixWorld).distanceTo(ct);if(d<.02)break}if(w<1)b.forEach((q,i)=>q.quaternion.copy(was[i].slerp(q.quaternion,w)));refresh(0);return d};
// a new print where each foot comes down
L.track=(a,size,c,alpha=.5,far=0,f0=null)=>{const M=a.m,l=M.m.legs;if(a.v<.12)return;const u0=a.u=a.u||[];l.forEach((q,i)=>{const u=((f0??M.ph)+q.phase+1)%1;if(u0[i]!==undefined&&u<u0[i]-.4){const side=M.m.bones[q.b[0]][2][0]*a.big,c1=R.ahead(a,(-q.ball[1]+.05+far)*a.big,side);if(ground(c1.x,c1.y)>level+.02)L.print(c1.x,c1.y,a.h,size[0]||size,size[1]||size,c,alpha);else L.ring(c1.x,c1.y,(size[0]||size)*2.6,'#ffffff',.6,.9,level);if(o.step)o.step(a,c1)}u0[i]=u})};

// ---------- The camera ----------
// the game says what it wants with o.view(p,w): d how far, e how high (angle), a how far around, ly look this high, f look this far ahead, fov, base which way, fast how quickly
L.cam={yaw:0,pitch:0,snap:true,h:0,a:0};const eye=new T.Vector3(),look=new T.Vector3();
function camera(p,dt,w){const C=L.cam,cam=P.cam,asp=P.res.x/P.res.y,tall=asp<.9,small=P.G.domElement.clientHeight<460;if(C.snap)C.h=p.h;const q={d:6,e:.2,a:0,ly:1.5,f:1,fov:50,base:null,fast:3.2,lift:null,follow:1.5,...o.view(p,w,C)};if(q.base===null&&Math.abs(p.v)>.1)C.h=norm(C.h+clamp(wrap(p.h-C.h)*q.follow,-60,60)*(Math.abs(wrap(p.h-C.a))<150?1:.25)*dt);if(q.base!==null&&q.keep!==false)C.h=C.snap?q.base:norm(C.h+wrap(q.base-C.h)*Math.min(1,dt*2.5));let d=q.d*(tall?1.34:1);
 const tA=(q.base??C.h)+q.a+C.yaw,k=C.snap?1:1-Math.exp(-dt*q.fast);C.a=C.snap?norm(tA):norm(C.a+wrap(tA-C.a)*k);const mv=(n,v,r=k)=>C[n]=C.snap?v:C[n]+(v-C[n])*r,quick=C.snap?1:1-Math.exp(-dt*7);mv('d',d);mv('e',clamp(q.e+C.pitch,q.low??.02,1.35));mv('ly',q.ly);mv('f',q.f);mv('fov',q.fov+(tall?12:0));mv('gz',q.lift??ground(p.x,p.y)+(p.air||0)*.6,C.snap?1:1-Math.exp(-dt*(q.track||6)));mv('hx',q.at?q.at.x-p.x:Math.sin(p.h*D)*C.f,quick);mv('hy',q.at?q.at.y-p.y:Math.cos(p.h*D)*C.f,quick);C.snap=false;
 const A=C.a*D;look.set(C.hx,C.gz+C.ly,-C.hy);eye.set(look.x-Math.sin(A)*Math.cos(C.e)*C.d,look.y+Math.sin(C.e)*C.d,look.z+Math.cos(A)*Math.cos(C.e)*C.d);if(q.free!==true){const over=o.over||.35;let g=-1e4;for(const u of[.5,.75,1]){const x=mix(look.x,eye.x,u),z=mix(look.z,eye.z,u);g=Math.max(g,Math.max(ground(p.x+x,p.y-z),q.dive?-1e4:level)+over)}if(eye.y<g)eye.y=mix(eye.y,g,1)}
 if(q.shake)eye.add(v1.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(q.shake));cam.up.set(0,1,0);if(q.roll){v1.copy(look).sub(eye).normalize();cam.up.applyAxisAngle(v1,q.roll)}cam.position.copy(eye);cam.lookAt(look);cam.fov=C.fov;const u=tall?.05:small?.04:.06;cam.setViewOffset(P.res.x,P.res.y,0,u*P.res.y,P.res.x,P.res.y);cam.updateProjectionMatrix();focus.value.set(0,C.gz+C.ly*.8,0);hole.value=q.hole??o.hole??1.2}

// ---------- Putting it together ----------
L.init=async()=>{K=W.kit;P=W.parts();({col,paint,join}=K);U=P.U;W.layout([]);P=W.parts();for(const k of['boat','streaks','wake','wedge','rain','birds','pod','whale','sea'])P[k].visible=false;W.lamp.visible=false;W.show.aurora=!!o.aurora;Object.assign(L,{K,P,U,col,paint,join,T});buildLand();buildWater();buildBits();buildShades();if(o.build)o.build(L);P.cam.near=o.near||.12;P.cam.far=o.farthest||5000;L.time=U.time};
L.load=async()=>{await Promise.all(o.animals.map(W.smooth.load));o.cast(L)};
L.reset=()=>{const k=prints.geometry.attributes.k;k.array.fill(0);for(let i=0;i<NP;i++)prints.setMatrixAt(i,m4.makeScale(0,0,0));k.needsUpdate=prints.instanceMatrix.needsUpdate=true;prints.i=0;bits.l.forEach(q=>q.t=9);rings.l.fill(null);if(o.reset)o.reset(L)};
L.draw=(p,s,dt,w)=>{P.size();U.time.value+=dt;const t=U.time.value;me.x=p.x;me.y=p.y;s.x=p.x;s.y=p.y;org.value.set(p.x,p.y);P.light(s,dt);if(o.air)U.fogD.value=typeof o.air==='function'?o.air(p,w):o.air;L.skyC.value&&L.skyC.value.copy(U.fog.value);for(const m of slide)m.position.set(-p.x,0,p.y);if(P.clouds.mat){const a=U.amb.value;P.clouds.mat.uniforms.tint.value.setRGB(.3+.7*a.r,.3+.7*a.g,.3+.7*a.b)}
 o.move(p,w,dt,s,t,L);dropShades(p);camera(p,dt,w);if(o.late)o.late(p,w,dt,t,L);showPlants(p);moveBits(p,dt);P.G.render(P.scene,P.cam)};
L.skyC={value:null};L.shades=()=>shades;L.lift=(x,y,z)=>W.project(x-me.x,z,-(y-me.y));L.project=L.lift;L.info=()=>P.G.info.render;L.slope=slope;L.flora=flora;return L};
})();
