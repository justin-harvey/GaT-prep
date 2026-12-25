// Portland and South Portland, Maine, built from real maps (portland-map.js), with a Christmas train on the real railroad.
// Ocean Lab sails here and Sky Lab flies here. A spot is [right, ahead] in meters, like every city, but here right is always east and ahead is north.
// The boat starts at [0, 0], next to Spring Point Ledge Light. One step is about 1.73 real meters, so the harbor is a bit over half its real size.
(()=>{
'use strict';
const W=SEAWORLD,C=W.city,T=THREE,M=PORTLANDMAP,R=Math.PI/180,X0=2990,Y0=1985,MW=3600,MH=2970,FAR=7000,{clamp,mix}=SEA;
const E=(x,y)=>[x-X0,Y0-y],raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),rnd=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,((s^s>>>13)>>>0)/4294967296),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const HUB=E(1800,1485),NAME='Portland';

// ---------- The coast ----------
const pairs=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
// at the edge of the map the land goes on, out to where the air is too hazy to see
const out=([x,y])=>[x<=-3090?X0-1190-FAR:x>=6450?X0-1190+FAR:x,y<=-2430?1485-FAR:y>=5430?1485+FAR:y];
const PIER={ // decks that stand in the water, traced from the air. The boat can't sail through them
 state:[[1668,1478],[1682,1462],[1786,1586],[1757,1614],[1740,1600],[1700,1560],[1690,1540]],
 gateway:[[1757,1352],[1766,1344],[1838,1424],[1829,1432]],gate2:[[1822,1398],[1900,1356],[1950,1332],[2014,1296],[2017,1301],[1952,1339],[1902,1363],[1826,1406]],
 maine:[[1610,1500],[1622,1489],[1684,1592],[1672,1604]],
 spring:[[2744,1980],[2752,1986],[2820,1842],[2811,1838]],bug:[[2288,1632],[2296,1642],[2310,1622],[2304,1616]],
 oil1:[[2085,1808],[2090,1804],[2050,1766],[2047,1724],[2042,1724],[2044,1768]],oil2:[[2012,1905],[2016,1901],[1924,1780],[1919,1784]],
 fort:[[2747,1982],[2758,1985],[2763,1998],[2748,2013],[2757.5,2041],[2745,2053],[2730,2064],[2722,2050],[2730,2016],[2720,1994],[2724,1982]], // the yard behind the walls of Fort Preble (portland-shore.js)
 cushing:[[2430,1920],[2438,1924],[2504,1772],[2610,1642],[2604,1637],[2496,1768]]};
const LAND=[...M.coast.map(a=>pairs(a).map(out)),...Object.values(PIER),
 [[2908,1118],[2935,1110],[2960,1122],[2966,1146],[2950,1166],[2920,1166],[2903,1150]],[[2772,1128],[2800,1090],[2872,1062],[2878,1072],[2812,1106],[2786,1134]]].map(p=>p.map(q=>E(...q)));

// how far every spot is from the shore, for the whole map at once: paint the land, then measure. Below zero is land
function measure(N,Z,cx,cy,cut,back){const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d',{willReadFrequently:true}),k=N/Z;g.fillStyle='#fff';const fill=l=>{for(const P of l){g.beginPath();P.forEach((p,i)=>{const x=(p[0]-cx)*k+N/2,y=(p[1]-cy)*k+N/2;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()}};fill(LAND);if(cut){g.globalCompositeOperation='destination-out';fill(cut);g.globalCompositeOperation='source-over';fill(back||[])}
 const px=g.getImageData(0,0,N,N).data,far=1e9,go=want=>{const a=new Float32Array(N*N);for(let i=0;i<N*N;i++)a[i]=(px[i*4+3]>127)===want?0:far;const f=new Float32Array(N),v=new Int32Array(N),z=new Float32Array(N+1);const line=(o,s)=>{let q=0;for(let i=0;i<N;i++)f[i]=a[o+i*s];let n=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(q=1;q<N;q++){let t;for(;;){const p=v[n];t=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p);if(t<=z[n]&&n>0)n--;else break}if(t<=z[n])t=z[n];n++;v[n]=q;z[n]=t;z[n+1]=1e20}n=0;for(q=0;q<N;q++){while(z[n+1]<q)n++;const d=q-v[n];a[o+q*s]=Math.min(far,d*d+f[v[n]])}};for(let i=0;i<N;i++)line(i,N);for(let j=0;j<N;j++)line(j*N,1);return a};
 const A=go(true),B=go(false),D=new Float32Array(N*N);for(let i=0;i<N*N;i++)D[i]=(Math.sqrt(A[i])-Math.sqrt(B[i])+(A[i]?-.5:.5))/k;return{N,Z,x:cx,y:cy,k,D}}
const look=(d,u,v)=>{const x=clamp((u-d.x)*d.k+d.N/2-.5,0,d.N-1.001),y=clamp((v-d.y)*d.k+d.N/2-.5,0,d.N-1.001),i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,o=j*d.N+i,D=d.D;return(D[o]*(1-a)+D[o+1]*a)*(1-b)+(D[o+d.N]*(1-a)+D[o+d.N+1]*a)*b};
let near=null,wide=null,byte=null;const maps=()=>{if(!near){near=measure(620,3720,...HUB);wide=measure(420,10500,HUB[0]+300,HUB[1])}};
const shore=(u,v)=>{maps();return Math.abs(u-HUB[0])<1780&&Math.abs(v-HUB[1])<1780?look(near,u,v):look(wide,u,v)};
const depth=()=>{if(!byte){maps();const n=near;byte={N:n.N,Z:n.Z,x:n.x,y:n.y,a:Uint8Array.from(n.D,d=>clamp(Math.round(d+64),0,255))}}return byte};

// ---------- The hills, from real heights ----------
let g1=null,g2=null;const grid=(g,w,s,x0,y0,h)=>(x,y)=>{const a=clamp((x-x0)/s,0,w-1.001),b=clamp((y-y0)/s,0,h-1.001),i=Math.floor(a),j=Math.floor(b),p=a-i,q=b-j,o=j*w+i;return((g[o]*(1-p)+g[o+1]*p)*(1-q)+(g[o+w]*(1-p)+g[o+w+1]*p)*q)/4};
const LOW=2.2;function rise(u,v){if(!g1){g1=grid(raw(M.near),181,20,0,0,149);g2=grid(raw(M.far),120,80,-3080,-2440,99)}const x=u+X0,y=Y0-v,e=Math.min(x,y,MW-x,MH-y),k=ss(0,70,e),h=k>=1?g1(x,y):k<=0?g2(x,y):mix(g2(x,y),g1(x,y),k),d=-shore(u,v);return LOW+Math.min(Math.max(0,h-3)*.72,Math.max(0,d-13)*.75)}
const inside=(u,v,m=0)=>shore(u,v)<-m;

// ---------- What stands where ----------
const WALL=['#fbf8f0','#fbeec2','#b9cbdc','#a8433a','#b9c7a4','#dcc7a0','#a9503c','#7e4438','#c3c0bb','#8fbcd6','#d6d0c4','#e4e8ea'],TOP=['#6d6a78','#5b5866','#7c6a62','#8a8794','#54606e'];
const pack=c=>{const n=parseInt(c.slice(1),16);return(Math.round((n>>16)/255*31)*1024+Math.round((n>>8&255)/255*31)*32+Math.round((n&255)/255*31))/32768+.00001};
function town(S){const b=raw(M.box),r=rnd(41);for(let i=0;i<b.length;i+=9){const x=(b[i]*256+b[i+1])/16,y=(b[i+2]*256+b[i+3])/16,w=b[i+4]/2,d=b[i+5]/2,turn=b[i+6]/255*180,h=b[i+7]/3,k=b[i+8]&15,gable=b[i+8]>>4;house(S,...E(x,y),w,d,turn,h,WALL[k],gable,TOP[Math.floor(r()*5)],k===9?12:k===10&&h>14?13:11)}
 // beyond the detailed map: scattered houses in the suburbs and on the islands
 const q=rnd(88);for(let n=0,i=0;i<9000&&n<1500;i++){const a=q()*6.283,m=1500+Math.pow(q(),1.5)*1900,u=HUB[0]+Math.cos(a)*m*1.1,v=HUB[1]+Math.sin(a)*m,x=u+X0,y=Y0-v;if(x>0&&x<MW&&y>0&&y<MH)continue;if(Math.sin(u*.006+1)*Math.sin(v*.0055)+Math.sin(u*.015+v*.012)*.6<-.1||!inside(u,v,16))continue;n++;house(S,u,v,9+q()*4,7+q()*2,q()*180,4+q()*1.6,WALL[Math.floor(q()*6)],1,TOP[Math.floor(q()*5)],11)}}
function house(S,u,v,w,d,turn,h,c,gable,roof,look){const a=turn*R,cs=Math.cos(a),sn=Math.sin(a);let lo=1e9,hi=0;for(const[p,q]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=p*w*.46,Y=q*d*.46,y=S.up(u+X*cs+Y*sn,v-X*sn+Y*cs);lo=Math.min(lo,y);hi=Math.max(hi,y)}
 const y=lo-.7,H=h+Math.min(6,hi-lo)+.7;S.box.push({u,v,w,d,h:H,y,turn,c,look});if(gable)S.gable.push({u,v,w:w*1.06,d:d*1.18,h:Math.min(d*.52,3.6),y:y+H-.12,turn,c:roof,look:15,k2:pack(c)});else if(h>5&&w>9&&d>9)S.box.push({u:u+w*.12*cs,v:v-w*.12*sn,w:w*.3,d:d*.34,h:1.5,y:y+H,turn,c:'#9b98a3',look:0})}
const unitGable=()=>{const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,b,f,a,f,e,c,d,e,c,e,f,d,a,e,b,c,f].flat(),3));g.computeVertexNormals();return g};
// drawn in squares, so only the part of town in the picture costs time, and only the close part gets an ink line
const CELL=520,parts=[];
function chunks(list,geo,g,line=900){const by={};for(const b of list){const k=Math.round(b.u/CELL)+','+Math.round(b.v/CELL);(by[k]=by[k]||[]).push(b)}for(const k in by){const q=C.crowd(by[k],geo()),[a,b]=k.split(',').map(Number);q.children.forEach(m=>{m.frustumCulled=true;m.computeBoundingSphere()});g.add(q);parts.push({u:a*CELL,v:b*CELL,all:q,ink:q.children[1],line,see:4200})}}
// the landmarks, in the same squares
function things(g,S){const K=W.kit,by={},mt=K.mat({vc:1,flat:1,snow:1}),ik=W.parts().ink(1.5,.75);for(const q of S.art){const p=q.attributes.position,n=Math.floor(p.count/2),k=Math.round(p.getX(n)/CELL)+','+Math.round(-p.getZ(n)/CELL);(by[k]=by[k]||[]).push(q)}
 for(const k in by){const a=K.join(by[k]),[x,y]=k.split(',').map(Number),A=new T.Mesh(a,mt),B=new T.Mesh(K.soft(a),ik),G=new T.Group();G.add(A,B);g.add(G);parts.push({u:x*CELL,v:y*CELL,all:G,ink:B,line:1000,see:5200})}}
function woods(g,S){const K=W.kit,{paint,join,col}=K,b=raw(M.tree),l=[],r=rnd(9),cone=(s,h,y,c)=>paint(new T.ConeGeometry(s,h,5).translate(0,y,0),c),trunk=(h,c)=>paint(new T.CylinderGeometry(.10,.14,h,4,1,true).translate(0,h/2,0),c);
 for(let i=0;i<b.length;i+=4){const x=b[i]*256+b[i+1],y=(b[i+2]&127)*256+b[i+3];l.push([...E(x,y),b[i+2]>>7])}
 for(let i=0;i<30000&&l.length<13500;i++){const a=r()*6.283,m=1500+Math.pow(r(),1.3)*2500,u=HUB[0]+Math.cos(a)*m*1.15,v=HUB[1]+Math.sin(a)*m,x=u+X0,y=Y0-v;if(x>0&&x<MW&&y>0&&y<MH||Math.sin(u*.011+v*.006)+Math.sin(v*.012-u*.005+2)<-.1||!inside(u,v,9))continue;l.push([u,v,r()<.45?0:1])}
 const keep=l.filter(([u,v])=>!CLEAR.some(([a,b,q])=>Math.abs(u-a)<q&&Math.abs(v-b)<q));
 const kinds=[join([trunk(.3,'#6b4a35'),cone(.42,.55,.48,'#2c6a48'),cone(.32,.50,.78,'#357a52')]),join([trunk(.5,'#7d6656'),paint(new T.IcosahedronGeometry(.42,0).scale(1,.95,1).translate(0,.78,0),'#ffffff')])];
 const mt=[K.mat({vc:1,flat:1,snow:1}),leaf()],ik=W.parts().ink(1.5,.4),m=new T.Matrix4(),tone=['#5b9a58','#6aa85f','#4f8d55'].map(c=>col(c)),by={};
 for(const t of keep){const k=t[2]+','+Math.round(t[0]/CELL)+','+Math.round(t[1]/CELL);(by[k]=by[k]||[]).push(t)}
 for(const k in by){const[n,a,b]=k.split(',').map(Number),q=by[k],A=new T.InstancedMesh(kinds[n],mt[n],q.length),B=new T.InstancedMesh(K.soft(kinds[n]),ik,q.length),G=new T.Group();q.forEach((t,i)=>{const s=(n?5:6.4)*(.75+r()*.6);m.makeRotationY(r()*6).scale(new T.Vector3(s,s,s)).setPosition(t[0],S.up(t[0],t[1])-.25,-t[1]);A.setMatrixAt(i,m);B.setMatrixAt(i,m);if(n)A.setColorAt(i,tone[i%3])});A.computeBoundingSphere();B.computeBoundingSphere();G.add(A,B);g.add(G);parts.push({u:a*CELL,v:b*CELL,all:G,ink:B,line:380,see:2500})}}
// boulders along the natural shore. The wharves and the beaches have none
function boulders(g){const K=W.kit,by={},r=rnd(17),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();for(const P of LAND.slice(0,M.coast.length))for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=a[0]+X0,y=Y0-a[1];if(l>500||x<-40||y<-40||x>MW+40||y>MH+40)continue;for(let d=r()*7;d<l;d+=4+r()*7){const u=mix(a[0],b[0],d/l),v=mix(a[1],b[1],d/l),X=u+X0,Y=Y0-v;if(X>1225&&X<1905&&Y>1330&&Y<2150&&Y>1330+(1905-X)*.25||SAND.some(([p,z,o])=>Math.hypot(X-p,Y-z)<o)||near.D&&Object.values(PIER).some(p=>Math.hypot(p[0][0]-X,p[0][1]-Y)<14))continue;const k=Math.round(u/CELL)+','+Math.round(v/CELL);(by[k]=by[k]||[]).push([u+(r()-.5)*2,v+(r()-.5)*2,1+r()*r()*1.7])}}
 const geo=K.paint(new T.IcosahedronGeometry(1,0),'#ffffff'),mt=K.mat({vc:1,flat:1,snow:1}),ik=W.parts().ink(1.5,.35),tone=['#8d8691','#a39c9f','#776f7d'].map(c=>K.col(c));for(const k in by){const l=by[k],A=new T.InstancedMesh(geo,mt,l.length),B=new T.InstancedMesh(K.soft(geo),ik,l.length),G=new T.Group(),[a,b]=k.split(',').map(Number);l.forEach((t,i)=>{m.compose(new T.Vector3(t[0],.5+t[2]*.35,-t[1]),q.setFromEuler(e.set(r()*3,r()*6,r()*3)),new T.Vector3(t[2]*1.25,t[2]*.8,t[2]));A.setMatrixAt(i,m);B.setMatrixAt(i,m);A.setColorAt(i,tone[i%3])});A.computeBoundingSphere();B.computeBoundingSphere();G.add(A,B);g.add(G);parts.push({u:a*CELL,v:b*CELL,all:G,ink:B,line:320,see:1700})}}
const SAND=[[2650,2330,70],[2655,2240,45],[2690,2490,55],[2660,2430,40],[2035,755,42],[2068,815,30],[2015,722,14]];
// leafy trees are bare and frosty in winter
function leaf(){const m=W.kit.mat({vc:1,flat:1,snow:1});m.fragmentShader=m.fragmentShader.replace('c=mix(c,vec3(.95,.975,1.),snow*step(.62,n.y)*step(1.2,vP.y));','c=mix(c,mix(vec3(.62,.53,.50),vec3(.95,.975,1.),step(.35,n.y)),snow*step(.1,vC.g-vC.r));');return m}

// ---------- The ground: real streets and lots, painted from above ----------
const PW=2560,PH=2112;
function hull(p){p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const f=l=>{const h=[];for(const q of l){while(h.length>1&&(h[h.length-1][0]-h[h.length-2][0])*(q[1]-h[h.length-2][1])-(h[h.length-1][1]-h[h.length-2][1])*(q[0]-h[h.length-2][0])<=0)h.pop();h.push(q)}h.pop();return h};return f(p).concat(f(p.slice().reverse()))}
let still=null;
function streets(X,c,sun){const mk=()=>{const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;return cv},k=PW/MW,at=(u,v)=>[(u+X0)*k,(Y0-v)*k];
 const foot=(b,m)=>{const a=(b.turn||0)*R,C=Math.cos(a),N=Math.sin(a),w=b.w/2+m,d=b.d/2+m;return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[b.u+x*C+y*N,b.v-x*N+y*C])},poly=(g,q)=>{g.beginPath();q.forEach((p,i)=>{const[x,y]=at(...p);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()};
 // red: street. green: sidewalks, lots and wharves. blue: sunlight
 if(!still){still=mk();const g=still.getContext('2d');g.fillStyle='rgb(0,0,255)';g.fillRect(0,0,PW,PH);const q=document.createElement('canvas');q.width=450;q.height=372;const h=q.getContext('2d'),im=h.createImageData(450,372),b=raw(M.pave);for(let i=0;i<450*372;i++){im.data[i*4+1]=255;im.data[i*4+3]=b[i>>3]>>(7-(i&7))&1?255:0}h.putImageData(im,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=.8;g.drawImage(q,0,0,PW,PH);g.globalAlpha=1;
  g.fillStyle='rgb(0,150,0)';for(const b of X.box)if(b.look!==11||b.w*b.d>95)poly(g,foot(b,2.6));g.fillStyle='rgb(0,255,0)';for(const k in PIER)if(k!=='fort')for(const p of[PIER[k]])poly(g,p.map(q=>E(...q)));
  g.strokeStyle='rgb(255,0,0)';g.lineCap=g.lineJoin='round';for(const r of roads()){g.lineWidth=(r.k?9.5:6)*k;g.beginPath();r.p.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));g.stroke()}}
 const cv=mk(),g=cv.getContext('2d');g.drawImage(still,0,0);g.globalCompositeOperation='multiply';g.fillStyle='rgb(255,255,0)';if(sun)for(const b of X.box){if(b.h<3)continue;const h=Math.min(b.h,60),q=foot(b,0),e=q.map(p=>[p[0]+sun[0]*h,p[1]+sun[1]*h]);poly(g,hull(q.concat(e)))}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
let rl=null;function roads(){if(rl)return rl;rl=[];const b=raw(M.road);for(let i=0;i<b.length;){const k=b[i],n=b[i+1];let x=b[i+2]*256+b[i+3],y=b[i+4]*256+b[i+5];i+=6;const p=[[x,y]];for(let j=1;j<n;j++){x+=(b[i++]<<24>>24);y+=(b[i++]<<24>>24);p.push([x,y])}rl.push({k,p})}return rl}
let gm=null;function groundMat(){if(gm)return gm;const U=W.parts().U,col=W.kit.col;return gm=new T.ShaderMaterial({vertexColors:true,uniforms:{sun:U.sun,amb:U.amb,fog:U.fog,fogD:U.fogD,snow:W.snow,map:{value:null},shelf:{value:null},shelfAt:{value:new T.Vector4()},org:{value:new T.Vector2()}},
 vertexShader:`varying vec3 vL,vC,vN;varying float vD;void main(){vL=position;vC=color;vN=normal;vec4 p=viewMatrix*modelMatrix*vec4(position,1.);vD=-p.z;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform sampler2D map;uniform vec3 sun,amb,fog;uniform float fogD,snow;varying vec3 vL,vC,vN;varying float vD;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
void main(){vec3 n=normalize(vN),c=vC;float sh=1.;vec2 q=vec2(vL.x,-vL.z);
if(n.y>.3&&vC.g>.5){vec2 t=vec2((q.x+${X0.toFixed(1)})/${MW.toFixed(1)},1.-(${Y0.toFixed(1)}-q.y)/${MH.toFixed(1)});float in1=step(max(abs(t.x-.5),abs(t.y-.5)),.499);vec3 m=mix(vec3(0.,0.,1.),texture2D(map,clamp(t,0.,1.)).rgb,in1);sh=m.b;
float a=ns(q*.012+3.),e=ns(q*.07),f=ns(q*.35);vec3 grass=mix(vec3(.53,.72,.38),vec3(.45,.65,.36),step(.5,a+(e-.5)*.3)),pave=vec3(.80,.78,.79),road=vec3(.47,.46,.53);
grass=mix(grass,vec3(.93,.955,.99)-.045*step(.56,a+(e-.5)*.35),snow);pave=mix(pave,vec3(.83,.85,.91)+.07*step(.52,e),snow);road=mix(road,vec3(.55,.56,.64)+.05*step(.6,e),snow);
float cliff=smoothstep(.90,.80,n.y);grass=mix(grass,mix(vec3(.52,.47,.40),vec3(.70,.68,.70),snow)*(.85+.3*f),cliff*step(.42,f+cliff*.35)*.85);
c=mix(grass,pave,smoothstep(.30,.50,m.g));c=mix(c,road,smoothstep(.42,.58,m.r));}
float l=dot(n,sun)*.75+n.y*.25,b=l>.42?1.:l>.08?.84:l>-.2?.66:.52;b=mix(b,min(b,.66),(1.-sh)*.8);
c=c*mix(vec3(.62,.6,.95),vec3(1.),smoothstep(.5,.9,b))*(b*.5+.5)*amb;c=mix(c,fog,1.-exp(-pow(vD/fogD,2.)));gl_FragColor=vec4(c,1.);}`})}
function hills3(x0,y0,x1,y1,s,skip){const P=[],I=[],C=[],w=Math.round((x1-x0)/s)+1,h=Math.round((y1-y0)/s)+1,id=new Int32Array(w*h).fill(-1),z=new Float32Array(w*h),col=W.kit.col(BASE);for(let j=0;j<h;j++)for(let i=0;i<w;i++)z[j*w+i]=rise(x0+i*s,y0+j*s);
 const at=o=>{if(id[o]<0){id[o]=P.length/3;const y=z[o];P.push(x0+(o%w)*s,y<=LOW+.06?LOW-.75:y,-(y0+Math.floor(o/w)*s));C.push(col.r,col.g,col.b)}return id[o]};
 for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const o=j*w+i;if(skip&&skip(x0+i*s,y0+j*s,s))continue;if(Math.max(z[o],z[o+1],z[o+w],z[o+w+1])<=LOW+.06)continue;const a=at(o),b=at(o+1),c=at(o+w),d=at(o+w+1);I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const t=g.toNonIndexed(),cc=new Float32Array(t.attributes.position.count*3);for(let i=0;i<cc.length;i+=3){cc[i]=col.r;cc[i+1]=col.g;cc[i+2]=col.b}t.setAttribute('color',new T.BufferAttribute(cc,3));return t}
const BASE='#d5cdbf';
function land3(S,g){const K=W.kit,{paint,join,col}=K,a=E(0,MH),b=E(MW,0),slabs=LAND.map(P=>paint(new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0],p[1]))),{depth:4.2,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,-2,0),(x,y)=>y>2.1?col(BASE):col('#6f6878')));
 const outer=hills3(HUB[0]-4900,HUB[1]-4000,HUB[0]+4740,HUB[1]+3980,70,(u,v,s)=>u>=a[0]&&u+s<=b[0]&&v>=a[1]&&v+s<=b[1]);
 const m=new T.Mesh(join([...slabs,outer]),groundMat()),s=900;for(let u=a[0];u<b[0];u+=s)for(let v=a[1];v<b[1];v+=s){const q=hills3(u,v,Math.min(b[0],u+s),Math.min(b[1],v+s),12);if(q.attributes.position.count)m.add(new T.Mesh(q,groundMat()))}if(!W.air)m.material.uniforms.map.value=streets(S,null,[-.55,.42]);return m}

// ---------- Season: snow, or summer ----------
let flakes=null;const season=on=>{W.snow.value=on?1:0};
function snowfall(g){const N=1500,p=new Float32Array(N*3),r=rnd(4);for(let i=0;i<N*3;i++)p[i]=r()*80;const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(p,3));flakes=new T.Points(q,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:W.parts().U.time,snow:W.snow,amb:W.parts().U.amb,h:{value:700}},vertexShader:'uniform float time,h;varying float a;void main(){vec3 p=position;p.y-=time*(2.2+fract(p.x*7.)*1.3);p.x+=sin(time*.7+position.z)*1.6+time*.9;p.z+=cos(time*.6+position.x)*1.6;p=mod(p-cameraPosition,80.)-40.+cameraPosition;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;a=smoothstep(1.5,5.,d)*(1.-smoothstep(26.,40.,d));gl_Position=projectionMatrix*v;gl_PointSize=clamp(h*.15/max(d,.1),1.5,9.);}',fragmentShader:'uniform float snow;uniform vec3 amb;varying float a;void main(){float r=length(gl_PointCoord-.5);if(r>.5||snow<.5)discard;gl_FragColor=vec4(mix(amb,vec3(1.),.55),a*.9*smoothstep(.5,.3,r));}'}));flakes.frustumCulled=false;flakes.renderOrder=7;g.add(flakes)}

const CLEAR=[]; // squares without trees: [right, ahead, how far]
// the last few are for the harbor time machine (harbor-world.js), which builds the old waterfront out of the same map
const P0=window.PORTLAND={E,HUB,LAND,PIER,rise,shore,roads,season,parts,house,ss,rnd,NAME,CLEAR,snowOn:true,X0,Y0,measure,hills3,groundMat,streets,unitGable,pack,BASE};
C.add(NAME,{own:true,face:0,top:62,hub:HUB,seen:2500,title:'Portland, Maine',land:LAND,inside,rise,depth,land3,groundMat,streets,
 mid:HUB,reach:2050,view:{yaw:-.35,pitch:.06,dist:28},sail:318,wind:165,hour:16.9,
 get fact(){return P0.snowOn?'Spring Point Light marks the way into the harbor. Can you find the Christmas train?':'Spring Point Light marks the way into the harbor. Can you find the little train?'},
 marks:[['Spring Point Light',...E(2815,1843)],['Bug Light',...E(2303,1622)],['Fort Gorges',...E(2933,1138)],['Christmas Train',...E(2060,840)],['Commercial Street',...E(1460,1500)],['Casco Bay Bridge',...E(1250,2310)],['Portland',...E(1150,1380)],['South Portland',...E(2050,2300)]],
 dock:[...E(1858,1452),48],buoy:E(1905,1470),buoys:[...E(2520,1470),...E(2290,1215)],
 make(S){town(S);P0.sights(S)},
 after(g,S){const K=W.kit;chunks(S.box,C.unitBox,g);chunks(S.gable,unitGable,g);things(g,S);woods(g,S);boulders(g);snowfall(g);P0.moving(g,S);
  g.live=g.live||[];const old=g.userData.tick;g.userData.tick=t=>{if(old)old(t);else g.live.forEach(([m,f])=>f(t,m));const p=P0.here();for(const q of parts){const d=Math.hypot(q.u-p[0],q.v-p[1]);q.all.visible=d<q.see;q.ink.visible=d<q.line&&q.all.visible}flakes.material.uniforms.h.value=W.parts().res.y;P0.tick(t,p)}}});
P0.here=()=>{const a=W.air&&W.air.on?W.air:null;return a?[a.px||0,a.py||0,a.pz||0]:W.pos?[W.pos[0],W.pos[1],0]:[0,0,0]};
})();
