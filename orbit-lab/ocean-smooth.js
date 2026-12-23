// Smooth animals for Explorer Mode: loads the sculpted models, gives them a soft, glossy look and makes them move.
// The models are made by tools/animals and live in animals/. If one can't load, the simpler animal takes its place.
(()=>{
'use strict';
const W=SEAWORLD,S=SEA,{R,clamp,mix}=S,NEW={lion:1,zebra:1,oryx:1,giraffe:1,desertelephant:1,forestelephant:1,hippo:1,forestbuffalo:1,polarbear:1,blackbear:1,moose:1,caribou:1,muskox:1,arcticfox:1,jaguar:1,capybara:1,guanaco:1,sloth:1,alligator:1},HERE=document.currentScript?new URL('.',document.currentScript.src).href:'',ready={},asked={};let T,K,ax,mat=null,dark=null;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// ---------- Loading ----------
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('no '+src))};document.head.append(s)});
async function unpack(text){const b=atob(text),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
function read(m,raw){let at=0;const two=(n,k)=>{const N=n*k,o=new Int32Array(N);for(let i=0;i<N;i++){const z=raw[at+i]|raw[at+N+i]<<8;o[i]=z>>>1^-(z&1)}at+=2*N;for(let c=0;c<k;c++)for(let i=1;i<n;i++)o[c*n+i]+=o[c*n+i-1];return o},one=(n,k,sum)=>{const N=n*k,o=raw.slice(at,at+N);at+=N;if(sum)for(let c=0;c<k;c++)for(let i=1;i<n;i++)o[c*n+i]=o[c*n+i]+o[c*n+i-1]&255;return o},
 weave=(a,n,k,O)=>{const o=new O(n*k);for(let c=0;c<k;c++)for(let i=0;i<n;i++)o[i*k+c]=a[c*n+i];return o};
 return m.levels.map(l=>{const n=l.v,p=two(n,3),nn=one(n,3,1),c=one(n,4,1),si=one(n,4),sw=one(n,4),ix=two(l.t*3,1),k=m.ink&&one(n,4,1),bq=m.band&&two(n,1),bw=m.band&&one(n,2,1),P=new Float32Array(n*3);for(let k=0;k<3;k++)for(let i=0;i<n;i++)P[i*3+k]=l.lo[k]+p[k*n+i]/16383*l.s;const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(weave(new Int8Array(nn.buffer),n,3,Int8Array),3,true));g.setAttribute('tint',new T.BufferAttribute(weave(c,n,4,Uint8Array),4,true));g.setAttribute('skinIndex',new T.BufferAttribute(weave(si,n,4,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(weave(sw,n,4,Uint8Array),4,true));if(k)g.setAttribute('ink',new T.BufferAttribute(weave(k,n,4,Uint8Array),4,true));if(bq){const o=new Float32Array(n*3);for(let i=0;i<n;i++){o[i*3]=bq[i]/200;o[i*3+1]=bw[i]/255*1.25;o[i*3+2]=bw[n+i]/255}g.setAttribute('band',new T.BufferAttribute(o,3))}g.setIndex(new T.BufferAttribute(new Uint16Array(ix),1));return g})}
const load=id=>NEW[id]?asked[id]||(asked[id]=(async()=>{if(!(window.SMOOTH&&window.SMOOTH[id]))await script(HERE+'animals/'+id+'.js');const m=window.SMOOTH[id];m.geo=read(m,await unpack(m.data));m.data=null;rig(m);return ready[id]=m})().catch(e=>{console.warn('Using the simpler '+id,e);return null})):Promise.resolve(null);
// ---------- The look: soft light, a gentle shine and a rim of sky, like the heroes ----------
// Spots: every point knows two colors and how far it is from the edge between them, so the edge stays crisp up close.
// Stripes: every point knows a running count, and there is a dark stripe at every whole number.
function look(){const U=K.mat({}).uniforms,M=new T.ShaderMaterial({extensions:{derivatives:true},uniforms:{sun:U.sun,amb:U.amb,fog:U.fog,fogD:U.fogD},vertexShader:`#include <common>
#include <skinning_pars_vertex>
attribute vec4 tint,ink;attribute vec3 band;varying vec3 vN,vP,vB;varying vec4 vC,vK;varying float vD;
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 p=modelMatrix*vec4(transformed,1.);vP=p.xyz;vN=mat3(modelMatrix)*objectNormal;vC=tint;vK=ink;vB=band;p=viewMatrix*p;vD=-p.z;gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 sun,amb,fog;uniform float fogD;varying vec3 vN,vP,vB;varying vec4 vC,vK;varying float vD;
float past(float a,float x){float e=fwidth(x)*.7+1e-4;return smoothstep(a-e,a+e,x);}
void main(){float e=fwidth(vB.x)*2.,st=mix(smoothstep(vB.y-e*.7-1e-3,vB.y+e*.7+1e-3,abs(fract(vB.x)-.5)*2.),clamp(1.-vB.y,0.,1.),smoothstep(.6,1.6,e))*past(.5,vB.z),dk=max(st,1.-past(.5,vK.a));vec3 n=normalize(vN),v=normalize(cameraPosition-vP),h=normalize(sun+v),c=pow(mix(vC.rgb,vK.rgb,dk),vec3(2.2));float l=dot(n,sun),nv=max(dot(n,v),0.),g=vC.a,w=clamp((l+.32)/1.32,0.,1.),up=n.y*.5+.5;
vec3 a=pow(amb,vec3(1.6)),day=vec3(1.,.945,.84)*1.28*w*w*a,sky=mix(vec3(.62,.48,.34),vec3(.70,.84,1.),up)*.74*a;
vec3 o=c*(day+sky)+c*c*(1.-c.b)*vec3(.38,.11,.03)*smoothstep(-.35,.15,l)*smoothstep(.65,.1,l)*a;            // a little warm light glows through at the edge of the shade
float nh=max(dot(n,h),0.),sh=smoothstep(-.05,.25,l);o+=a*sh*(pow(nh,mix(14.,130.,g))*mix(.075,.95,g)+pow(nh,60.)*.05*(1.-g));
o+=mix(vec3(.55,.75,1.),vec3(1.,.93,.8),sh)*a*pow(1.-nv,3.6)*(.16+.35*g)*(.35+.65*up);
o=pow(clamp(o,0.,1.),vec3(.4545));o=mix(o,fog,1.-exp(-pow(vD/fogD,2.)));gl_FragColor=vec4(o,1.);}`});M.defaultAttributeValues={ink:[0,0,0,1],band:[0,2,0]};return M}
// ---------- The skeleton ----------
// Legs, back and head bend in the side view (y up, z back), so those joints need one angle each.
function rig(m){const B=m.bones,ix={};B.forEach((b,i)=>ix[b[0]]=i);m.ix=ix;m.nk=['neck','neck2','neck3','neck4'].map(n=>ix[n]).filter(i=>i!==undefined);m.legs=[];const ang=(y,z)=>Math.atan2(z,y);
 for(const[k,e]of[['front',m.front],['hind',m.hind]])for(const s of['R','L']){const b=e.bones.map(n=>ix[n+s]),q=b.map(i=>[B[i][2][1],B[i][2][2]]);if(b.length===3)q.push([e.ball?e.ball[0]:.05,e.ball?e.ball[1]:q[2][1]-.02]);const d=(i,j)=>[q[j][0]-q[i][0],q[j][1]-q[i][1]],len=v=>Math.hypot(v[0],v[1]),a=d(0,1),c=d(1,2),t=d(0,2);let bend=ang(...a)-ang(...t);bend=Math.atan2(Math.sin(bend),Math.cos(bend));
  m.legs.push({b,ball:q[3],l1:len(a),l2:len(c),a1:ang(...a),a2:ang(...c),m:[q[2][0]-q[3][0],q[2][1]-q[3][1]],sign:Math.sign(bend)||1,front:k==='front',
   phase:k==='hind'?(s==='L'?0:.5):((s==='L'?0:.5)+(m.walk.pair??.24))%1})}} // a walk: left back, left front, right back, right front
function make(id,plain){const m=ready[id];if(!m)return null;if(!mat){mat=look();dark=blob()}const root=new T.Group(),g=new T.Group(),bones=m.bones.map(b=>{const q=new T.Bone();q.name=b[0];return q});
 m.bones.forEach((b,i)=>{const p=b[1]<0?[0,0,0]:m.bones[b[1]][2];bones[i].position.set(b[2][0]-p[0],b[2][1]-p[1],b[2][2]-p[2]);(b[1]<0?g:bones[b[1]]).add(bones[i])});
 const inv=m.bones.map(b=>new T.Matrix4().makeTranslation(-b[2][0],-b[2][1],-b[2][2])),sk=new T.Skeleton(bones,inv),lods=m.geo.map((q,i)=>{const e=new T.SkinnedMesh(q,mat);e.bind(sk,new T.Matrix4());e.boundingSphere=new T.Sphere(new T.Vector3(0,m.mid,0),m.r*1.9);e.visible=!i;g.add(e);return e});
 if(!plain){const d=new T.Mesh(dark.g,dark.m);d.scale.set(m.r*.62,1,m.r*1.25);d.position.set(0,.025,-.08);d.renderOrder=1;g.add(d);lods.forEach(e=>e.renderOrder=2)}
 root.add(g);const n=bones.length;return{root,g,kind:'smooth',o:{},id,m,bones,lods,r:(m.fit||m.r)*.82,mid:m.mid,L:m.r*2,rx:new Float32Array(n),ry:new Float32Array(n),rz:new Float32Array(n),gt:new Float32Array(n),gy:new Float32Array(n),gz:new Float32Array(n),blink:1+Math.random()*4,ph:Math.random(),free(){sk.dispose()}}}
// a soft shadow, drawn before the animal and a little closer to the eye, so bumps in the ground don't cut it
function blob(){const g=new T.CircleGeometry(1,28).rotateX(-Math.PI/2),U=K.mat({}).uniforms;return{g,m:new T.ShaderMaterial({blending:T.CustomBlending,depthWrite:false,uniforms:{amb:U.amb},vertexShader:'varying vec2 u;void main(){u=position.xz;vec4 p=modelViewMatrix*vec4(position,1.);p.xyz*=1.-min(.5,.45/length(p.xyz));gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform vec3 amb;void main(){float r=length(u);gl_FragColor=vec4(.10,.06,.16,.42*pow(max(0.,1.-r),1.35)*(.4+.6*amb.g));}'})}}
// ---------- Moving ----------
function pose(a,dt,k,s){
 const M=a.m,m=M.m,ix=m.ix,B=m.bones,{rx,ry,rz,gt,gy,gz}=M,d=a.d,big=a.big||1,e=(n,v,r)=>a.k[n]=a.k[n]===undefined?v:a.k[n]+(v-a.k[n])*r;rx.fill(0);ry.fill(0);rz.fill(0);
 // how fast it really moves over the ground, forward and turning, so the feet can keep up
 const px=a.ox??a.x,py=a.oy??a.y,ph=a.oh??a.h;a.ox=a.x;a.oy=a.y;a.oh=a.h;const f=dt>0?((a.x-px)*Math.sin(a.h*R)+(a.y-py)*Math.cos(a.h*R))/dt/big:0,tn=dt>0?Math.abs(S.wrap(a.h-ph))/dt:0,v=e('v',clamp(f,-.6,4),Math.min(1,dt*6)),turn=e('tn',Math.min(tn,60),Math.min(1,dt*6)),go=e('go',ss(.05,.28,Math.abs(v)),Math.min(1,dt*5)),step=Math.max(go,.55*ss(4,22,turn));
 const cyc=m.walk.stride+.42*Math.abs(v)*Math.min(1,m.height),duty=.63;if(step>.02)M.ph=(M.ph+dt*Math.max(Math.abs(v)/cyc,.55*ss(4,22,turn))*Math.sign(v||1)+1)%1;const Ph=M.ph*Math.PI*2,t=a.ph;
 // what it's doing: q rises and falls over the special action
 const act=a.st==='act'||a.doing&&d.move!=='walk',A=d.act,q=act?clamp(1-a.t/(d.actT||3.6),0,1):0,mid=act?ss(.06,.26,q)*ss(1,.74,q):0,roar=m.roars?mid:0,trunk=e('tr',A==='trunk'?mid:0,Math.min(1,dt*7)),yawn=e('yn',A==='yawn'||m.gape?ss(.05,.42,q)*ss(1,.70,q):0,Math.min(1,dt*8)),rear=e('re',A==='rear'?ss(.02,.30,q)*ss(1,.74,q):0,Math.min(1,dt*7)),jump=A==='pounce'&&act?q:0,air=ss(.26,.36,jump)*ss(.74,.66,jump),shake=A==='shake'?mid*Math.sin(q*Math.PI*9):0,up=act&&!m.roars&&(A||'headup')==='headup'?Math.sin(q*Math.PI):0,watch=a.st==='look'||act||a.fear>6,b=watch?clamp(S.wrap(S.toward({mode:'bay',x:a.x,y:a.y},s).to-a.h),-68,68)*R:Math.sin(t*.31+a.i)*.16*(1-go),yaw=e('yaw',-b,Math.min(1,dt*2.2)),graze=e('gr',a.st==='graze'?1:0,Math.min(1,dt*1.8)),lift=e('li',roar,Math.min(1,dt*9)),breathe=Math.sin(t*1.7);
 const bob=(Math.cos(Ph*2+.6)*.011-.012)*go;let dy=bob-.004*lift+breathe*.0025,hz=0;const H1=m.height,hop=Math.max(0,Math.sin(clamp((jump-.28)/.42,0,1)*Math.PI)),squat=ss(.02,.16,jump)*ss(.30,.24,jump),land=ss(.66,.74,jump)*ss(1,.84,jump);
 rx[ix.hips]=Math.sin(Ph*2)*.010*go+(m.rear||1.15)*rear+(jump?.55*ss(.24,.36,jump)*ss(.60,.42,jump)-.75*ss(.44,.62,jump)*ss(.90,.74,jump):0);dy+=H1*(.05*rear+.85*hop-.13*squat-.06*land);hz+=H1*(-.02*rear-.35*hop);rx[ix.spine]=-.012*go*Math.sin(Ph*2+1)+.02*lift;rx[ix.chest]=.018*breathe*.25+.03*lift-(m.bow||0)*graze;ry[ix.hips]=Math.sin(Ph)*.045*go;ry[ix.chest]=-Math.sin(Ph)*.045*go;rz[ix.hips]=Math.cos(Ph)*.022*go;rz[ix.chest]=-Math.cos(Ph)*.02*go;
 const nk=m.nk,ns=1/nk.length;for(const i of nk){rx[i]=(m.grazes*graze-.10*go+(m.up??.10)*up+.26*lift+(m.gape?.10:.30)*yawn+.16*trunk+Math.sin(Ph*2+2)*(m.nod??.028)*go)*ns;ry[i]=(yaw*.42+shake*.18)*ns;rx[i]-=.52*rear*ns-.25*land*ns}
 rx[ix.head]=(m.sniff??.42)*graze+.05*go+.12*up-.50*rear+.20*lift+(m.gape?.08:.42)*yawn+.10*trunk+Math.sin(t*.9+a.i)*.02;ry[ix.head]=yaw*.52*(m.turn??1)+shake*.30;rz[ix.head]=yaw*-.08+shake*.34+Math.sin(t*.47+a.i*2)*.03;
 if(ix.jaw!==undefined)rx[ix.jaw]=(m.shut||0)*(1-lift)-(m.jaw||0)*Math.max(lift*(1+.045*Math.sin(t*31)),yawn)-.012*(.5+.5*Math.sin(t*1.7));
 M.blink-=dt;if(M.blink<-.42)M.blink=2.4+Math.random()*4.5;const lid=-Math.max(M.blink<0?Math.sin(clamp(-M.blink/.42,0,1)*Math.PI)*.86:0,.34*lift,.62*yawn);if(ix.lid!==undefined)rx[ix.lid]=lid;
 for(const[n,g]of[['earR',1],['earL',-1]])if(ix[n]!==undefined){const tw=Math.max(0,Math.sin(t*.8+g*1.7+a.i))**24;if(m.flap){ry[ix[n]]=g*(.10+.62*Math.max(0,-g*yaw))+g*m.flap*(.3+.5*Math.sin(t*1.5+a.i)*(.4+.6*Math.sin(t*.23+a.i*2)**2)+.9*trunk);continue}rz[ix[n]]=-g*(.10*tw+.22*lift+.2*Math.abs(shake));rx[ix[n]]=.35*lift-.2*tw}
 // a trunk hangs and sways, or lifts in a big curl to say hello
 if(m.trunk)for(let i=0;i<m.trunk.length;i++){const j=ix['trunk'+(i+1)],s0=Math.sin(t*.9-i*.55+a.i*2);rx[j]=mix(.035*s0*(1+i*.3)+(m.trunk[i][1]||0)*(.5+.5*Math.sin(t*.31+a.i)),m.trunk[i][0]*(1+.05*Math.sin(t*3+i)),trunk);ry[j]=.03*Math.sin(t*.7-i*.6+a.i)*(1-trunk*.5)+Math.sin(Ph-i*.5)*.035*go;rz[j]=Math.sin(Ph-i*.4)*.03*go}
 for(let i=1;i<=6;i++){const j=ix['tail'+i];if(j===undefined)break;const w=Math.sin(t*(1.25+go*.9)-i*.75+a.i)*(.10+.03*i)*(1+.5*lift)*(m.sway||1);ry[j]=w;rz[j]=w*.55;rx[j]=i===1?.10*go+.16*lift:.02*Math.sin(t*.7-i)}
 // side view of the body first, then each leg reaches for its spot on the ground
 for(let i=0;i<B.length;i++){const p=B[i][1],r=B[i][2];if(p<0){gt[i]=rx[i];gy[i]=r[1]+dy;gz[i]=r[2]+hz}else{const y=r[1]-B[p][2][1],z=r[2]-B[p][2][2],c=Math.cos(gt[p]),n=Math.sin(gt[p]);gt[i]=gt[p]+rx[i];gy[i]=gy[p]+y*c-z*n;gz[i]=gz[p]+y*n+z*c}}
 const reach=cyc*duty*.5*go;if(m.kind==='hang'){const w=e('wv',A==='turn'&&act?mid:0,Math.min(1,dt*1.2)),k=ix.upperFR;M.g.rotation.z=Math.sin(t*.7)*.07;ry[ix.chest]+=yaw*.22;ry[ix.neck]+=yaw*.25;rz[k]=-.75*w;rx[k]=.35*w;rx[ix.lowerFR]=(.25+.18*Math.sin(t*1.6))*w;rx[ix.pawFR]=.3*w}else for(const l of m.legs){const u=(M.ph+l.phase+1)%1;let z,y=0,h;if(u<duty){const w=u/duty;z=mix(-1,1,w)*reach;h=-.62*Math.max(0,(w-.62)/.38)**2*go}else{const w=(u-duty)/(1-duty),q=w*w*(3-2*w);z=mix(1,-1,q)*reach;y=Math.sin(Math.PI*Math.pow(w,.85))*m.walk.lift*step*(l.front?1:.6);h=-(.62*go*(1-w)**2+(l.front?1.05:.12)*Math.sin(Math.PI*w)*step)}
  const by=l.ball[0]+y,bz=l.ball[1]+z,ch=Math.cos(h),sn=Math.sin(h),ay=by+l.m[0]*ch-l.m[1]*sn,az=bz+l.m[0]*sn+l.m[1]*ch,[i0,i1,i2,i3]=l.b,vy=ay-gy[i0],vz=az-gz[i0],D=clamp(Math.hypot(vy,vz),Math.abs(l.l1-l.l2)+.01,l.l1+l.l2-.002),G=Math.atan2(vz,vy),be=Math.acos(clamp((l.l1*l.l1+D*D-l.l2*l.l2)/(2*l.l1*D),-1,1)),A=G+l.sign*be,ky=gy[i0]+Math.cos(A)*l.l1,kz=gz[i0]+Math.sin(A)*l.l1,C=Math.atan2(gz[i0]+Math.sin(G)*D-kz,gy[i0]+Math.cos(G)*D-ky);
  const g0=A-l.a1,g1=C-l.a2;rx[i0]=g0-gt[B[i0][1]];rx[i1]=g1-g0;rx[i2]=h-g1;if(i3!==undefined)rx[i3]=(u<duty?0:-.35*Math.sin(Math.PI*(u-duty)/(1-duty))*step)-h}
 // standing up, the arms hang in front; in a leap, all four legs tuck in
 if(rear>.01||air>.01)for(const l of m.legs){const[i0,i1,i2,i3]=l.b,t0=l.front?(rear>.01?[-.62-.10*Math.sin(t*2.2),.55+.10*Math.sin(t*2.6+l.phase*6),-.35]:[-.75,1.0,-.6]):[.55,-.75,.5],w=l.front?Math.max(rear,air):air;[i0,i1,i2].forEach((i,k)=>rx[i]=mix(rx[i],t0[k]*(l.front?1:1),w));if(i3!==undefined)rx[i3]*=1-w}
 M.bones.forEach((o,i)=>o.rotation.set(rx[i],ry[i],rz[i],'YXZ'));if(m.lid){const[x,y,z]=m.lid;M.bones[ix.lidR].quaternion.setFromAxisAngle(ax.set(x,y,z),lid);M.bones[ix.lidL].quaternion.setFromAxisAngle(ax.set(x,-y,-z),lid)}const h0=B[ix.hips][2];M.bones[ix.hips].position.set(h0[0],h0[1]+dy,h0[2]+hz);
 // far away, the lighter copy is enough
 const cam=W.cam(),far=Math.hypot(M.root.position.x-cam.position.x,M.root.position.y-cam.position.y,M.root.position.z-cam.position.z),size=m.r*big/(far*Math.tan(cam.fov*R/2)),lo=W.smooth.force??(size<(M.lods[1].visible?.13:.11)?1:0);M.lods.forEach((o,i)=>o.visible=i===lo);
}
W.smooth={has:id=>!!NEW[id],ready:id=>!!ready[id],load,make,pose,init(k){K=k;T=k.T;ax=new T.Vector3()},off:false};
})();
