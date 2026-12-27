// The World Time Machine's globe: a comic Earth whose land slides, floods and freezes through 200 million years. The maps come from ages-maps.js.
// Places are [lon, lat]. Inside the graphics code a direction is (x: lon 0, y: lon 90 east, z: north pole); three.js wants (x, z, -y).
(()=>{
'use strict';
const T=THREE,A=AGES,W=window.SEAWORLD={},X=window.GLOBE={W},clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,rad=Math.PI/180;
T.ColorManagement.enabled=false;
// what ocean-smooth.js (the sculpted animals) needs from a world: a few helpers, the light, and a camera
const R0=Math.PI/180,LIGHT={sun:{value:new T.Vector3(-.40,.66,.62).normalize()},amb:{value:new T.Color(1.05,1.05,1.05)},fog:{value:new T.Color(1,1,1)},fogD:{value:1e6}};
window.SEA=window.SEA||{R:R0,clamp,mix,wrap:a=>((a+540)%360+360)%360-180,toward:()=>({to:0})};W.kit={T,mat:()=>({uniforms:LIGHT})};
const col=c=>new T.Color().setStyle(c,T.LinearSRGBColorSpace),still=matchMedia('(prefers-reduced-motion: reduce)');
let G,scene,cam,ball,space,clouds,pin,rock,maps=[],flows=[],none;
const res={value:new T.Vector2(1,1)},U={a:{value:null},b:{value:null},f:{value:null},sa:{value:new T.Vector2()},sb:{value:new T.Vector2()},t:{value:0},fs:{value:A.fs},red:{value:1},time:{value:0},px:{value:1},res,hit:{value:new T.Vector3(1,0,0)},boom:{value:9},dust:{value:0},flat_:{value:1}};

// ---------- Reading the maps ----------
// r: height, g: what grows there, b: light on the hills. Four quick looks make one perfectly smooth one, so the coast is a clean curve
const READ=`precision highp float;uniform sampler2D a,b,f;uniform vec2 sa,sb;uniform float t,fs,flat_;
vec2 ll(vec3 d){return vec2(atan(d.y,d.x)*.15915494+.5,.5-asin(clamp(d.z,-1.,1.))*.31830989);}
vec3 smoothly(sampler2D m,vec2 s,vec3 d){vec2 x=ll(d)*s-.5,i=floor(x),q=x-i,q2=q*q,q3=q2*q,w0=(1.-q)*(1.-q)*(1.-q)/6.,w1=(4.-6.*q2+3.*q3)/6.,w3=q3/6.,g0=w0+w1,g1=1.-g0,p=i-.5+w1/g0,n=i+1.5+w3/g1;p/=s;n/=s;
 return mix(mix(texture2D(m,n).rgb,texture2D(m,vec2(p.x,n.y)).rgb,g0.x),mix(texture2D(m,vec2(n.x,p.y)).rgb,texture2D(m,p).rgb,g0.x),g0.y);}
vec3 slide(vec3 d){return (texture2D(f,ll(d)).rgb*255.-128.)/127.*fs;}
vec3 world(vec3 d){vec3 v=slide(d);return mix(smoothly(a,sa,normalize(d-v*t)),smoothly(b,sb,normalize(d+v*(1.-t))),t);}
float side(vec3 m){return (m.r*255.-128.)/127.;}
float metres(float e){float k=abs(e)*71.39+6.325;return sign(e)*(k*k-40.);}
float lift(vec3 m){float h=metres(side(m));return (max(0.,h)*4.6e-6+step(.88,m.g)*.004*step(0.,h))*flat_;}
`;
const VERT=READ+`varying vec3 D,N;uniform vec2 res;void main(){D=vec3(position.x,-position.z,position.y);vec3 p=position*(1.+lift(world(D)));
#ifdef INK
vec4 q=projectionMatrix*modelViewMatrix*vec4(p,1.);vec3 n=normalize(normalMatrix*position);q.xy+=normalize(n.xy+1e-5)*INK/res*2.*q.w;gl_Position=q;
#else
N=normalize(normalMatrix*position);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
#endif
}`;
const FRAG=READ+`varying vec3 D,N;uniform vec3 hit;uniform float red,time,px,boom,dust;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float n3(vec3 p){vec3 i=floor(p),q=p-i;q=q*q*(3.-2.*q);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),q.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),q.x),q.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),q.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),q.x),q.y),q.z);}
vec3 C(float r,float g,float b){return vec3(r,g,b)/255.;}
vec3 grows(float g){vec3 c=mix(C(236.,170.,98.),C(222.,132.,84.),red);
 c=mix(c,mix(C(243.,210.,128.),C(233.,176.,104.),red),smoothstep(26.,36.,g));c=mix(c,C(196.,213.,104.),smoothstep(56.,64.,g));c=mix(c,C(120.,199.,92.),smoothstep(82.,90.,g));c=mix(c,C(66.,166.,88.),smoothstep(112.,121.,g));c=mix(c,C(76.,143.,104.),smoothstep(146.,153.,g));c=mix(c,C(176.,186.,150.),smoothstep(172.,182.,g));return c;}
void main(){vec3 d=normalize(D),m=world(d);float e=side(m),w=max(fwidth(e),1e-5),c=e/w,h=metres(e),g=m.g*255.+(n3(d*46.)-.5)*13.,b=m.b-.5;
 // the sea: light by the shore, dark where it's deep
 float s=h+(n3(d*38.)-.5)*60.;vec3 sea=C(46.,134.,204.);sea=mix(sea,C(63.,157.,222.),smoothstep(-3600.,-3300.,s));sea=mix(sea,C(98.,196.,236.),smoothstep(-700.,-560.,s));sea=mix(sea,C(146.,226.,240.),smoothstep(-230.,-170.,s));
 sea*=1.+clamp(b*1.1,-.10,.10);float foam=smoothstep(-6.6*px,-5.6*px,c)*(1.-smoothstep(-4.4*px,-3.4*px,c));sea=mix(sea,vec3(1.),foam*.75*smoothstep(-.060,-.045,e));
 // the land, with sunny and shady sides on the hills
 vec3 land=grows(g);land=mix(land,C(190.,150.,118.),smoothstep(2100.,2900.,h)*.75);land*=1.+.20*smoothstep(.035,.055,b)+.10*smoothstep(.13,.16,b)-.17*smoothstep(-.035,-.055,b)-.12*smoothstep(-.13,-.16,b);
 vec3 o=mix(sea,land,smoothstep(-.6,.6,c));
 // ice, on land and on the sea
 float k=m.g*255.-222.+(n3(d*30.)-.5)*9.,kw=max(fwidth(k),1e-4),i=smoothstep(-.7,.7,k/kw);vec3 ice=mix(vec3(1.),C(190.,222.,246.),smoothstep(-.02,-.05,b)*.8+smoothstep(-.1,-.14,b)*.2);ice=mix(C(214.,238.,252.),ice,smoothstep(-.6,.6,c));o=mix(o,ice,i);
 float edge=(1.-smoothstep(.9*px,1.9*px,abs(k/kw)))*step(12.,m.g*255.-195.);o=mix(o,C(92.,150.,200.),edge*.85);
 // the ink line along the coast
 float line=1.-smoothstep(1.0*px,2.0*px,abs(c));o=mix(o,C(19.,13.,43.),line*mix(1.,.25,i));
 // the big rock: a bright ring that spreads from the spot where it lands, then dust all around the world
 if(boom<8.){float a=acos(clamp(dot(d,hit),-1.,1.)),rg=smoothstep(.13,.0,abs(a-boom*.42))*smoothstep(3.2,.2,boom),hot=smoothstep(.10+boom*.05,.0,a)*smoothstep(4.,.5,boom);o=mix(o,C(255.,226.,150.),clamp(rg*.85+hot,0.,1.));}
 o=mix(o,C(150.,128.,118.)*(.80+.35*n3(d*5.+time*.05)),dust*(.72+.28*smoothstep(.35,.7,n3(d*7.-time*.04))));
 // sunlight from the upper left, in two flat steps, and a soft bright rim of air
 float l=dot(N,normalize(vec3(-.42,.50,.76)));o*=mix(vec3(.60,.62,.86),vec3(1.),smoothstep(.11,.135,l));o*=mix(vec3(.90,.92,.98),vec3(1.),smoothstep(.40,.425,l));
 float r=1.-max(0.,N.z);o=mix(o,C(170.,226.,255.),smoothstep(.62,1.,r)*.55);gl_FragColor=vec4(o,1.);}`;

// ---------- Building it ----------
const wait=ms=>new Promise(r=>setTimeout(r,ms)),image=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
function tex(data,w,h){const t=new T.DataTexture(data,w,h,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.needsUpdate=true;return t}
async function load(p){let c=null;const L=A.pics.length;
 for(let i=0;i<L;i++){const im=await image(A.pics[i]),w=im.width,h=im.height/3;if(!c||c.canvas.width!==w)c=cv(w,h*3);c.drawImage(im,0,0);const q=c.getImageData(0,0,w,h*3).data,n=w*h,o=new Uint8Array(n*4);
  for(let k=0;k<n;k++){o[k*4]=q[k*4];o[k*4+1]=q[(k+n)*4];o[k*4+2]=q[(k+2*n)*4];o[k*4+3]=255}
  const t=tex(o,w,h);t.size=new T.Vector2(w,h);maps.push(t);G.initTexture(t);A.pics[i]=null;if(i%4===3){p&&p(i/L);await wait(0)}}
 const im=await image(A.flow),w=A.fw,h=w/2,d=cv(im.width,im.height);d.drawImage(im,0,0);for(let i=0;i<L-1;i++)flows.push(tex(new Uint8Array(d.getImageData(0,i*h,w,h).data.buffer),w,h));A.flow=null}
const ink=(geo,w)=>{const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{res},side:T.BackSide,vertexShader:`uniform vec2 res;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=projectionMatrix*modelViewMatrix*p;vec3 v=normalize(normalMatrix*n);p.xy+=v.xy*${w.toFixed(1)}/res*2.*p.w;gl_Position=p;}`,fragmentShader:'void main(){gl_FragColor=vec4(.075,.051,.169,1.);}'}));return m};
const toon=(c,o={})=>new T.ShaderMaterial({uniforms:{c:{value:col(c)},dark:{value:col(o.dark||'#b9c8ee')}},vertexShader:`varying vec3 N;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
N=normalize(normalMatrix*n);gl_Position=projectionMatrix*modelViewMatrix*p;}`,fragmentShader:'uniform vec3 c,dark;varying vec3 N;void main(){gl_FragColor=vec4(c*mix(dark,vec3(1.),smoothstep(.12,.17,dot(normalize(N),normalize(vec3(-.42,.62,.66))))),1.);}'});
const V=(lon,lat,r=1)=>{const a=lon*rad,b=lat*rad;return new T.Vector3(Math.cos(b)*Math.cos(a)*r,Math.sin(b)*r,-Math.cos(b)*Math.sin(a)*r)};X.V=V;
function buildClouds(){let s=5;const r=()=>(s=s*16807%2147483647)/2147483647,g=new T.IcosahedronGeometry(1,2),M=[],m=new T.Matrix4(),q=new T.Quaternion(),z=new T.Vector3(0,0,1);
 for(let i=0;i<20;i++){const lat=Math.asin(r()*1.7-.85)/rad,lon=r()*360,k=.022+r()*.016,n=3+Math.floor(r()*3);for(let j=0;j<n;j++){const u=(j-(n-1)/2),p=V(lon+u*k*62/Math.max(.4,Math.cos(lat*rad)),lat+(r()-.5)*k*36,1.075),b=k*(1.12-Math.abs(u)*.24)*(.9+r()*.2);q.setFromUnitVectors(z,p.clone().normalize());M.push(m.compose(p,q,new T.Vector3(b*1.15,b*1.15,b*.55)).clone())}}
 clouds=new T.Group();const a=new T.InstancedMesh(g,toon('#ffffff'),M.length),b=ink(g,2.2),c=new T.InstancedMesh(g,b.material,M.length);M.forEach((x,i)=>{a.setMatrixAt(i,x);c.setMatrixAt(i,x)});a.frustumCulled=c.frustumCulled=false;clouds.add(c,a);ball.add(clouds)}
function buildPin(){pin=new T.Group();const st=new T.CylinderGeometry(.0045,.0045,.09,8).translate(0,.045,0),hd=new T.SphereGeometry(.024,20,14).translate(0,.105,0);pin.add(ink(st,1.6),new T.Mesh(st,toon('#f3f4fb')),ink(hd,2.4),new T.Mesh(hd,toon('#ff4d5e',{dark:'#b58ad0'})));ball.add(pin)}
function buildRock(){rock=new T.Group();const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.16*Math.sin(v.x*4.1+1)*Math.sin(v.y*3.7)+.12*Math.sin(v.z*5.3+v.x*3);p.setXYZ(i,v.x*k,v.y*k*.86,v.z*k)}g.computeVertexNormals();
 rock.add(ink(g,2.6),new T.Mesh(g,toon('#a78268',{dark:'#8d7fb0'})));const t=new T.Mesh(new T.ConeGeometry(1.15,9,20,1,true).translate(0,4.6,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float h;void main(){h=(position.y-.1)/9.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.72,.30),vec3(.9,.25,.12),h)*pow(1.-h,1.6)*.75,1.);}'}));rock.add(t);rock.tail=t;rock.visible=false;ball.add(rock)}
function buildSpace(){let s=11;const r=()=>(s=s*16807%2147483647)/2147483647,n=420,p=new Float32Array(n*3),z=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=r()*2-1;p[i*3+1]=r()*2-1;p[i*3+2]=.9;z[i]=1+Math.pow(r(),6)*4.5}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('z',new T.BufferAttribute(z,1));const dot=new T.Points(g,new T.ShaderMaterial({uniforms:{px:U.px,time:U.time},blending:T.AdditiveBlending,depthTest:false,depthWrite:false,vertexShader:'attribute float z;uniform float px,time;varying float k;void main(){k=.55+.45*sin(time*1.3+z*57.);gl_Position=vec4(position,1.);gl_PointSize=z*px*1.6;}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.97,.86)*smoothstep(.5,.3,d)*k,1.);}'}));
 const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{res,at:{value:new T.Vector2()},R:{value:1}},depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,.99,1.);}',fragmentShader:`uniform vec2 res,at;uniform float R;void main(){float d=length(gl_FragCoord.xy-at)/R;vec3 c=mix(vec3(.20,.16,.42),vec3(.085,.06,.20),smoothstep(.8,2.6,d));c=mix(c,vec3(.50,.80,1.),smoothstep(1.16,1.0,d)*.55);c=mix(c,vec3(.55,.85,1.),(1.-smoothstep(1.045,1.053,d))*.55);gl_FragColor=vec4(c,1.);}`}));
 back.renderOrder=-3;dot.renderOrder=-2;back.frustumCulled=dot.frustumCulled=false;space=back;scene.add(back,dot)}
W.init=async(canvas)=>{G=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});G.outputColorSpace=T.LinearSRGBColorSpace;G.sortObjects=true;scene=new T.Scene();cam=new T.PerspectiveCamera(26,1,.1,60);ball=new T.Group();scene.add(ball)};W.parts=()=>({G,scene,cam,ball});
X.init=async()=>{await load(p=>{const b=document.querySelector('#bar i');if(b)b.style.width=12+p*70+'%'});
 none=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1,T.RGBAFormat);none.needsUpdate=true;
 const g=new T.SphereGeometry(1,220,110),e=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:VERT,fragmentShader:FRAG})),i=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.BackSide,defines:{INK:'3.2'},vertexShader:VERT,fragmentShader:'void main(){gl_FragColor=vec4(.075,.051,.169,1.);}'}));e.frustumCulled=i.frustumCulled=false;ball.add(i,e);buildSpace();buildClouds();buildPin();buildRock();W.smooth&&W.smooth.init(W.kit);X.show(200)};
X.load=async()=>{};

// ---------- Which time ----------
X.age=200;const AG=A.ages;
X.show=age=>{X.age=age;let i=0;while(i<AG.length-2&&age<=AG[i+1])i++;const t=clamp((AG[i]-age)/(AG[i]-AG[i+1]),0,1);U.a.value=maps[i];U.b.value=maps[i+1];U.sa.value=maps[i].size;U.sb.value=maps[i+1].size;U.f.value=flows[i]||none;U.t.value=t;U.red.value=clamp((age-70)/90,0,1)};
// where a place on today's land was. path: a list from A.names or A.maine
const spot=X.spot=(path,age)=>{const k=clamp(age/5,0,path.length-1),i=Math.min(path.length-2,Math.floor(k)),v=V(...path[i]).lerp(V(...path[i+1]),k-i).normalize();return[Math.atan2(-v.z,v.x)/rad,Math.asin(v.y)/rad]};

// ---------- The big rock from space, seen from far away ----------
let fall=0,where=null;const DROP=3.6;X.drop=(lon,lat)=>{fall=.001;where=[lon,lat];U.hit.value.set(Math.cos(lat*rad)*Math.cos(lon*rad),Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad));U.boom.value=9;U.dust.value=0};X.calmDown=()=>{fall=0;U.boom.value=9;U.dust.value=0;if(rock)rock.visible=false};X.falling=()=>fall;X.dust=()=>U.dust.value;
const r0=new T.Vector3(),r1=new T.Vector3();function drop(dt){if(!fall)return;fall+=dt;const t=fall/DROP;if(t<1){const e=Math.pow(t,1.7);r1.copy(V(...where,1.02));r0.copy(V(where[0]+46,where[1]+30,3.6));rock.position.copy(r0).lerp(r1,e);rock.scale.setScalar(.055);rock.visible=true;rock.quaternion.setFromUnitVectors(ay,r0.clone().sub(r1).normalize());rock.children[0].rotation.y=rock.children[1].rotation.y=fall*1.4}
 else{rock.visible=false;const b=fall-DROP;U.boom.value=b<7?b:9;U.dust.value=.82*clamp((b-.6)/3,0,1)*clamp((13-b)/5,0,1);if(b>13)fall=0}}

// ---------- The view: spin it, zoom it ----------
const view=X.view={lon:-20,lat:15,zoom:1,vx:0,vy:0,goal:null};
X.turn=(dx,dy)=>{view.goal=null;view.lon-=dx/X.R/rad;view.lat=clamp(view.lat+dy/X.R/rad,-88,88)};
X.go=(lon,lat,cut)=>{view.vx=view.vy=0;if(cut){view.lon=lon;view.lat=lat;view.goal=null}else view.goal=[lon,lat]};
X.box=null;const qx=new T.Quaternion(),qy=new T.Quaternion(),ax=new T.Vector3(1,0,0),ay=new T.Vector3(0,1,0);let vw=0,vh=0,vd=0;
// box: the free part of the screen {x, y, w, h}, so the globe never hides behind a card
X.draw=dt=>{const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2,W.sharp||2);if(w!==vw||h!==vh||d!==vd){vw=w;vh=h;vd=d;G.setPixelRatio(d);G.setSize(w,h,false);res.value.set(w,h);U.px.value=d*.8}
 const calm=still.matches;U.time.value+=calm?0:dt;
 if(view.goal){const k=1-Math.exp(-dt*4.2);let a=((view.goal[0]-view.lon+540)%360+360)%360-180;view.lon+=a*k;view.lat+=(view.goal[1]-view.lat)*k;if(Math.abs(a)+Math.abs(view.goal[1]-view.lat)<.05)view.goal=null}
 else if(view.vx||view.vy){const k=Math.exp(-dt*2.6);X.turn(view.vx*dt,view.vy*dt);view.vx*=k;view.vy*=k;if(Math.hypot(view.vx,view.vy)<4)view.vx=view.vy=0}
 if(X.place&&X.place.on&&!X.small){drop(dt);X.place.draw(calm?dt*.5:dt);return} // he is standing on the ground
 const b=X.box||{x:0,y:0,w,h},R=X.R=Math.min(b.w,b.h)*.5*.93*view.zoom,f=Math.tan(cam.fov*rad/2);cam.aspect=w/h;const D=Math.sqrt(1+(h/2/(R*f))**2);cam.position.z=D;cam.near=Math.max(.05,D-(fall?6.2:1.4));cam.far=D+(fall?6.2:1.4);X.cx=b.x+b.w/2;X.cy=b.y+b.h/2;drop(dt);cam.setViewOffset(w,h,w/2-X.cx,h/2-X.cy,w,h);cam.updateProjectionMatrix();
 ball.quaternion.copy(qx.setFromAxisAngle(ax,view.lat*rad)).multiply(qy.setFromAxisAngle(ay,-(view.lon+90)*rad));if(!calm)clouds.rotation.y+=dt*.010;
 const k=X.pin(),c=1/Math.sqrt(view.zoom)*clamp(330/(R/view.zoom),1,1.7);pin.scale.setScalar(c);pin.position.copy(V(...k,1.004));pin.quaternion.setFromUnitVectors(ay,pin.position.clone().normalize());pin.visible=pin.position.clone().applyQuaternion(ball.quaternion).z>.16;
 const s=space.material.uniforms;s.at.value.set(X.cx*d,(h-X.cy)*d);s.R.value=R*d;ball.updateMatrixWorld(true);if(!X.dark)G.render(scene,cam)}; // dark: the checks step through time without drawing
X.pin=()=>spot(A.maine,X.age);
// a small picture of the globe with a pin on one place, for the corner of the screen. c: a canvas
X.mini=(c,lon,lat)=>{const n=c.width,d=Math.min(devicePixelRatio||1,2,W.sharp||2),was=[view.lon,view.lat,view.zoom,view.goal,X.box,X.pin,X.dark],s=n/d;X.small=true;X.dark=false;X.box={x:0,y:0,w:s,h:s};X.pin=()=>[lon,lat];view.lon=lon;view.lat=clamp(lat*.72,-62,62);view.zoom=1;view.goal=null;clouds.visible=false;X.draw(0);const x=c.getContext('2d');x.clearRect(0,0,n,n);x.drawImage(G.domElement,0,0,n,n,0,0,n,n);clouds.visible=true;[view.lon,view.lat,view.zoom,view.goal,X.box,X.pin,X.dark]=was;X.small=false};
const p=new T.Vector3();X.see=(lon,lat,r=1.02)=>{p.copy(V(lon,lat,r)).applyQuaternion(ball.quaternion);const z=p.z;cam.updateMatrixWorld();p.project(cam);return{x:(p.x+1)/2*innerWidth,y:(1-p.y)/2*innerHeight,z,on:z>.30}};
})();
