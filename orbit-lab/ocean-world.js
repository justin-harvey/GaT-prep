// Ocean Lab pictures: the sea, the sky, the boat and the islands, in the same comic style as Orbit Lab.
// East is +x, up is +y, north is -z. The boat always sits at the middle and the world slides past her.
(()=>{
'use strict';
const T=THREE,S=SEA,{R}=S,W=window.SEAWORLD={},V3=(x,y,z)=>new T.Vector3(x,y,z),col=c=>new T.Color().setStyle(c,T.LinearSRGBColorSpace),mix=S.mix,clamp=S.clamp;
T.ColorManagement.enabled=false;
let G,scene,cam,boat,sky,sea,starsP,lines,land,clouds,streaks,wake,wedge,rain,birds,pod,whale,sunL,hemi,hero=null,res=new T.Vector2(1,1),still=matchMedia('(prefers-reduced-motion: reduce)');
const U={sun:{value:V3(.4,.8,.3)},amb:{value:col('#ffffff')},fog:{value:col('#cfeeff')},fogD:{value:2600},res:{value:res},time:{value:0}};
W.snow={value:0}; // 1 when snow lies on the roofs (Portland in winter)
W.view={yaw:.55,pitch:.3,dist:19,mode:'chase'};W.show={nogo:false,wind:true,dipper:false};
const rnd=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,((s^s>>>13)>>>0)/4294967296);

// ---------- Comic materials ----------
const FOG='c=mix(c,fog,1.-exp(-pow(vD/fogD,2.)));';
function toon(o={}){return new T.ShaderMaterial({uniforms:{...U,tint:{value:col(o.color||'#ffffff')},glow:{value:o.glow||0},...(o.snow?{snow:W.snow}:{})},vertexColors:!!o.vc,side:o.side||T.FrontSide,transparent:!!o.alpha,defines:{...(o.flat?{FLAT:1}:{}),...(o.snow?{SNOW:1}:{}),...(o.sail?{SAIL:1}:{}),...(o.alpha?{ALPHA:o.alpha.toFixed(2)}:{})},
 vertexShader:`varying vec3 vN,vP,vC;varying float vD;void main(){vC=vec3(1.);
#ifdef USE_COLOR
vC=color;
#endif
vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
p=modelMatrix*p;vP=p.xyz;vN=mat3(modelMatrix)*n;p=viewMatrix*p;vD=-p.z;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform vec3 tint,sun,amb,fog;uniform float fogD,glow;varying vec3 vN,vP,vC;varying float vD;
#ifdef SNOW
uniform float snow;
#endif
void main(){vec3 n=normalize(vN);
#ifdef FLAT
n=normalize(cross(dFdx(vP),dFdy(vP)));
#endif
if(!gl_FrontFacing)n=-n;float l=dot(n,sun)*.75+n.y*.25;float b=l>.42?1.:l>.08?.84:l>-.2?.66:.52;vec3 c=tint*vC;
#ifdef SNOW
c=mix(c,vec3(.95,.975,1.),snow*step(.62,n.y)*step(1.2,vP.y));
#endif
#ifdef SAIL
vec2 g=abs(fract(vC.xy*vec2(5.,9.))-.5);float e=step(.44,max(g.x,g.y));c=mix(vec3(1.,.97,.88),vec3(1.,.80,.42),e);if(vC.z>.5)c=vC.y<.13?vec3(.90,.22,.27):vec3(1.,.97,.9);b=mix(b,1.,.55);
#endif
c=mix(c*mix(vec3(.62,.6,.95),vec3(1.),smoothstep(.5,.9,b))*(b*.5+.5)*amb,c,glow);${FOG}
#ifdef ALPHA
gl_FragColor=vec4(c,ALPHA);
#else
gl_FragColor=vec4(c,1.);
#endif
}`})}
const mat=toon;
const ink=(px=2.2,max=.12)=>new T.ShaderMaterial({side:T.BackSide,uniforms:{...U,px:{value:px},mx:{value:max}},vertexShader:`uniform vec2 res;uniform float px,mx;varying float vD;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=modelViewMatrix*p;n=normalize(normalMatrix*n);float w=min(mx,px*-p.z/(projectionMatrix[1][1]*res.y*.5));p.xyz+=n*w;vD=-p.z;gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 fog,amb;uniform float fogD;varying float vD;void main(){vec3 c=vec3(.075,.05,.17);${FOG}gl_FragColor=vec4(c,1.);}`});
function soft(g){g=g.index?g.toNonIndexed():g.clone();const p=g.attributes.position,m={},n=p.count,N=new Float32Array(n*3),a=V3(),b=V3(),c=V3(),key=i=>`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c).normalize();if(!isFinite(b.x)||b.lengthSq()<.5)continue;for(let k=0;k<3;k++){const q=key(i+k),z=m[q]||(m[q]=V3());z.add(b)}}for(let i=0;i<n;i++){const z=m[key(i)];if(z){a.copy(z).normalize();N.set([a.x,a.y,a.z],i*3)}}g.setAttribute('normal',new T.BufferAttribute(N,3));return g}
const paint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),p=g.attributes.position,k=typeof c==='string'?col(c):null;for(let i=0;i<n;i++){const j=i-i%3,q=k||c((p.getX(j)+p.getX(j+1)+p.getX(j+2))/3,(p.getY(j)+p.getY(j+1)+p.getY(j+2))/3,(p.getZ(j)+p.getZ(j+1)+p.getZ(j+2))/3);a.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
function join(list){let n=0;for(const g of list)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;for(const g of list){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);C.set(g.attributes.color.array,o);o+=g.attributes.position.array.length}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));return g}
const box=(w,h,d,x,y,z,c)=>paint(new T.BoxGeometry(w,h,d).translate(x,y,z),c),cyl=(a,b,h,x,y,z,c,n=10)=>paint(new T.CylinderGeometry(a,b,h,n).translate(x,y,z),c),ball=(r,x,y,z,c,n=1)=>paint(new T.IcosahedronGeometry(r,n).translate(x,y,z),c);
let mV,mF,mI,mGlow;
const toy=(g,o={})=>{const q=new T.Group();q.add(new T.Mesh(g,o.flat?mF:mV));if(o.ink!==0)q.add(new T.Mesh(soft(g),mI));return q};

// ---------- The sea ----------
// four wind waves and two long swells. The same numbers move the picture and the boat.
const waves=[0,1,2,3,4,5].map(()=>({A:0,k:[0,0],L:20,w:1,ph:0})),SPREAD=[0,24,-31,58],NW=6,LEN=[1,.62,.41,.23],AMP=[.5,.27,.16,.09];
let rough=0,wdir=null;
function setWaves(s,dt,dx,dy){ // dx, dy: how far the boat moved
 const kn=s.tw?s.tw.kn:s.wind.kn,goal=S.chop(kn,s.mode==='bay');rough+=(goal-rough)*Math.min(1,dt*(s.warp>8?1.5:.35));const to=S.norm((s.tw?s.tw.from:s.wind.from)+180);if(wdir===null)wdir=to;wdir+=S.wrap(to-wdir)*Math.min(1,dt*.25);
 const L0=11+rough*17;waves.slice(0,4).forEach((w,i)=>{const L=L0*LEN[i],k=2*Math.PI/L,a=(wdir+SPREAD[i])*R;w.L=L;w.A=rough*AMP[i];w.k=[Math.sin(a)*k,Math.cos(a)*k];w.w=Math.sqrt(9.81*k)*.8;w.ph=(w.ph+w.k[0]*dx+w.k[1]*dy-w.w*dt)%(2*Math.PI)});
 // the swell: at normal speed the boat's physics keeps the big one's phase, so the picture and the push agree
 const q=s.sea||{H:0,to:to,L:60};[[1,0,1],[.3,27,.61]].forEach(([a,turn,l],i)=>{const w=waves[4+i],L=q.L*l,k=2*Math.PI/L,d=(q.to+turn)*R;w.L=L;w.A=(w.A||0)+(q.H/2*a-(w.A||0))*Math.min(1,dt*1.2);w.k=[Math.sin(d)*k,Math.cos(d)*k];w.w=Math.sqrt(9.81*k);if(!i&&s.warp<=8&&s.sp!==undefined&&dt>0)w.ph=s.sp;else{w.ph=(w.ph+w.k[0]*dx+w.k[1]*dy-w.w*dt)%(2*Math.PI);if(!i)s.sp=w.ph}});
}
const crest=()=>rough+waves[4].A; // how high the crests reach
const height=(e,n)=>{let y=0;for(const w of waves)y+=w.A*Math.sin(w.k[0]*e+w.k[1]*n+w.ph);return y};W.height=height;
function buildSea(){
 const RINGS=92,SEG=132,p=[0,0,0],ix=[];for(let i=1;i<=RINGS;i++){const r=.9*i*(1+Math.pow(i/27,3.05)*1.2);for(let j=0;j<SEG;j++){const a=(j+(i%2)*.5)/SEG*2*Math.PI;p.push(r*Math.cos(a),0,r*Math.sin(a))}}
 for(let j=0;j<SEG;j++)ix.push(0,1+(j+1)%SEG,1+j);for(let i=0;i<RINGS-1;i++)for(let j=0;j<SEG;j++){const a=1+i*SEG+j,b=1+i*SEG+(j+1)%SEG,c=a+SEG,d=1+(i+1)*SEG+(j+1)%SEG;ix.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
 sea=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,wv:{value:waves.map(()=>new T.Vector4())},rough:{value:.2},isl:{value:Array.from({length:7},()=>new T.Vector4(0,0,-1,0))},org:{value:new T.Vector2()},deep:{value:col('#0a5fb4')},cap:{value:0},shelf:{value:null},shelfAt:{value:new T.Vector4(0,0,1,0)}},
 vertexShader:`uniform vec4 wv[6];varying vec3 vP;varying float vD,vH;void main(){vec3 p=position;float r=length(p.xz),k=1.-smoothstep(260.,900.,r);vec2 q=vec2(p.x,-p.z);float h=0.;vec2 s=vec2(0.);for(int i=0;i<4;i++){float a=dot(wv[i].xy,q)+wv[i].z;h+=wv[i].w*sin(a);s-=normalize(wv[i].xy+1e-6)*wv[i].w*cos(a)*-.45;}h*=k;float k2=1.-smoothstep(420.,1300.,r);for(int i=4;i<6;i++)h+=wv[i].w*sin(dot(wv[i].xy,q)+wv[i].z)*k2;p.y=h;p.x-=s.x*k*.8;p.z+=s.y*k*.8;p.y-=r*r*4e-7;vH=h;vP=p;vec4 v=viewMatrix*vec4(p,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform sampler2D shelf;uniform vec4 shelfAt;uniform vec4 wv[6];uniform vec4 isl[7];uniform vec2 org;uniform vec3 sun,amb,fog,deep;uniform float fogD,rough,time,cap;varying vec3 vP;varying float vD,vH;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
void main(){vec2 q=vec2(vP.x,-vP.z),w=q+org;vec2 g=vec2(0.);for(int i=0;i<6;i++)g+=wv[i].xy*wv[i].w*cos(dot(wv[i].xy,q)+wv[i].z);
float near=1.-smoothstep(60.,420.,vD);vec2 wd=normalize(wv[0].xy+1e-6),cr=vec2(-wd.y,wd.x);vec2 u=vec2(dot(w,wd),dot(w,cr));
float r1=ns(vec2(u.x*.9-time*1.1,u.y*.28)),r2=ns(vec2(u.x*.33-time*.5+7.,u.y*.11+3.));
vec3 n=normalize(vec3(-g.x*1.1-(r1-.5)*.35*near,1.,g.y*1.1+(r2-.5)*.22*near));vec3 v=normalize(cameraPosition-vP);
float f=dot(n,v);float tilt=dot(n,normalize(vec3(sun.x,.25,sun.z)));
vec3 c=deep;float k=vH/(rough*.75+.12)+(r2-.5)*.9;c=mix(c,vec3(.10,.50,.86),step(-.12,k));c=mix(c,vec3(.20,.66,.94),step(.42,k)*.85);
c=mix(c,vec3(.42,.83,.98),step(.74,r1+max(0.,k)*.12)*near*.75);
float sh=0.,sf=0.;for(int i=0;i<7;i++){if(isl[i].z<0.)continue;float d=length(q-isl[i].xy)-isl[i].z;float a=atan(q.y-isl[i].y,q.x-isl[i].x);d+=(ns(vec2(a*4.+isl[i].z,2.))-.5)*isl[i].z*.12;sh=max(sh,1.-smoothstep(0.,isl[i].w,d));float ring=fract(d*.12+time*.16);sf=max(sf,step(d,17.)*step(-3.,d)*step(.80,ring+ns(w*.35)*.28));}
if(shelfAt.w>.5){vec2 t=(w-shelfAt.xy)/shelfAt.z+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float d=texture2D(shelf,t).r*255.-64.;sh=max(sh,1.-smoothstep(0.,34.,d+(ns(w*.05)-.5)*16.));float ring=fract(d*.14+time*.16);sf=max(sf,step(d,8.)*step(-3.,d)*step(.80,ring+ns(w*.35)*.28));}}
c=mix(c,vec3(.36,.90,.86),step(.30,sh+(r2-.5)*.2)*.8);c=mix(c,vec3(.68,.97,.88),step(.72,sh+(r2-.5)*.15)*.8);
vec2 gs=vec2(0.);for(int i=4;i<6;i++)gs+=wv[i].xy*wv[i].w*cos(dot(wv[i].xy,q)+wv[i].z);
float face=dot(gs,normalize(sun.xz*vec2(1.,-1.)+1e-4))*-4.2+vH*.035;face=clamp(floor(face*4.+.5)/4.,-1.,1.);c=mix(c,c*vec3(.45,.55,.80),max(0.,-face)*.75);c=mix(c,c*vec3(1.05,1.2,1.12)+vec3(.05,.09,.07),max(0.,face)*.75);
float foam=step(1.-cap*.55,ns(vec2(u.x*.55-time*.35,u.y*.13))*.55+smoothstep(.5,1.25,vH/(rough*.75+.12))*.55)*step(.3,cap*3.);c=mix(c,vec3(1.),clamp(max(foam,sf)*.92,0.,1.));
vec3 h=normalize(v+sun);float sp=pow(max(dot(n,h),0.),220.);float spk=step(.32,sp+(r1-.5)*.25)*smoothstep(-.02,.08,sun.y);c*=amb;c=mix(c,vec3(1.,.97,.82)*max(amb,vec3(.55)),spk*.9);
c=mix(c,fog,(1.-exp(-pow(vD/fogD,2.))));gl_FragColor=vec4(c,1.);}`}));sea.frustumCulled=false;scene.add(sea);
}

// ---------- The sky ----------
// right ascension in hours and declination in degrees of real bright stars. Polaris is drawn exactly at the pole (really it is 0.7 degrees away).
const POLE=[0,90,5.4],DIPPER=[[11.06,61.75],[11.03,56.38],[11.9,53.69],[12.26,57.03],[12.9,55.96],[13.4,54.93],[13.79,49.31]],
 MORE=[[.15,59.15],[.675,56.54],[.945,60.72],[1.43,60.24],[1.906,63.67],[5.92,7.41,5],[5.24,-8.2,5],[5.42,6.35],[5.53,-.3],[5.6,-1.2],[5.68,-1.94],[5.8,-9.67],[6.75,-16.72,6],[7.65,5.22,5],[14.26,19.18,5.5],[18.62,38.78,5.5],[20.69,45.28,4.6],[19.85,8.87,5],[5.28,46,5.4],[4.6,16.51,5],[10.14,11.97,4.6],[13.42,-11.16,5],[16.49,-26.43,5],[22.96,-29.62,4.6],[6.4,-52.7,5.8],[12.44,-63.1,5],[12.52,-57.11],[12.8,-59.69],[12.25,-58.75],[14.66,-60.83,5.6],[14.06,-60.37,5],[7.58,31.89],[7.76,28.03,4.6],[14.85,74.16],[15.35,71.83],[15.73,77.79,3],[16.77,82.04,3],[17.54,86.59,3],[16.29,75.76,3]];
const eq=([ra,de])=>[Math.cos(de*R)*Math.cos(ra*15*R),Math.cos(de*R)*Math.sin(ra*15*R),Math.sin(de*R)];
const lst=s=>(S.norm(s.t/S.DAY*360*1.00274+(s.mode==='bay'?0:s.lon)+(s.sky0||60)))*R;
const skyM=new T.Matrix3();
function starFrame(s){const L=lst(s),p=(s.mode==='bay'?s.lat||17:s.lat)*R,c=Math.cos(L),d=Math.sin(L),sp=Math.sin(p),cp=Math.cos(p);
 // rows: east, up, south
 skyM.set(-d,c,0, cp*c,cp*d,sp, sp*c,sp*d,-cp)}
W.star=(s,e)=>{starFrame(s);const v=V3(...eq(e)).applyMatrix3(skyM);return v};
W.POLE=POLE;W.DIPPER=DIPPER;
function sunAt(s){const lat=(s.mode==='bay'?s.lat||17:s.lat)*R,h=((s.t+(s.mode==='bay'?0:s.lon*240))/3600%24+24)%24,H=(h-12)*15*R;return{h,v:V3(-Math.sin(H),Math.cos(lat)*Math.cos(H),Math.sin(lat)*Math.cos(H)).normalize()}}
W.sunAt=sunAt;
function buildSky(){
 sky=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({side:T.BackSide,depthTest:false,depthWrite:false,uniforms:{hi:{value:col('#2f8df0')},lo:{value:col('#cfeeff')},warm:{value:0},sun:U.sun,sunC:{value:col('#fff2a8')},real:{value:V3(0,1,0)},moon:{value:V3(0,-1,0)},gray:{value:0},au:{value:0},tm:U.time},vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*500.,1.);gl_Position=p.xyww;}`,
 fragmentShader:`uniform vec3 hi,lo,real,moon,sunC;uniform float warm,gray,au,tm;varying vec3 d;void main(){vec3 n=normalize(d);float y=max(0.,n.y);float b=pow(y,.55);b=floor(b*9.+.5)/9.*.5+b*.5;vec3 c=mix(lo,hi,b);float a=max(0.,dot(normalize(n*vec3(1.,.6,1.)),normalize(real*vec3(1.,.6,1.))));c=mix(c,vec3(1.,.52,.25),warm*pow(a,5.)*(1.-b)*.9);
float s=dot(n,real);c=mix(c,sunC,(smoothstep(.9925,.993,s)*.35+smoothstep(.9972,.9976,s))*(1.-gray));float m=dot(n,moon);c=mix(c,vec3(.98,.97,.9),smoothstep(.9985,.9987,m)*(1.-gray));if(au>.01){float an=atan(n.x,-n.z);float w=sin(an*3.+tm*.12)*.09+sin(an*7.-tm*.2)*.04;float e=n.y-.22-w,q=smoothstep(0.,.03,e)*exp(-max(0.,e)*6.5);q*=.55+.45*sin(an*38.+sin(an*9.+tm*.3)*4.);q*=smoothstep(2.5,1.1,abs(an));c+=mix(vec3(.15,.95,.55),vec3(.55,.25,.85),smoothstep(.05,.4,e))*q*au*.75;}gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 const r=rnd(5),pos=[],size=[];for(const a of[POLE,...DIPPER.map(a=>[...a,4.8]),...MORE]){pos.push(...eq(a));size.push(a[2]||4)}for(let i=0;i<900;i++){const z=r()*2-1,a=r()*6.283,q=Math.sqrt(1-z*z);pos.push(q*Math.cos(a),q*Math.sin(a),z);size.push(1.1+r()*r()*1.9)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('sz',new T.Float32BufferAttribute(size,1));
 const vs=`uniform mat3 m;`;starsP=new T.Points(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{m:{value:skyM},a:{value:0},dpr:{value:1}},vertexShader:vs+`attribute float sz;uniform float dpr;varying float b;void main(){vec3 p=m*position;b=sz*step(0.,p.y+.01);vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*p*500.,1.);gl_Position=q.xyww;gl_PointSize=sz*dpr*1.25;}`,fragmentShader:`uniform float a;varying float b;void main(){if(b<=0.)discard;vec2 p=abs(gl_PointCoord-.5)*2.;if(b>4.5?p.x+p.y+3.*p.x*p.y>1.:length(p)>1.)discard;gl_FragColor=vec4(1.,.97,.86,a);}`}));starsP.frustumCulled=false;starsP.renderOrder=-9;scene.add(starsP);
 const lp=[];for(let i=0;i<6;i++)lp.push(...eq(DIPPER[i]),...eq(DIPPER[i+1]));lp.push(...eq(DIPPER[3]),...eq(DIPPER[0]));lp.push(...eq(DIPPER[1]),...eq(POLE));const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lp,3));
 lines=new T.LineSegments(lg,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{m:{value:skyM},a:{value:0}},vertexShader:vs+`varying float y;void main(){vec3 p=m*position;y=p.y;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*p*500.,1.);gl_Position=q.xyww;}`,fragmentShader:`uniform float a;varying float y;void main(){if(y<0.)discard;gl_FragColor=vec4(1.,.85,.3,a);}`}));lines.frustumCulled=false;lines.renderOrder=-8;scene.add(lines);
}
const KEYS=[ // sun height, top of the sky, horizon, light on things, how orange
 [-.3,'#0b0b3a','#1d2a6b','#5560a8',0],[-.1,'#1a1a5e','#574a9c','#7a74bd',.5],[0,'#3d56b8','#ffb07a','#e0a59c',1],[.14,'#3f8fe8','#ffe0b8','#ffe7cf',.7],[.4,'#2b86ee','#cdeeff','#ffffff',0],[1,'#1f7fec','#d6f2ff','#ffffff',0]].map(k=>[k[0],col(k[1]),col(k[2]),col(k[3]),k[4]]);
const cA=new T.Color(),cB=new T.Color(),GR=col('#8d9bb5'),FG=col('#dfe8ee');let shown=null;
function light(s,dt){
 const q=sunAt(s),sv=q.v;if(!shown)shown=sv.clone();if(s.warp>600&&still.matches){shown.set(.35,.75,.5).normalize()}else shown.lerp(sv,Math.min(1,dt*(s.warp>8?9:4))).normalize();
 const y=shown.y;let i=0;while(i<KEYS.length-2&&KEYS[i+1][0]<y)i++;const a=KEYS[i],b=KEYS[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),u=sky.material.uniforms;
 const kn=s.tw?s.tw.kn:0,gray=clamp((kn-22)/12,0,1)*.85,f=s.fog||0;W.gray=gray;
 u.hi.value.copy(a[1]).lerp(b[1],t);u.lo.value.copy(a[2]).lerp(b[2],t);U.amb.value.copy(a[3]).lerp(b[3],t);u.warm.value=mix(a[4],b[4],t)*(1-gray)*(1-f);const lum=U.amb.value.g;
 u.hi.value.lerp(cA.copy(GR).multiplyScalar(lum*.72),gray).lerp(cA.copy(FG).multiplyScalar(lum),f);u.lo.value.lerp(cA.copy(GR).multiplyScalar(lum*1.12),gray).lerp(cA.copy(FG).multiplyScalar(lum),f);U.amb.value.lerp(cB.setRGB(.72*lum,.76*lum,.86*lum),gray*.8);
 U.fog.value.copy(u.lo.value);U.fogD.value=f?mix(2600,115,f):mix(2600,900,gray);u.gray.value=Math.max(gray*.9,f);u.real.value.copy(shown);u.moon.value.set(-shown.x,-shown.y*.8+.1,-shown.z).normalize();
 U.sun.value.copy(y>-.02?shown:u.moon.value);if(U.sun.value.y<.18){U.sun.value.y=.18;U.sun.value.normalize()}
 starFrame(s);const dark=clamp((-y-.02)*7,0,1)*(1-gray)*(1-f);starsP.material.uniforms.a.value=dark;lines.material.uniforms.a.value=W.show.dipper?dark*.8:0;W.dark=dark;u.au.value=W.show.aurora?dark:0;
 sunL.position.copy(U.sun.value).multiplyScalar(30);sunL.color.copy(U.amb.value);sunL.intensity=2.1*Math.max(.35,lum);hemi.intensity=1.5*Math.max(.4,lum);sea.material.uniforms.cap.value=clamp((kn-11)/14,0,1)*.55;
}

// ---------- The boat ----------
const HULL=[[-4.7,.03,1.5,-.05],[-4,.5,1.38,-.32],[-3,.95,1.25,-.55],[-1.6,1.34,1.12,-.72],[0,1.52,1.05,-.78],[1.8,1.48,1.05,-.72],[3.2,1.28,1.1,-.52],[4.3,1.02,1.18,-.18]]; // along, half width, deck height, keel
function hull(){const pos=[],ring=HULL.map(([z,b,y,k])=>{const a=[];for(let i=0;i<=8;i++){const t=i/8;a.push([b*Math.pow(t,.52),k+(y-k)*Math.pow(t,1.5),z])}return[...a.slice().reverse().map(p=>[-p[0],p[1],p[2]]),...a.slice(1)]});
 const q=(a,b,c,d)=>pos.push(...a,...c,...b,...b,...c,...d);for(let i=0;i<ring.length-1;i++)for(let j=0;j<ring[0].length-1;j++)q(ring[i][j],ring[i+1][j],ring[i][j+1],ring[i+1][j+1]);
 const e=ring[ring.length-1];for(let j=1;j<e.length-1;j++)pos.push(...e[0],...e[j],...e[j+1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
 const red=col('#e63946'),wh=col('#ffffff'),bl=col('#22408f');const top=z=>{let i=0;while(i<HULL.length-2&&HULL[i+1][0]<z)i++;const a=HULL[i],b=HULL[i+1];return mix(a[2],b[2],clamp((z-a[0])/(b[0]-a[0]),0,1))};
 const hg=paint(g,(x,y,z)=>y<.1?bl:y>top(z)-.27?wh:red);
 const d=[];for(let i=0;i<HULL.length-1;i++){const a=HULL[i],b=HULL[i+1],A=[-a[1]*.97,a[2]-.04,a[0]],B=[a[1]*.97,a[2]-.04,a[0]],C=[-b[1]*.97,b[2]-.04,b[0]],D=[b[1]*.97,b[2]-.04,b[0]];d.push(...A,...C,...B,...B,...C,...D)}const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(d,3));dg.computeVertexNormals();return[hg,paint(dg,'#f3d9a4')]}
const cloth=(nu,nv,c)=>{const g=new T.BufferGeometry(),ix=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(new Float32Array((nu+1)*(nv+1)*3),3));const cc=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const k=c(i/nu,j/nv);cc.push(k.r,k.g,k.b)}g.setAttribute('color',new T.Float32BufferAttribute(cc,3));return g};
const NU=12,NV=16;
function buildBoat(){
 boat=new T.Group();const body=W.body=new T.Group();boat.add(body);boat.rotation.order='YXZ';const[hg,dg]=hull(),wood='#b5703a',cream='#fff6df';
 const cabin=[box(1.7,.62,2.5,0,1.4,-.75,cream),box(1.86,.12,2.7,0,1.75,-.75,'#2F80ED'),...[-1.5,-.75,0].flatMap(z=>[-1,1].map(k=>paint(new T.CylinderGeometry(.19,.19,.06,14).rotateZ(Math.PI/2).translate(k*.86,1.44,z),'#7fd8ff'))),box(.7,.5,.08,0,1.38,.52,wood)];
 const bits=[box(.42,.28,2.4,-.95,1.12,2.2,wood),box(.42,.28,2.4,.95,1.12,2.2,wood),cyl(.095,.13,10.6,0,6.3,-1.9,'#c98b4e',10),paint(new T.CylinderGeometry(.05,.05,.7,8).rotateX(Math.PI/2).translate(0,1.62,-4.7),'#c98b4e'),box(.12,.95,1.7,0,-1.05,.2,'#22408f'),box(.2,.2,1.9,0,-1.55,.2,'#22408f'),...[-1,1].map(k=>paint(new T.TorusGeometry(.26,.085,8,16).rotateY(Math.PI/2).translate(k*1.26,1.2,3.4),(x,y,z)=>Math.floor(Math.atan2(y-1.2,z-3.4)/.785+8)%2?col('#ffffff'):col('#ff7a1f')))];
 body.add(toy(join([hg]),{}),new T.Mesh(dg,mV),toy(join(cabin),{flat:1}),toy(join(bits),{}));
 const rud=W.rud=new T.Group();rud.position.set(0,.4,4.35);rud.add(toy(join([box(.09,1.5,.55,0,-.15,.25,'#22408f'),paint(new T.CylinderGeometry(.045,.05,1.7,8).rotateX(Math.PI/2).translate(0,1.02,-.8),wood)])));body.add(rud);
 const boom=W.boomG=new T.Group();boom.position.set(0,2.35,-1.78);boom.add(toy(paint(new T.CylinderGeometry(.07,.07,5.1,8).rotateX(Math.PI/2).translate(0,0,2.5),'#c98b4e')));body.add(boom);
 // a sail with waffle squares, for Captain Waffle
 const ms=mat({vc:1,side:T.DoubleSide,sail:1});W.main=cloth(NU,NV,(u,v)=>({r:u,g:v,b:0}));W.jib=cloth(NU,NV,(u,v)=>({r:u,g:v,b:1}));
 const m=new T.Mesh(W.main,ms),j=new T.Mesh(W.jib,ms);m.frustumCulled=j.frustumCulled=false;boom.add(m);body.add(j);W.sailM=[m,j];
 const edge=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(((NU+NV)*2+1)*3),3));const l=new T.Line(g,new T.LineBasicMaterial({color:0x130d2b}));l.frustumCulled=false;return l};W.e1=edge();W.e2=edge();boom.add(W.e1);body.add(W.e2);
 const wire=new T.BufferGeometry();wire.setAttribute('position',new T.Float32BufferAttribute([0,11.5,-1.9,0,1.55,-4.95, 0,11.5,-1.9,0,1.3,4.3, 0,9,-1.9,-1.45,1.1,-1.4, 0,9,-1.9,1.45,1.1,-1.4],3));body.add(W.wire=new T.LineSegments(wire,new T.LineBasicMaterial({color:0x130d2b})));
 const flag=W.flag=new T.Group();flag.position.set(0,11.7,-1.9);const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([0,.3,0,0,-.3,0,0,0,1.9],3));fg.setAttribute('color',new T.Float32BufferAttribute([.9,.22,.27,.9,.22,.27,1,.5,.2],3));fg.computeVertexNormals();flag.add(new T.Mesh(fg,mat({vc:1,side:T.DoubleSide,glow:.4})));body.add(flag);
 const lamp=W.lamp=new T.Mesh(new T.IcosahedronGeometry(.14,1),new T.MeshBasicMaterial({color:0xfff3a8}));lamp.position.set(0,11.75,-1.9);body.add(lamp);
 scene.add(boat);
}
const ring=(g,l)=>{const p=g.attributes.position.array,q=l.geometry.attributes.position.array,w=NU+1;let o=0;const put=k=>{q[o++]=p[k*3];q[o++]=p[k*3+1];q[o++]=p[k*3+2]};for(let i=0;i<=NU;i++)put(i);for(let j=1;j<=NV;j++)put(j*w+NU);for(let i=NU-1;i>=0;i--)put(NV*w+i);for(let j=NV-1;j>=0;j--)put(j*w);l.geometry.attributes.position.needsUpdate=true};
let tm=0;
W.sails=sails;function sails(s,dt){
 tm+=dt*(1.2+(s.aws||0)*.16);const boom=(s.boom||0),sg=Math.sign(boom)||-(s.side||1),up=s.up,H=9*up*[1,.8,.6][s.reef],full=clamp((s.at||0)/14,0,1)*(1-(s.luff||0)),flap=(s.luff||0)*clamp((s.aws||0)/5,.25,1.4)*(still.matches?.3:1);
 W.boomG.rotation.y=boom*R+(flap?Math.sin(tm*7)*.035*flap:0);
 const p=W.main.attributes.position.array;let o=0;for(let j=0;j<=NV;j++){const v=j/NV,c=4.75*Math.pow(1-v,.82)+.12;for(let i=0;i<=NU;i++){const u=i/NU,b=Math.sin(Math.PI*Math.pow(u,.72));p[o++]=sg*b*c*.17*full*(.45+.55*Math.sin(Math.PI*(v*.75+.2)))+flap*Math.sin(u*7-tm*11+v*4)*u*.42*(1-v*.5);p[o++]=.1+v*H+.0*u;p[o++]=.08+u*c+v*.02}}W.main.attributes.position.needsUpdate=true;W.main.computeVertexNormals();ring(W.main,W.e1);
 const q=W.jib.attributes.position.array,tk=[0,1.7,-4.95],top=[0,1.7+7.4*clamp(up,0.02,1)*[1,.85,.6][s.reef],-4.95+2.45*clamp(up,0,1)*[1,.85,.6][s.reef]],an=(boom*.72+sg*7)*R,L=3.35,cl=[Math.sin(an)*L,2.05,-4.95+Math.cos(an)*L];o=0;
 for(let j=0;j<=NV;j++){const v=j/NV;for(let i=0;i<=NU;i++){const u=i/NU,k=(1-v)*u,b=Math.sin(Math.PI*u)*(1-v)*full*.62*sg+flap*Math.sin(u*6-tm*12+v*5)*u*(1-v)*.4;for(let n=0;n<3;n++)q[o++]=tk[n]*(1-v)*(1-u)+top[n]*(v)+cl[n]*k+(n===0?b*Math.cos(an):n===2?-b*Math.sin(an):0)}}W.jib.attributes.position.needsUpdate=true;W.jib.computeVertexNormals();ring(W.jib,W.e2);
 const vis=up>.03,bow=W.view.mode==='deck';W.sailM[0].visible=W.e1.visible=vis;W.sailM[1].visible=W.e2.visible=vis&&!bow;W.wire.visible=!bow;
 W.flag.rotation.y=(180-(s.awa||0))*R+Math.PI+(still.matches?0:Math.sin(tm*4)*.08);W.rud.rotation.y=(s.rudNow||0)*-.6;
}

// the small boat, for quiet rivers and lagoons. While he rows, the sailboat waits where he left it.
let skiff=null;const seat=V3(-.62,2.0,2.75);
function buildSkiff(){skiff=new T.Group();skiff.rotation.order='YXZ';const b=skiff.b=new T.Group();skiff.add(b);const P=[[-1.75,.05,.62],[-1.35,.42,.5],[-.5,.66,.42],[.5,.68,.4],[1.3,.6,.42],[1.62,.52,.46]],o=[],inn=[];
 for(let i=0;i<P.length-1;i++){const[z,w,h]=P[i],[y,v,k]=P[i+1];for(const e of[-1,1]){const A=[e*w,h,z],B=[e*v,k,y],C=[e*w*.55,-.16,z*.9],D=[e*v*.55,-.16,y*.9];(e>0?[A,C,B,B,C,D]:[A,B,C,B,D,C]).forEach(q=>o.push(...q));(e>0?[A,B,C,B,D,C]:[A,C,B,B,C,D]).forEach(q=>inn.push(q[0]*.9,q[1]-.02,q[2]*.96))}const A=[-w*.55,-.16,z*.9],B=[w*.55,-.16,z*.9],C=[-v*.55,-.16,y*.9],D=[v*.55,-.16,y*.9];[A,B,C,B,D,C].forEach(q=>o.push(...q));[A,C,B,B,C,D].forEach(q=>inn.push(q[0]*.9,q[1]+.1,q[2]))}
 {const[z,w,h]=P[P.length-1],A=[-w,h,z],B=[w,h,z],C=[-w*.55,-.16,z*.9],D=[w*.55,-.16,z*.9];[A,C,B,B,C,D].forEach(q=>o.push(...q));[A,B,C,B,D,C].forEach(q=>inn.push(q[0]*.9,q[1],q[2]*.97))}
 const geo=(p,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return paint(g,c)};b.add(toy(geo(o,(x,y)=>y>.3?col('#ffffff'):col('#2F80ED'))),new T.Mesh(geo(inn,'#e8c48a'),mV),toy(join([box(1.15,.07,.3,0,.32,.35,'#b5703a'),box(.95,.07,.28,0,.32,-.75,'#b5703a')])));
 skiff.oars=[-1,1].map(k=>{const g=new T.Group();g.position.set(k*.68,.5,-.05);g.add(toy(join([paint(new T.CylinderGeometry(.035,.035,2.1,6).rotateZ(Math.PI/2).translate(k*.75,0,0),'#c98b4e'),box(.5,.05,.2,k*1.95,0,0,'#ffd93d')])));b.add(g);return g});skiff.visible=false;scene.add(skiff)}
let stroke=0;W.rowing=s=>!!s.row;
function smallBoat(s,dt){const on=!!s.row;if(on&&!skiff)buildSkiff();if(!skiff)return;if(skiff.visible!==on){skiff.visible=on;W.flag.visible=true;if(hero){(on?skiff.b:W.body).add(hero.object);if(on)hero.object.position.set(0,.93,.42);else hero.object.position.copy(seat);hero.object.rotation.y=on?Math.PI:Math.PI*.86}}
 if(!on){boat.position.x=boat.position.z=0;return}
 const m=s.moor||s,e=m.x-s.x,n=m.y-s.y,hy=height(e,n);boat.position.set(e,boat.position.y+(hy-.12-boat.position.y)*Math.min(1,dt*5),-n);boat.rotation.y=-m.h*R;
 const h=s.h*R,f=[Math.sin(h),Math.cos(h)],r=[f[1],-f[0]],a=height(f[0]*1.4,f[1]*1.4),b=height(-f[0]*1.4,-f[1]*1.4),c=height(r[0]*.6,r[1]*.6),d=height(-r[0]*.6,-r[1]*.6),k=Math.min(1,dt*8);skiff.position.y+=((a+b+c+d)/4+.12-skiff.position.y)*k;skiff.rotation.y=-h;skiff.rotation.x+=(Math.atan2(a-b,2.8)*.8-skiff.rotation.x)*k;skiff.rotation.z+=(Math.atan2(c-d,1.2)*.35-skiff.rotation.z)*k;
 const go=clamp(s.u/1.6,0,1);stroke+=dt*(1.2+s.u*1.35)*(go>.08?1:0);skiff.oars.forEach((g,i)=>{const q=i?1:-1,t=stroke+(Math.abs(s.yaw||0)>12&&Math.sign(s.yaw)===q?Math.PI*.4:0);g.rotation.y=q*Math.sin(t)*.55*go;g.rotation.z=q*(-.2-Math.cos(t)*.17*go)})}
// the puff when a whale breathes out: warm, wet air that turns into mist
let mist=null;function puff(){const a=W.wild&&W.wild.blow&&W.wild.blow();if(!mist){if(!a)return;mist=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),toon({color:'#ffffff',alpha:.72}),22);mist.frustumCulled=false;mist.m=new T.Matrix4();scene.add(mist)}mist.visible=!!a;if(!a)return;const q=a.blow,g=a.m.root,L=a.m.L*a.big,h=a.h*R,x=g.position.x+Math.sin(h)*L*.3,z=g.position.z-Math.cos(h)*L*.3,y=Math.max(g.position.y+a.m.r*.25,.3);
 for(let i=0;i<22;i++){const t=(i+.5)/22,an=i*2.4,up=Math.min(1,q*2.1),fall=Math.max(0,q-.45)*2,w=(.25+t*1.15)*up,r=(.18+t*.5)*Math.sin(Math.min(1,q*1.25)*Math.PI)*L*.055+.001;mist.m.makeScale(r,r,r);mist.m.setPosition(x+Math.cos(an)*w*L*.07,y+(t*up*L*.34)-fall*t*L*.08,z+Math.sin(an)*w*L*.07);mist.setMatrixAt(i,mist.m)}mist.instanceMatrix.needsUpdate=true}

// ---------- Islands and toys ----------
// lands of the world: wet shore, beach, two ground colors, then rock or snow above part of the height
const lands=(w,b,g1,g2,t,k,t2)=>[w,b,g1,g2,t,k,t2].map((c,i)=>i===5?c:c?col(c):null),LAND={
 ice:lands('#a9cfe6','#dcefff','#ffffff','#e6f3fd','#ffffff',.5,'#d3e6f5'),tundra:lands('#4b4658','#6f687c','#8fb45a','#74a04c','#f4fbff',.72,'#e2eef7'),desert:lands('#d9a968','#f3cd8b','#eebf74','#e6b062'),
 savanna:lands('#d9b070','#ffe3a0','#dcc25e','#c9b050'),jungle:lands('#e6c481','#ffe3a0','#3f9f45','#2f8a42'),swamp:lands('#6b6a4a','#8f8a5a','#6f9a4a','#5a8a48'),pine:lands('#6f677c','#968ea6','#5da04e','#4a8c48','#a59bb8',.86,'#887e9f'),pampa:lands('#8a7f86','#d9c79a','#c9b862','#b5a552')};
LAND.park=lands('#9c94a8','#cdbf9f','#6cc257','#58a84a');LAND.crag=lands('#7d738f','#a59bb8','#a59bb8','#8d84a3');LAND.jungle.many=1.5;LAND.jungle.far=.74;LAND.desert.many=.25;LAND.savanna.many=.35;LAND.swamp.far=.86;LAND.swamp.near=.3;LAND.swamp.many=1.2;LAND.pine.far=.72;LAND.pampa.many=1.6;LAND.pampa.far=.8;LAND.tundra.many=.0;
const tree=(x,y,z,h,r,c1,c2,n,rn)=>{const o=[cyl(.16*r,.26*r,h,x,y+h/2,z,'#7a5a3a',6)];for(let i=0;i<n;i++){const a=i/n*6.28+rn()*1;o.push(ball(r*(.75+rn()*.4),x+Math.cos(a)*r*.6,y+h+rn()*r*.7,z+Math.sin(a)*r*.6,i%2?c1:c2,1))}return o};
const PLANTS={
 jungle:(x,y,z,r,i)=>i%4===0?palm(x,y,z,6+r()*4,r()*1.8-.9,r()*6,1.1):tree(x,y,z,3.5+r()*3,1.6+r()*.9,'#2fae55','#49c866',4,r),
 swamp:(x,y,z,r,i)=>{const o=tree(x,y+1,z,1.6+r(),1.2+r()*.5,'#4c9a4e','#6cb35a',3,r);for(let k=0;k<4;k++){const a=k*1.57+r();o.push(paint(new T.CylinderGeometry(.06,.08,1.9,5).rotateZ(.5).rotateY(a).translate(x+Math.cos(a)*.45,y+.65,z-Math.sin(a)*.45),'#7a5a48'))}return o},
 pine:(x,y,z,r)=>{const h=5+r()*4,o=[cyl(.14,.24,h*.4,x,y+h*.2,z,'#7a5236',6)];for(let k=0;k<3;k++)o.push(paint(new T.ConeGeometry((1.7-k*.42)*(.8+r()*.2),h*.42,7).translate(x,y+h*(.38+k*.24),z),k%2?'#2f7f4c':'#3b9258'));return o},
 savanna:(x,y,z,r)=>{const h=3.4+r()*1.4;return[cyl(.14,.22,h,x,y+h/2,z,'#8a6640',6),paint(new T.IcosahedronGeometry(1,1).scale(2.6,.5,2.4).translate(x,y+h+.2,z),'#7fae48'),paint(new T.IcosahedronGeometry(1,1).scale(1.6,.42,1.5).translate(x+.7,y+h+.7,z),'#93c057')]},
 desert:(x,y,z,r)=>[ball(.5+r()*.4,x,y+.25,z,'#a9a860',1),ball(.35+r()*.3,x+.6,y+.2,z+.3,'#bdb56a',1)],
 pampa:(x,y,z,r)=>[paint(new T.ConeGeometry(.5+r()*.3,.7+r()*.5,6).rotateX(Math.PI).translate(x,y+.55,z),i=>r()>.5?col('#e6d684'):col('#d4c26e'))]};
const SAND=col('#ffe3a0'),WET=col('#f2c97a'),GR1=col('#58c04a'),GR2=col('#3fa045'),ROCK=col('#a59bb8'),ROCK2=col('#887e9f');
const coast=(o,r=rnd(o.seed||7))=>{const p=[r()*6,r()*6,r()*6],f=a=>o.r*(1+.13*Math.sin(a*2+p[0])+.09*Math.sin(a*3+p[1])+.05*Math.sin(a*5+p[2]));f.ph=p;return f}; // how far the beach is in each direction
W.coast=o=>coast(o);
// ---------- Mountains ----------
// Every side meets at one summit. Each land has its own kind: sharp peaks with ridges, round green hills, granite domes, sand dunes or sea cliffs.
const RINGS=[0,.05,.105,.165,.225,.29,.355,.42,.485,.55,.615,.68,.74,.80,.86,.92,.975,1.03,1.12],EVERY=RINGS.map((t,i)=>i<4?4:i<9?2:1),AROUND=48; // fewer, bigger facets near the top
const HILLS={ // n: ridges, cut: how deep the valleys are, pw: how pointed (over 1) or round, more: smaller tops beside it [how far, how high]
 ice:{n:6,cut:.40,pw:1.5,more:[[.33,.70],[.37,.56]]},tundra:{n:7,cut:.32,pw:1.5,more:[[.33,.62],[.38,.40]]},pine:{n:4,cut:.18,pw:1.25,round:1,more:[[.40,.84],[.42,.56]]},jungle:{n:5,cut:.20,pw:1.35,round:1,more:[[.41,.88],[.42,.66]]},
 savanna:{n:4,cut:.12,pw:1.2,round:1,more:[[.40,.78]]},swamp:{n:3,cut:.12,pw:1.1,round:1,more:[[.36,.7]]},park:{n:3,cut:.1,pw:1,round:1,more:[]},crag:{n:5,cut:.25,pw:.9,more:[[.34,.66]]},pampa:{n:6,cut:.22,pw:1.35,round:1,more:[[.41,.80],[.42,.60]]},
 desert:{dune:1,more:[]},rock:{n:5,cut:.30,pw:.6,more:[[.32,.70]]},isle:{n:6,cut:.28,pw:1.4,more:[[.37,.70]]}};
function island(o){ // {x,y,r,h,kind,seed,land}
 const r=rnd(o.seed||7),edge=coast(o,r),ph=edge.ph,rock=o.kind==='rock',M=HILLS[rock?'rock':o.land||'isle'],N=RINGS.length,A=AROUND,B0=.70,beach=o.r*.026,L=LAND[o.land];
 const lean=r()*6.283,off=M.dune||rock?0:.05+r()*.05,cx=Math.cos(lean)*off*o.r,cz=-Math.sin(lean)*off*o.r,turn=r()*6.283,wob=[r()*6.283,r()*6.283];
 const more=(M.more||[]).map(([d,k],i)=>{const a=lean+(i?2.2:-1.9)+r()*.8;return{x:Math.cos(a)*d*o.r,z:-Math.sin(a)*d*o.r,h:k*(.9+r()*.2),r:(B0-d)*o.r*1.12,p:r()*6.28}});
 const tri=v=>{v=((v/6.2832)%1+1)%1;return v<.5?v*4-1:3-v*4},cap=s=>M.round?1-Math.pow(1-s,1.7)*(1-.12*s)-.30*s*(1-s):s; // round tops, or straight sides
 const rise=(x,z,t,a)=>{const s=clamp(1-t/B0,0,1),u=1-s; // the hill itself, from 1 at the summit to 0 at the beach
  if(M.dune){const w=x/o.r*Math.cos(turn)+z/o.r*Math.sin(turn),v=-x/o.r*Math.sin(turn)+z/o.r*Math.cos(turn),f=((w*2.6+.30*Math.sin(v*4+wob[0])+.62)%1+1)%1;return Math.pow(s,.7)*(.30+.78*(f<.70?f/.70:(1-f)/.30))}
  const g=1+M.cut*(.62*tri(a*M.n+turn+.5*Math.sin(a*2+wob[0]))+.38*Math.sin(a*3+wob[1]))*(.55+.45*u);let q=Math.pow(cap(clamp(1-Math.pow(u,1)*Math.max(.62,g),0,1)),M.pw);
  for(const m of more){const e=Math.atan2(z-m.z,x-m.x),d=Math.hypot(x-m.x,z-m.z)/m.r*(1+M.cut*.55*tri(e*5+m.p));q=Math.max(q,m.h*Math.pow(cap(clamp(1-d,0,1)),M.pw)*Math.min(1,s*4))}
  return Math.max(q,.34*Math.pow(s,1.5))};
 const lift=t=>t>1?-(t-1)*o.r*.55:Math.min((1-t)*o.r*.10,o.r*.028),V=[]; // the beach
 for(let i=0;i<N;i++){const row=[],t=RINGS[i],gap=i&&i<N-1?(RINGS[i+1]-RINGS[i-1])/2:0;for(let j=0;j<A;j++){if(j%EVERY[i]||!i&&j)continue;const inner=i&&t<.66,tt=t+(inner?(r()-.5)*gap*.5:0),a=(j+(inner?(r()-.5)*.5*EVERY[i]:0))/A*6.2832,e=edge(a),k=Math.max(0,1-tt/B0),x=Math.cos(a)*e*tt+cx*k,z=-Math.sin(a)*e*tt+cz*k;row[j]=[x,lift(tt)+(tt<B0?o.h*1.1*rise(x,z,tt,a):0)+(i&&tt<.95?(r()-.5)*(tt<B0?o.h*(M.dune?.015:.045)*Math.min(1,(B0-tt)*8+.25):Math.min(o.h*.03,o.r*.012)):0),z]}V.push(row)}
 for(const m of more){let b=null,bd=1e9;for(let i=3;i<11;i++)for(const v of V[i])if(v){const d=Math.hypot(v[0]-m.x,v[2]-m.z);if(d<bd){bd=d;b=v}}if(b&&bd<o.r*.06){b[1]=Math.max(b[1],o.r*.028+o.h*1.1*m.h)}} // the smaller tops get a point of their own
 const F=[],at=(i,j)=>i?V[i][(j%A+A)%A]:V[0][0];
 for(let i=0;i<N-1;i++){const I=EVERY[i],E=EVERY[i+1];for(let j=0;j<A;j+=I){if(!i){for(let k=0;k<I;k+=E)F.push([at(0,0),at(1,j+k),at(1,j+k+E)]);continue}const a=at(i,j),b=at(i,j+I);if(I===E)(i+j/I)%2?F.push([a,at(i+1,j),b],[b,at(i+1,j),at(i+1,j+E)]):F.push([a,at(i+1,j),at(i+1,j+E)],[a,at(i+1,j+E),b]);else F.push([a,at(i+1,j),at(i+1,j+E)],[a,at(i+1,j+E),b],[b,at(i+1,j+E),at(i+1,j+I)])}}
 // colors: by height, by how steep it is, and in soft patches
 const C=L||[WET,SAND,GR1,GR2],stone=[col(o.land==='pampa'?'#a8968a':o.land==='ice'?'#8ea9cc':o.land==='tundra'?'#7d7690':'#a59bb8'),col(o.land==='pampa'?'#93827a':o.land==='ice'?'#7b95bd':o.land==='tundra'?'#6b647e':'#887e9f')],white=[col('#ffffff'),col('#e3effa')];
 const shade=(x,y,z,n,nx,nz)=>{if(y<.32)return C[0];if(y<beach+.45)return C[1];const k=(y-beach)/(o.h*1.1),w=Math.sin(x*.21+ph[0])+Math.sin(z*.17+ph[1]),b=.07*Math.sin(x*.13+ph[2])+.06*Math.sin(z*.15+ph[0]),p=w>0?0:1;
  if(rock)return stone[p];if(o.land==='ice')return n<.70&&k>.12?stone[p]:white[p];
  if(M.dune)return C[(nx*Math.cos(turn)+nz*Math.sin(turn)>.10?3:2)]; // the steep side of a dune is in the shade
  if(o.land==='tundra')return k>.52+b&&n>.56?white[p]:k>.40+b?stone[p]:C[2+p];
  if(o.land==='pine')return k>.66+b?stone[p]:C[2+p];if(o.land==='pampa')return k>.72+b?stone[p]:C[2+p];
  if(!L)return o.h>20&&k>.56+b?stone[p]:C[2+p];return C[2+p]};
 const P=[],K=[],near=16,cell=o.r*2.9/near,bins=Array.from({length:near*near},()=>[]),bin=v=>clamp(Math.floor(v/cell+near/2),0,near-1);
 F.forEach(f=>{const[a,b,c]=f,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],g=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]],q=shade((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3,...(w=>[m[1]/w,m[0]/w,m[2]/w])(Math.hypot(...m)||1));P.push(...a,...b,...c);for(let i=0;i<3;i++)K.push(q.r,q.g,q.b);
  const X=[a[0],b[0],c[0]],Z=[a[2],b[2],c[2]];for(let i=bin(Math.min(...X));i<=bin(Math.max(...X));i++)for(let j=bin(Math.min(...Z));j<=bin(Math.max(...Z));j++)bins[i*near+j].push(f)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();
 const q=toy(g,{flat:1}),ground=(a,t)=>{ // the exact spot on the island's flat triangles, and which way it slopes
  const d=edge(a)*clamp(t,0,1.03),x=Math.cos(a)*d,z=-Math.sin(a)*d;let best=null;for(const[u,v,w]of bins[bin(x)*near+bin(z)]){const e0=v[0]-u[0],e2=v[2]-u[2],g0=w[0]-u[0],g2=w[2]-u[2],D=e0*g2-e2*g0;if(Math.abs(D)<1e-9)continue;const m=((x-u[0])*g2-(z-u[2])*g0)/D,n=((z-u[2])*e0-(x-u[0])*e2)/D;if(m<-1e-4||n<-1e-4||m+n>1.0002)continue;const e1=v[1]-u[1],g1=w[1]-u[1],y=u[1]+e1*m+g1*n;if(!best||y>best[1])best=[x,y,z,(e1*g2-e2*g1)/D,(e0*g1-e1*g0)/D]}
  return best||[x,lift(t),z,0,0]};
 if(L){const fn=PLANTS[o.land],n=Math.round(o.r*(o.grow??.3)*(L.many||1)),pal=[];if(fn)for(let i=0;i<n;i++){const a=r()*6.283,t=(L.near||.2)+r()*((L.far||.7)-(L.near||.2)),[x,y,z]=ground(a,t);if(o.open&&o.open.some(q=>{const d=((a*57.3-q[0])%360+360)%360;return d<q[1]&&t>q[2]}))continue;pal.push(...fn(x,y-.25,z,r,i))}for(let i=0;i<pal.length;i+=900)q.add(toy(join(pal.slice(i,i+900)),{flat:1}))}
 else if(o.kind!=='rock'){const n=Math.round(o.r/5),pal=[];for(let i=0;i<n;i++){const a=r()*6.283,t=.3+r()*.48,[x,y,z]=ground(a,t),h=5+r()*3.5,lean=r()*1.8-.9,sc=.9+r()*.5;if(o.clear&&Math.hypot(x-o.clear[0],z-o.clear[1])<13)continue;pal.push(...palm(x,y-.3,z,h,lean,r()*6,sc))}if(pal.length)q.add(toy(join(pal),{flat:1}))}
 q.position.set(o.x,0,-o.y);q.userData={x:o.x,y:o.y,ground};return q}
function palm(x,y,z,h,lean,a,s){const out=[],n=5;for(let i=0;i<n;i++){const t=i/n,u=(i+.5)/n;out.push(paint(new T.CylinderGeometry(.19*s*(1-t*.4),.25*s*(1-t*.4),h/n*1.08,6).rotateZ(-lean*.16*u).translate(x+lean*u*u*1.6,y+h*u,z),'#b07a45'))}const tx=x+lean*1.6,ty=y+h;for(let k=0;k<7;k++){const b=a+k*.9,g=new T.ConeGeometry(.52*s,3.1*s,4).scale(1,1,.28).translate(0,1.45*s,0).rotateX(1.95+(k%2)*.22).rotateY(b);out.push(paint(g.translate(tx,ty,z),k%2?'#2fae55':'#49c866'))}out.push(ball(.24*s,tx+.25,ty-.25,z+.1,'#7a4a24',0));return out}
const TOYS={
 light(){const p=[],n=6;for(let i=0;i<n;i++)p.push(cyl(2.1-(i+1)*.17,2.1-i*.17,2.6,0,1.3+i*2.6,0,i%2?'#ffffff':'#e63946',14));p.push(cyl(1.7,1.7,.4,0,15.8,0,'#22408f',14),cyl(.85,.85,1.9,0,16.9,0,'#fff3a8',10),paint(new T.ConeGeometry(1.35,1.5,14).translate(0,18.6,0),'#e63946'),box(1,1.7,.3,0,.9,2.05,'#7a4a24'));const g=toy(join(p));
  const b=new T.Mesh(new T.ConeGeometry(9,150,20,1,true).rotateX(-Math.PI/2).translate(0,0,75),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{a:{value:.0}},vertexShader:`varying float z;void main(){z=position.z/150.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float a;varying float z;void main(){gl_FragColor=vec4(1.,.95,.62,a*(1.-z));}`}));const c=b.clone();c.rotation.y=Math.PI;const s=new T.Group();s.position.y=16.9;s.add(b,c);g.add(s);g.userData.tick=t=>{s.rotation.y=t*.9;const d=s.getWorldPosition(new T.Vector3()).length();b.material.uniforms.a.value=Math.max(W.dark||0,(W.fogNow||0)*.9)*.55*(W.fogNow>.2?clamp((215-d)/80,0,1):1)};return g},
 mill(){const g=toy(join([paint(new T.CylinderGeometry(1.5,2.5,7,8).translate(0,3.5,0),'#fff6df'),paint(new T.ConeGeometry(1.95,2,8).translate(0,8,0),'#2F80ED'),box(1,1.6,.3,0,.9,2.35,'#7a4a24')]),{flat:1}),f=[];for(let k=0;k<4;k++)f.push(paint(new T.BoxGeometry(.9,4.6,.12).translate(.35,2.9,0).rotateZ(k*Math.PI/2),k%2?'#ffffff':'#ffd93d'),paint(new T.BoxGeometry(.16,5.3,.16).translate(0,2.6,0).rotateZ(k*Math.PI/2),'#7a4a24'));const b=toy(join(f),{flat:1});b.position.set(0,7,2.1);g.add(b);g.userData.tick=t=>{b.rotation.z=t*1.1};return g},
 church(){return toy(join([box(4,4,6,0,2,0,'#ffffff'),paint(new T.ConeGeometry(3.7,2.6,4).rotateY(Math.PI/4).scale(1,1,1.25).translate(0,5.3,0),'#e63946'),box(2.2,8.5,2.2,0,4.2,3.6,'#ffffff'),paint(new T.ConeGeometry(1.8,3.4,4).rotateY(Math.PI/4).translate(0,10.1,3.6),'#e63946'),box(.24,1.5,.24,0,12.3,3.6,'#ffd93d'),box(.8,.24,.24,0,12.4,3.6,'#ffd93d')]),{flat:1})},
 town(){const r=rnd(3),p=[],C=['#ff9f6b','#ffd93d','#8fd8ff','#ffb3c7','#fff6df','#9be8b8'];for(let i=0;i<9;i++){const x=(i-4)*5+r()*1.5,z=-r()*6,w=3+r()*1.2,h=2.6+r()*1.8;p.push(box(w,h,3.4,x,h/2,z,C[i%6]),paint(new T.ConeGeometry(w*.8,1.5,4).rotateY(Math.PI/4).translate(x,h+.7,z),i%2?'#e63946':'#22408f'),box(.8,1.3,.1,x-.4,.65,z+1.75,'#7a4a24'),box(.7,.7,.1,x+.8,h*.62,z+1.75,'#dff6ff'))}return toy(join(p),{flat:1})},
 dock(){const p=[box(3.2,.35,26,0,1.15,0,'#d49a5c')];for(let i=0;i<6;i++)for(const k of[-1,1])p.push(cyl(.2,.2,4.4,k*1.45,.2,-11.5+i*4.6,'#8a5a30',7));p.push(cyl(.09,.09,4,1.2,3.2,12.2,'#ffffff',6),box(1.6,.95,.08,2.05,4.7,12.2,'#e63946'));return toy(join(p),{flat:1})},
 buoy(c='#ffd93d'){const g=toy(join([cyl(1.05,1.2,.75,0,.25,0,c,14),cyl(.95,1.05,.2,0,.7,0,'#ffffff',14),paint(new T.ConeGeometry(.72,2.6,12).translate(0,2,0),c),ball(.27,0,3.45,0,'#ffffff',1)]));g.userData.bob=1;return g},
 // pack ice, icebergs and a bare tree for birds to sit on
 floe(c,o){const R=o.size,r=rnd(o.seed||5),n=11,e=Array.from({length:n},()=>.82+r()*.3),P=[];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=[Math.cos(a)*R*e[i],Math.sin(a)*R*e[i]],q=[Math.cos(b)*R*e[(i+1)%n],Math.sin(b)*R*e[(i+1)%n]];P.push(0,.75,0,q[0],.7,q[1],p[0],.7,p[1], p[0],.7,p[1],q[0],.7,q[1],p[0]*.97,-1,p[1]*.97, q[0],.7,q[1],q[0]*.97,-1,q[1]*.97,p[0]*.97,-1,p[1]*.97)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();const G=toy(paint(g,(x,y)=>y>.6?col('#ffffff'):col('#9fd8f2')),{flat:1});G.userData.bob=1;G.userData.calm=1;return G},
 berg(c,o){const s=o.size,r=rnd(o.seed||8);return toy(join([0,1,2].map(i=>paint(new T.DodecahedronGeometry(s*(1-.22*i),0).scale(1,1.15-.2*i,.85).rotateY(r()*3).translate((r()-.5)*s*1.1,s*.25,(r()-.5)*s*1.1),(x,y)=>y>s*.75?col('#ffffff'):y>0?col('#d6f0ff'):col('#8fd0f0')))),{flat:1})},
 snag(){return toy(join([cyl(.13,.26,4.2,0,2,0,'#8d7a6b',7),paint(new T.CylinderGeometry(.06,.1,1.7,6).rotateZ(1.05).translate(-.7,2.9,0),'#8d7a6b'),paint(new T.CylinderGeometry(.05,.08,1.2,6).rotateZ(-.9).translate(.5,2.3,.1),'#8d7a6b'),cyl(.2,.17,.12,0,4.15,0,'#9c897a',7)]),{flat:1})},
 reed(){return toy(join([0,1,2,3,4].map(i=>cyl(.03,.05,2.1+i%3*.5,(i-2)*.16,1+i%3*.25,(i%2)*.2,i%2?'#7fae48':'#9bbf5a',5)).concat([paint(new T.CylinderGeometry(.05,.05,1.3,6).rotateZ(1.45).translate(.35,1.75,.1),'#8a6640')])),{flat:1})},
 rocks(){const r=rnd(11),p=[];for(let i=0;i<7;i++){const s=1.4+r()*2.6;p.push(paint(new T.DodecahedronGeometry(s,0).scale(1,1.25,1).rotateY(r()*3).translate((r()-.5)*11,-.3+r()*.7,(r()-.5)*11),i%2?'#a59bb8':'#887e9f'))}return toy(join(p),{flat:1})}
};
W.TOYS=TOYS;
// a small picture of how far every spot is from the mainland, so the sea knows where the shallows are
function shelf(list){const u=sea.material.uniforms,P=(list||[]).filter(o=>o.shore).map(o=>o.shore);u.shelfAt.value.w=0;if(!P.length)return;if(list.depth){const d=list.depth(),key='own'+d.N;if(shelf.key!==key){if(u.shelf.value)u.shelf.value.dispose();const t=new T.DataTexture(d.a,d.N,d.N,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;u.shelf.value=t;shelf.key=key}u.shelfAt.value.set(d.x,d.y,d.Z,1);return}const N=200,Z=2000,[cx,cy]=[...P.flat()].length?[0,0]:[0,0],a=new Uint8Array(N*N),key=P.length+':'+P[0][0].join();if(shelf.key!==key){for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*Z,y=((j+.5)/N-.5)*Z;let d=1e9;for(const p of P)d=Math.min(d,W.shoreDist(p,x,y)[0]);a[j*N+i]=clamp(d+64,0,255)}if(u.shelf.value)u.shelf.value.dispose();const t=new T.DataTexture(a,N,N,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;u.shelf.value=t;shelf.key=key}u.shelfAt.value.set(cx,cy,Z,1)}
W.layout=function(list){ // everything near the boat. {kind,x,y,...}
 shelf(list);W.snow.value=0;
 if(land)scene.remove(land);land=new T.Group();land.items=[];let n=0;const isl=sea.material.uniforms.isl.value;isl.forEach(v=>v.set(0,0,-1,0));
 for(const o of list||[]){let g;if(o.kind==='island'||o.kind==='rock'){g=island(o);o.g=g;if(n<7)isl[n].set(o.x,o.y,o.r*.93,o.r*.4+18);g.isl=n++;for(const t of o.toys||[]){const q=TOYS[t.kind](t.color),[x,y,z]=t.at?g.userData.ground(t.at[0]*R,t.at[1]):[t.x||0,t.up||0,-(t.y||0)];q.position.set(x,y+(t.up||0)*(t.at?1:0),z);q.rotation.y=(t.turn||0)*R;q.scale.setScalar(t.s||1);g.add(q);land.items.push({g:q})}}
  else{g=TOYS[o.kind](o.color,o);g.position.set(o.x,0,-o.y);g.rotation.y=(o.turn||0)*R;g.scale.setScalar(o.s||1)}
  land.add(g);land.items.push({g,o});if(o.id)land[o.id]=g}
 scene.add(land)};

// ---------- Wind you can see, wake, rain, clouds and animals ----------
const NS=34,SEGS=9;
function buildAir(){
 const g=new T.BufferGeometry(),ix=[];for(let i=0;i<NS;i++)for(let j=0;j<SEGS;j++){const a=(i*(SEGS+1)+j)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(new Float32Array(NS*(SEGS+1)*6),3));g.setAttribute('a',new T.BufferAttribute(new Float32Array(NS*(SEGS+1)*2),1));
 const plain=(c,o)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...U,c:{value:col(c)},o:{value:o}},vertexShader:`attribute float a;varying float v,vD;void main(){v=a;vec4 p=modelViewMatrix*vec4(position,1.);vD=-p.z;gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 c,amb;uniform float o;varying float v,vD;void main(){if(v<.004)discard;gl_FragColor=vec4(c*mix(vec3(1.),amb,.5),v*o);}`});
 streaks=new T.Mesh(g,plain('#ffffff',.72));streaks.frustumCulled=false;const r=rnd(21);streaks.list=Array.from({length:NS},()=>({x:(r()-.5)*90,z:(r()-.5)*90,y:1.6+r()*10,l:6+r()*8,life:r(),w:.05+r()*.06,p:r()*6}));scene.add(streaks);
 const N=46,wg=new T.BufferGeometry(),wi=[];for(let i=0;i<N-1;i++)for(let k=0;k<3;k++){const a=i*4+k;wi.push(a,a+4,a+1,a+1,a+4,a+5)}wg.setIndex(wi);wg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*12),3));wg.setAttribute('a',new T.BufferAttribute(new Float32Array(N*4),1));wake=new T.Mesh(wg,plain('#ffffff',.85));wake.frustumCulled=false;wake.pts=[];wake.N=N;scene.add(wake);
 const w=new T.CircleGeometry(30,40,Math.PI/2-S.NOGO*R,2*S.NOGO*R).rotateX(-Math.PI/2);wedge=new T.Group();const wm=new T.Mesh(w,new T.MeshBasicMaterial({color:0xff2438,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide,depthTest:false}));const ea=[0,0,0];for(let i=0;i<=24;i++){const a=Math.PI/2-S.NOGO*R+i/24*2*S.NOGO*R;ea.push(30*Math.cos(a),0,-30*Math.sin(a))}ea.push(0,0,0);const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(ea,3));wedge.add(wm,new T.Line(eg,new T.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true})));wedge.children.forEach(c=>c.renderOrder=3);scene.add(wedge);
 const rg=new T.BufferGeometry(),rp=[],ra=[];const q=rnd(8);for(let i=0;i<700;i++){const x=q()*50-25,y=q()*26,z=q()*50-25;rp.push(x,y,z,x,y,z);ra.push(0,1)}rg.setAttribute('position',new T.Float32BufferAttribute(rp,3));rg.setAttribute('e',new T.Float32BufferAttribute(ra,1));rain=new T.LineSegments(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:U.time,k:{value:0},w:{value:new T.Vector2()}},vertexShader:`attribute float e;uniform float time;uniform vec2 w;void main(){vec3 p=position;p.y=mod(p.y-time*19.,26.)-6.;p+=vec3(-w.x,1.,-w.y)*e*.9;p.x+=w.x*-(p.y)*.9;p.z+=w.y*-(p.y)*.9;gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(cameraPosition.x,cameraPosition.y-4.,cameraPosition.z),1.);}`,fragmentShader:`uniform float k;void main(){gl_FragColor=vec4(.86,.93,1.,k*.5);}`}));rain.frustumCulled=false;scene.add(rain);
 const cr=rnd(17),cp=[],m=new T.Matrix4(),big=new T.IcosahedronGeometry(1,2);for(let i=0;i<26;i++){const a=cr()*6.283,d=900+cr()*2600,x=Math.cos(a)*d,z=Math.sin(a)*d,y=170+cr()*330,s=34+cr()*62;for(let k=0;k<5;k++)cp.push([x+(k-2)*s*.85,y+(k%2)*s*.18,z+(cr()-.5)*s*.5,s*(1-.17*Math.abs(k-2))])}clouds=new T.Group();const cm=mat({color:'#ffffff',glow:.55}),a=new T.InstancedMesh(big,cm,cp.length),b=new T.InstancedMesh(soft(big),ink(1.6,5),cp.length);cp.forEach((c,i)=>{m.makeScale(c[3],c[3]*.52,c[3]*.75).setPosition(c[0],c[1],c[2]);a.setMatrixAt(i,m);b.setMatrixAt(i,m)});a.frustumCulled=b.frustumCulled=false;clouds.add(a,b);clouds.mat=cm;cm.uniforms.fogD={value:9000};scene.add(clouds);
}
function buildLife(){
 birds=new T.Group();for(let i=0;i<5;i++){const g=new T.Group(),bd=toy(join([paint(new T.SphereGeometry(.22,8,6).scale(1,.9,2.3),'#ffffff'),paint(new T.ConeGeometry(.07,.25,5).rotateX(-Math.PI/2).translate(0,0,-.6),'#ff9a2a')])),wing=k=>{const w=new T.Group();w.add(toy(paint(new T.BoxGeometry(1.15,.05,.42).translate(k*.6,0,0),(x)=>Math.abs(x)>.7?col('#8d9bb5'):col('#ffffff')),{flat:1}));g.add(w);return w};g.add(bd);g.w=[wing(-1),wing(1)];g.p=i*1.7;birds.add(g)}scene.add(birds);
 const dolphin=()=>{const g=new T.SphereGeometry(1,14,10).scale(.42,.46,1.5),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setX(i,p.getX(i)*(1-Math.max(0,z)*.42));p.setY(i,p.getY(i)*(1-Math.max(0,z)*.36)-z*z*.11)}g.computeVertexNormals();return toy(join([paint(g,(x,y)=>y<-.2?col('#eaf4ff'):col('#6a8fd0')),paint(new T.ConeGeometry(.13,.55,6).rotateX(-Math.PI/2).translate(0,-.24,-1.62),'#6a8fd0'),paint(new T.ConeGeometry(.26,.62,4).scale(.35,1,1).rotateX(.5).translate(0,.52,.15),'#4f74b8'),paint(new T.BoxGeometry(1.1,.07,.38).translate(0,-.34,1.62),'#4f74b8')]))};
 pod=new T.Group();for(let i=0;i<3;i++){const d=dolphin();d.p=i*.55;d.side=(i-1)*2.6+11;pod.add(d)}pod.t=-9;scene.add(pod);
 whale=new T.Group();const w=toy(join([paint(new T.SphereGeometry(1,18,12).scale(2.1,1.7,6.5),(x,y)=>y<-.4?col('#dfeaff'):col('#3a5fa8')),paint(new T.BoxGeometry(4.6,.25,1.3).translate(0,.3,6.6),'#2c4b8c')]));const sp=toy(join([0,1,2,3,4].map(k=>ball(.32+.1*(k%2),(k-2)*.42,2.1+1.4*(1-Math.abs(k-2)/3),-3.4,'#ffffff',1))));whale.add(w,sp);whale.sp=sp;whale.visible=false;whale.t=0;scene.add(whale);
}
W.dolphins=()=>{pod.t=0};W.whale=()=>{whale.t=.001};
function airLife(s,dt,dx,dy){
 const w=s.tw||s.wind,a=(w.from+180)*R,sp=Math.min(22,3+w.kn*.62),vx=Math.sin(a)*sp,vz=-Math.cos(a)*sp,ux=Math.sin(a),uz=-Math.cos(a),px=-uz,pz=ux,P=streaks.geometry.attributes.position.array,A=streaks.geometry.attributes.a.array;let o=0,q=0;streaks.visible=W.show.wind;
 if(streaks.visible){for(const k of streaks.list){k.x+=vx*dt-dx;k.z+=vz*dt+dy;k.life+=dt*(.22+w.kn*.012);if(k.life>1||Math.hypot(k.x,k.z)>70){k.life=0;k.x=(Math.random()-.5)*80-ux*18;k.z=(Math.random()-.5)*80-uz*18;k.y=1.8+Math.random()*10}const al=Math.sin(Math.PI*k.life)*clamp(w.kn/9,.25,1)*clamp((Math.hypot(k.x-cam.position.x,k.y-cam.position.y,k.z-cam.position.z)-13)/12,0,1);for(let j=0;j<=SEGS;j++){const t=j/SEGS,b=(t-.5)*k.l*clamp(w.kn/12,.5,1.8),c=Math.sin(t*5+k.p+k.life*5)*.35,h=k.w*Math.sin(Math.PI*t);for(const e of[-1,1]){P[o++]=k.x+ux*b+px*c;P[o++]=k.y+e*h+Math.sin(t*4+k.p)*.2;P[o++]=k.z+uz*b+pz*c;A[q++]=al*Math.sin(Math.PI*t)}}}streaks.geometry.attributes.position.needsUpdate=streaks.geometry.attributes.a.needsUpdate=true}
 // wake: a spreading white V behind the boat
 for(const p of wake.pts){p.x-=dx;p.y-=dy;p.t+=dt}const h=s.h*R,last=wake.pts[0];if(!last||Math.hypot(last.x+Math.sin(h)*4,last.y+Math.cos(h)*4)>1.1){wake.pts.unshift({x:-Math.sin(h)*4,y:-Math.cos(h)*4,t:0,h,u:Math.max(0,s.u)});if(wake.pts.length>wake.N)wake.pts.pop()}
 const Q=wake.geometry.attributes.position.array,B=wake.geometry.attributes.a.array;o=q=0;for(let i=0;i<wake.N;i++){const p=wake.pts[i]||wake.pts[wake.pts.length-1],wd=(.75+p.t*.62)*(s.row?.5:1),c=Math.cos(p.h),n=Math.sin(p.h),al=clamp(p.u/2.6,0,1)*Math.max(0,1-p.t/9)*(i<wake.pts.length?1:0);for(const[e,m]of[[-1,0],[-.62,1],[.62,1],[1,0]]){const x=p.x+c*wd*e,y=p.y-n*wd*e;Q[o++]=x;Q[o++]=height(x,y)+.09;Q[o++]=-y;B[q++]=m?al*(p.t<1.3?.9:.32):al}}wake.geometry.attributes.position.needsUpdate=wake.geometry.attributes.a.needsUpdate=true;
 wedge.visible=W.show.nogo&&!s.row;wedge.rotation.y=-w.from*R;wedge.position.y=Math.max(.6,crest()*.9+.3);
 const storm=clamp((w.kn-23)/9,0,1)*(s.dry?0:1);rain.visible=storm>.02;rain.material.uniforms.k.value=storm;rain.material.uniforms.w.value.set(ux*.35,uz*.35);
 clouds.position.x=((clouds.position.x+vx*dt*.5+1200)%2400)-1200;clouds.position.z=((clouds.position.z+vz*dt*.5+1200)%2400)-1200;clouds.visible=!(s.fog>.4)&&!W.show.dipper;{const a=U.amb.value,g=1-W.gray*.35;clouds.mat.uniforms.tint.value.setRGB((.25+.75*a.r)*g,(.25+.75*a.g)*g,(.25+.75*a.b)*g)}
 const t=U.time.value;birds.visible=W.show.life!==false&&(s.mode==='bay'||s.nearLand)&&!(s.fog>.4)&&W.dark<.5;if(birds.visible)birds.children.forEach((b,i)=>{const r=16+i*5,g=t*(.28+.03*i)+b.p;b.position.set(Math.cos(g)*r+6,13+i*1.7+Math.sin(t*.7+i),Math.sin(g)*r);b.rotation.set(0,-g+Math.PI,.35);const f=Math.sin(t*5+b.p)*(Math.sin(t*.6+b.p)>0?.55:.08);b.w[0].rotation.z=-f;b.w[1].rotation.z=f});
 pod.t+=dt;pod.visible=pod.t>=0&&pod.t<11&&s.warp<=8;if(pod.visible)pod.children.forEach(d=>{const c=((pod.t+d.p)%1.9)/1.9,y=Math.sin(c*Math.PI*2)*1.7-.5,z=-pod.t*1.3+3+d.p*3,x=d.side;const e=Math.sin(h)*-z+Math.cos(h)*x,n=Math.cos(h)*-z-Math.sin(h)*x;d.position.set(e,y+height(e,n),-n);d.rotation.set(Math.cos(c*Math.PI*2)*.75,-h,0,'YXZ');d.visible=y>-1.6});
 if(whale.t>0){whale.t+=dt;const k=whale.t,e=Math.sin(h+.75)*48,n=Math.cos(h+.75)*48;whale.visible=k<13&&s.warp<=8;whale.position.set(e,-3+2.5*Math.sin(Math.min(1,k/13)*Math.PI)+height(e,n)*.5,-n);whale.rotation.y=-h+.4;whale.sp.visible=k>4&&k<7.5;whale.sp.scale.setScalar(clamp((k-4)*1.4,.1,1));if(k>13){whale.t=0;whale.visible=false}}
}

// ---------- Camera ----------
const eye=V3(),look=V3(),yawS={h:null};
function camera(s,dt){
 const v=W.view,asp=res.x/res.y,tall=asp<1,H=s.h*R;if(yawS.h===null)yawS.h=H;let d=S.wrap((H-yawS.h)/R)*R;yawS.h+=d*Math.min(1,dt*1.6);cam.fov=tall?62:46;
 const push=v.mode==='deck'||v.mode==='cam'?[0,0]:v.mode==='top'&&tall?[0,-.05]:W.shift||[0,0];cam.setViewOffset(res.x,res.y,push[0]*res.x,push[1]*res.y,res.x,res.y);
 if(v.mode==='top'){const w=(s.tw||s.wind).from*R,D=v.dist*(tall?3.6:2.9);eye.set(Math.sin(w)*-.02*D,D,Math.cos(w)*.02*D);cam.up.set(Math.sin(w),0,-Math.cos(w));cam.position.copy(eye);cam.lookAt(0,0,0)}
 else if(v.mode==='cam'){ // looking through the photo camera. Waves rock it, so big seas make it harder to hold still.
  cam.up.set(0,1,0);boat.updateMatrixWorld(true);cam.fov=v.fov;const tt=U.time.value,q=(.16+Math.min(5,s.waves||0)*.17)*(still.matches?.35:1),b=v.brg+Math.sin(tt*.83)*q+Math.sin(tt*1.9+1)*q*.35,p=v.tilt/R+Math.sin(tt*1.07+2)*q*.8+Math.sin(tt*2.3)*q*.25;cam.position.set(0,s.row?1.9+skiff.position.y*.75:3.3+boat.position.y*.75,0);look.set(Math.sin(b*R)*Math.cos(p*R),Math.sin(p*R),-Math.cos(b*R)*Math.cos(p*R)).add(cam.position);cam.lookAt(look);const w=W.camWas||[b,p];W.shake=mix(W.shake||0,Math.hypot(S.wrap(b-w[0]),p-w[1])/Math.max(dt,.008)/cam.fov,Math.min(1,dt*6));W.camWas=[b,p]}
 else if(v.mode==='deck'){cam.up.set(0,1,0);boat.updateMatrixWorld(true);cam.position.copy(W.body.localToWorld(V3(0,3.5,-3.1)));const a=yawS.h+(v.deck||0),p=v.tilt||0;look.set(cam.position.x+Math.sin(a)*Math.cos(p)*10,cam.position.y+Math.sin(p)*10,cam.position.z-Math.cos(a)*Math.cos(p)*10);cam.lookAt(look)}
 else{cam.up.set(0,1,0);const big=clamp((waves[4].A-1)/2,0,1),pt=v.pitch*(1-big*.45),a=yawS.h+v.yaw,D=v.dist*(tall?1.35:1)*(1+big*.18)*(s.row?.55:1),c=Math.cos(pt);eye.set(-Math.sin(a)*c*D,Math.sin(pt)*D+3.4,Math.cos(a)*c*D);const by=boat.position.y;eye.y+=by*.45;{const g=Math.max(height(eye.x,-eye.z),height(eye.x*.75,-eye.z*.75)-.4)+1.5;if(eye.y<g)eye.y=g}cam.position.copy(eye);cam.lookAt(0,s.row?1.9:4.1+by*.75,0)}
 cam.updateProjectionMatrix();
}
W.aim=(b,tilt)=>{W.view.mode='deck';W.view.deck=S.wrap(b-yawS.h/R)*R;W.view.tilt=(tilt||0)*R}; // look at a compass direction
W.looking=()=>{const v=V3();cam.getWorldDirection(v);return{b:S.norm(Math.atan2(v.x,-v.z)/R),up:Math.asin(v.y)/R}};
W.reset=()=>{if(skiff&&skiff.visible){skiff.visible=false;if(hero){W.body.add(hero.object);hero.object.position.copy(seat);hero.object.rotation.y=Math.PI*.86}}boat.position.x=boat.position.z=0;if(mist)mist.visible=false;yawS.h=null;wake.pts=[];shown=null;pod.t=99;whale.t=0;whale.visible=false;rough=0;wdir=null;W.pos=null};
W.project=(x,y,z)=>{const p=V3(x,y,z).project(cam);return{x:(p.x*.5+.5)*res.x/dprNow,y:(-p.y*.5+.5)*res.y/dprNow,on:p.z<1&&p.z>-1}};
W.sky=(v)=>{const p=v.clone().multiplyScalar(4000).add(cam.position);return W.project(p.x,p.y,p.z)};

// ---------- Start and draw ----------
let dprNow=1;
function size(){const c=G.domElement,w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight;dprNow=Math.min(devicePixelRatio||1,w<700?1.75:2,W.sharp||9);if(res.x!==Math.round(w*dprNow)||res.y!==Math.round(h*dprNow)){res.set(Math.round(w*dprNow),Math.round(h*dprNow));G.setSize(res.x,res.y,false);cam.aspect=w/h;starsP.material.uniforms.dpr.value=dprNow}}
W.init=async(canvas,progress=()=>{})=>{
 G=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});G.outputColorSpace=T.LinearSRGBColorSpace;scene=new T.Scene();cam=new T.PerspectiveCamera(46,1,.4,9000);
 mV=mat({vc:1});mF=mat({vc:1,flat:1});mI=ink(2.1,.16);sunL=new T.DirectionalLight(0xffffff,2);hemi=new T.HemisphereLight(0xdff1ff,0x6a80b8,1.5);scene.add(sunL,hemi);
 buildSky();progress(.3);await 0;buildSea();buildBoat();progress(.6);buildAir();buildLife();size();progress(.9);W.kit={T,scene,G,paint,join,toy,col,mat,shoot,soft,res,TOYS};if(W.city)W.city.init(W.kit);if(W.wild)W.wild.init(W.kit);W.ready=true;
};
// draws one little scene off to the side and hands back a picture
function shoot(sc,cm,w,h,shape){const rt=new T.WebGLRenderTarget(w*2,h*2,{samples:4}),keep=[U.amb.value.clone(),U.fogD.value,U.sun.value.clone(),res.clone()],old=G.getClearColor(new T.Color()),oa=G.getClearAlpha();U.amb.value.setRGB(1,1,1);U.fogD.value=1e6;U.sun.value.set(-.55,.7,-.45).normalize();res.set(w*2,h*2);const flat=shape?new T.MeshBasicMaterial({color:0x8fa3bd}):null;if(flat)sc.overrideMaterial=flat;G.setClearColor(0x000000,0);G.setRenderTarget(rt);G.clear();G.render(sc,cm);const px=new Uint8Array(w*h*16);G.readRenderTargetPixels(rt,0,0,w*2,h*2,px);G.setRenderTarget(null);G.setClearColor(old,oa);rt.dispose();U.amb.value.copy(keep[0]);U.fogD.value=keep[1];U.sun.value.copy(keep[2]);res.copy(keep[3]);
 const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d'),im=x.createImageData(w*2,h*2);for(let y=0;y<h*2;y++)im.data.set(px.subarray((h*2-1-y)*w*8,(h*2-y)*w*8),y*w*8);x.putImageData(im,0,0);return c}
W.captain=async()=>{if(hero||!window.BrainCharacters)return;try{hero=await BrainCharacters.load('waffle');hero.object.scale.setScalar(.42);hero.object.position.set(-.62,2.0,2.75);hero.object.rotation.y=Math.PI*.86;W.dress(hero);W.body.add(hero.object);hero.play('Idle')}catch(e){hero=null}};
// a hero's colors, matched to this picture
W.dress=x=>x.object.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.castShadow=o.receiveShadow=false;if(o.material.metalness>.4)o.material.metalness=.25;o.material.onBeforeCompile=h=>{h.fragmentShader=h.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb=pow(clamp(gl_FragColor.rgb,0.,1.),vec3(.4545));')}}});
W.act=n=>{if(hero&&!still.matches)hero.play(n,{once:true})};
// ---------- Coasts on the open ocean ----------
// Looks out in 180 directions on the real map, and raises the land it finds along the horizon. Far away it is a low gray line. Close up it is hills and a beach.
const SEE=45,COLS=180;let shoreM=null,seen=null,coastT=0;W.shore={near:1e9,to:0,at:Array(COLS).fill(1e9)};
const hash=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},bumps=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const KINDS={ice:['#e6f3fd','#ffffff','#dcefff'],tundra:['#8b8398','#8fb45a','#e2eef7'],pine:['#b5ab9f','#5da04e','#7d8f93'],green:['#ffe3a0','#6cc257','#3f9f57'],jungle:['#ffe3a0','#3f9f45','#2f8a42'],desert:['#ffe0a0','#eebf74','#d9a565']};for(const k in KINDS)KINDS[k]=KINDS[k].map(c=>col(c));
const dry=(a,o)=>a>15&&a<32&&o>-18&&o<60||a>-30&&a<-15&&o>8&&o<20||a>-32&&a<-18&&o>112&&o<137||a>-28&&a<-5&&o>-82&&o<-69||a>23&&a<32&&o>-118&&o<-109;
const kindOf=(a,o)=>{const b=Math.abs(a);return b>70||a<-61||a>61&&o>-60&&o<-20?'ice':b>57?'tundra':dry(a,o)?'desert':b<14?'jungle':b>43?'pine':'green'};
function lookout(s){const map=window.SEAMAP,ports=window.SEALOG.PLACES,cl=Math.cos(s.lat*R),tiny=ports.map(p=>[(p[1]-s.lat)*60,S.wrap(p[2]-s.lon)*60*cl,p[1],p[2]]).filter(p=>Math.hypot(p[0],p[1])<SEE+8&&!map.onLand(p[2],p[3])&&!map.onLand(p[2]+.1,p[3])&&!map.onLand(p[2]-.1,p[3])&&!map.onLand(p[2],p[3]+.12)&&!map.onLand(p[2],p[3]-.12)); // Bermuda is too small for the map
 const hit=(n,e)=>tiny.some(p=>Math.hypot(p[0]-n,p[1]-e)<3.2)||map.onLand(s.lat+n/60,S.wrap(s.lon+e/60/cl)),sh=W.shore;sh.near=1e9;let any=false;
 for(let i=0;i<COLS;i++){const a=i/COLS*2*Math.PI,n=Math.cos(a),e=Math.sin(a);let d=.25,p=0,f=0;for(;d<SEE;p=d,d=d*1.09+.12)if(hit(n*d,e*d)){f=1;break}if(!f){sh.at[i]=1e9;continue}for(let k=0;k<5;k++){const m=(p+d)/2;hit(n*m,e*m)?d=m:p=m}sh.at[i]=d;any=true;if(d<sh.near){sh.near=d;sh.to=i/COLS*360}}
 return any}
function shoreline(s,dt){if(s.mode!=='ocean'){if(shoreM)shoreM.visible=false;W.shore.near=1e9;W.shore.at.fill(1e9);seen=null;return}
 if(!shoreM){const g=new T.BufferGeometry(),n=COLS*18;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3).map((v,i)=>i%3===1?1:0),3));shoreM=new T.Mesh(g,toon({vc:1,flat:1,side:T.DoubleSide}));shoreM.frustumCulled=false;const lp=new T.BufferGeometry();lp.setAttribute('position',new T.BufferAttribute(new Float32Array(COLS*6),3));shoreM.top=new T.LineSegments(lp,new T.LineBasicMaterial({color:col('#231a40'),transparent:true,opacity:.8}));shoreM.top.frustumCulled=false;shoreM.add(shoreM.top);scene.add(shoreM)}
 coastT-=dt;const jump=!seen||Math.hypot(s.lat-seen.lat,(s.lon-seen.lon))>.4;if(coastT<=0||jump||s.warp>60){coastT=.5;shoreM.any=lookout(s)}
 if(!seen)seen={d:Array(COLS).fill(SEE),k:Array(COLS).fill(0)};if(jump)for(let i=0;i<COLS;i++){const d=W.shore.at[i];seen.k[i]=d<SEE?1:0;if(d<SEE)seen.d[i]=d}seen.lat=s.lat;seen.lon=s.lon;const q=Math.min(1,dt*4);let show=false;
 for(let i=0;i<COLS;i++){const d=W.shore.at[i],on=d<SEE;seen.k[i]+=((on?1:0)-seen.k[i])*q;if(on)seen.d[i]=seen.k[i]<.05?d:seen.d[i]+(d-seen.d[i])*Math.min(1,q*2);if(seen.k[i]>.01)show=true}shoreM.visible=show;if(!show)return;
 const P=shoreM.geometry.attributes.position,C=shoreM.geometry.attributes.color,L=shoreM.top.geometry.attributes.position,cl=Math.cos(s.lat*R),row=[];
 for(let i=0;i<COLS;i++){const a=i/COLS*2*Math.PI,d=seen.d[i],n=Math.cos(a),e=Math.sin(a),la=s.lat+n*d/60,lo=s.lon+e*d/60/cl,x=la*60,y=lo*60*cl,r=mix(300,2500,Math.pow(d/SEE,.8)),b=.5*bumps(x/9,y/9)+.32*bumps(x/2.6+7,y/2.6)+.18*bumps(x*1.6,y*1.6+3),k=seen.k[i]*clamp((SEE-d)/9,0,1),q=W.farCity,h=r*Math.tan((.5+9.5*7/(d+7))*(.3+1.15*b)*R)*k*(q&&q.on?1-.8*clamp(1.5-Math.abs(S.wrap(i/COLS*360-q.to))/20,0,1)*clamp((44-q.d)/10,0,1):1),c=KINDS[kindOf(la,lo)];
  row.push({p:[[r*.97,-9],[r,h*.1+.6*k],[r*1.05,h*.55],[r*1.13,h]].map(v=>[e*v[0],k<.02?-9:v[1],-n*v[0]]),c,hi:b})}
 let o=0;const put=(v,c)=>{P.array.set(v,o);C.array[o]=c.r;C.array[o+1]=c.g;C.array[o+2]=c.b;o+=3};
 for(let i=0;i<COLS;i++){const a=row[i],b=row[(i+1)%COLS];for(let j=0;j<3;j++){const c=a.c[j];put(a.p[j],c);put(b.p[j],c);put(b.p[j+1],c);put(a.p[j],c);put(b.p[j+1],c);put(a.p[j+1],c)}L.array.set(a.p[3],i*6);L.array.set(b.p[3],i*6+3)}
 P.needsUpdate=C.needsUpdate=L.needsUpdate=true;shoreM.top.material.opacity=clamp(1.1-W.shore.near/30,.15,.8)*(1-(W.fogNow||0));}
W.kind=kindOf;W.lookout=lookout;
W.coastDir=(to,up=0)=>{const i=Math.round(to/360*COLS)%COLS,d=W.shore.at[i];return d<SEE?W.project(Math.sin(to*R)*600,up,-Math.cos(to*R)*600):null};
W.draw=(s,dt,real)=>{
 size();U.time.value+=dt;W.fogNow=s.fog||0;
 // how far she moved, in meters on the screen. When time runs fast the sea rushes past, but not too fast to see.
 let dx,dy;if(s.mode==='bay'){const p=W.pos||[s.x,s.y];dx=s.x-p[0];dy=s.y-p[1];if(Math.hypot(dx,dy)>60)dx=dy=0;W.pos=[s.x,s.y]}else{const k=dt*(s.warp>8?3:Math.min(3,s.warp));dx=(s.ve||0)*k;dy=(s.vn||0)*k}
 W.ox=(W.ox||0)+dx;W.oy=(W.oy||0)+dy;setWaves(s,Math.min(.05,dt)*(s.warp>8?1.5:1),dx,dy);light(s,dt);
 const u=sea.material.uniforms;waves.forEach((w,i)=>u.wv.value[i].set(w.k[0],w.k[1],w.ph,w.A));u.rough.value=crest();u.org.value.set(((s.mode==='bay'?s.x:W.ox)%4000),((s.mode==='bay'?s.y:W.oy)%4000));
 if(land){land.position.set(-s.x,0,s.y);land.visible=s.mode==='bay';const isl=u.isl.value;for(const it of land.items){if(it.g.userData.tick)it.g.userData.tick(U.time.value);if(it.g.isl!==undefined&&it.g.isl<7){isl[it.g.isl].x=it.o.x-s.x;isl[it.g.isl].y=it.o.y-s.y}if(it.g.userData.bob){const e=it.o.x-s.x,n=it.o.y-s.y;it.g.position.y=height(e,n)-.1;const q=it.g.userData.calm?.12:1;it.g.rotation.z=Math.sin(U.time.value*1.3+e)*.1*(1+rough)*q;it.g.rotation.x=Math.cos(U.time.value*1.1+n)*.08*(1+rough)*q}}if(s.mode!=='bay')isl.forEach(v=>v.z=-Math.abs(v.z));else land.items.forEach(it=>{if(it.g.isl<7)isl[it.g.isl].z=Math.abs(isl[it.g.isl].z)})}
 const h=s.h*R,f=[Math.sin(h),Math.cos(h)],r=[f[1],-f[0]],hb=height(f[0]*3.4,f[1]*3.4),hs=height(-f[0]*3.4,-f[1]*3.4),hp=height(-r[0]*1.4,-r[1]*1.4),hr=height(r[0]*1.4,r[1]*1.4),calm=still.matches?.45:1;
 const y=(hb+hs+hp+hr)/4,pit=Math.atan2(hb-hs,6.8)*.8*calm,rol=Math.atan2(hr-hp,2.8)*.4*calm,k=Math.min(1,dt*7);boat.position.y+=(y-.12-boat.position.y)*k;boat.rotation.y=-h;boat.rotation.x+=(pit-boat.rotation.x)*k;boat.rotation.z+=(-(s.heel||0)*R+rol-boat.rotation.z)*k;
 if(W.city)W.city.skyline(s);shoreline(s,dt);smallBoat(s,dt);sails(s,dt);airLife(s,dt,dx,dy);W.lamp.visible=W.dark>.2;if(hero&&!still.matches)hero.update(dt);boat.visible=W.view.mode!=='cam';if(skiff)skiff.visible=!!s.row&&W.view.mode!=='cam';if(s.row)boat.visible=Math.hypot(boat.position.x-cam.position.x,boat.position.z-cam.position.z)>(W.view.mode==='chase'?17:4);if(W.wild)W.wild.update(s,dt,U.time.value);puff();camera(s,dt);G.render(scene,cam);
};
W.local=(x,y,z)=>{boat.updateMatrixWorld(true);const p=W.body.localToWorld(V3(x,y,z));return W.project(p.x,p.y,p.z)};
W.gl=()=>G;W.cam=()=>cam;
// the pieces of the picture, for Sky Lab, which draws the same sea, sky and cities from a plane
W.parts=()=>({G,scene,cam,sea,sky,land,boat,skiff,clouds,streaks,wake,wedge,rain,birds,pod,whale,hero,U,res,waves,crest,ink,setWaves,light,size,sunL,hemi,V3,still});
// is a hill in the way?
W.blocked=p=>land?hidden(cam.position,p,land.position):false;
// the same question for any two places on the bay: could the camera see that spot from here?
W.hidden=(x,y,z,p,q,r)=>hidden({x,y:z,z:-y},{x:p,y:r,z:-q},{x:0,z:0});
const hidden=(a,p,s)=>{if(!land)return false;for(const it of land.items){const o=it.o;if(!o||!o.r||!it.g.userData.ground)continue;const cx=o.x+s.x,cz=-o.y+s.z,dx=p.x-a.x,dz=p.z-a.z,L=Math.hypot(dx,dz);for(let i=1;i<12;i++){const t=i/12*.93,x=a.x+dx*t,z=a.z+dz*t,y=a.y+(p.y-a.y)*t,q=Math.hypot(x-cx,z-cz);if(q>o.r)continue;const an=Math.atan2(-(z-cz),x-cx),e=W.coast(o)(an),h=it.g.userData.ground(an,q/e)[1];if(h>y+.8)return true}}return false};
})();
