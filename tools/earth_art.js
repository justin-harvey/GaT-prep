// Draws the treasures and rock samples for Earth Layers Lab and writes earth-lab/art.js.
//   node tools/earth_art.js
// Every picture follows earth-lab/ART.md: light from the upper left, no outlines, short color ramps.
// Large ones (64 x 64) are for the Field Guide; small ones (12 x 12) sit in the ground, one pixel per cell.
const fs=require('fs'),zlib=require('zlib'),path=require('path');const S=64;
const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const h2=(x,y,s=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const sm=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v);return(h2(X,Y,s)*(1-a)+h2(X+1,Y,s)*a)*(1-b)+(h2(X,Y+1,s)*(1-a)+h2(X+1,Y+1,s)*a)*b};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const R={ // dark to light
 shell:['#23170f','#3f2a1b','#614329','#8a643e','#b48a5a','#dcbb88','#f6e2ba'],
 ammo:['#3a2212','#5f3a1e','#8a5a2e','#b58145','#d9ab69','#f0d09a','#fff0cd'],
 slab:['#54564f','#6d6e64','#87877a','#a19f8e','#b9b5a1','#cfcab5'],
 leaf:['#18210f','#26361a','#3a5226','#547335','#769649'],
 tooth:['#1c2230','#303a4e','#4a5870','#6e7f97','#9caabc','#d3dce6','#ffffff'],root:['#3b2c20','#5a4530','#7d6345','#a08560','#c2aa82'],
 bone:['#4b3823','#74593a','#a08058','#c7a97c','#e4cfa4','#f7ebcf'],
 amber:['#7a2f06','#a84a08','#d06c0f','#ee9320','#fdb83f','#ffd874','#fff2bf'],bug:['#1c0e05','#3a1f0c','#5d3614'],wing:['#c98a3a','#e7b566'],
 quartz:['#7f8ba6','#a0adc6','#bfcadd','#d8e1ee','#eef4fa','#ffffff'],rock:['#4a434a','#655c62','#81787c','#9f9698','#bdb5b3'],
 ameth:['#2c1050','#48207a','#6a36a6','#8f58cc','#b688e6','#dcbcf8','#f9ecff'],agate:['#b9b0c4','#d8d0de','#f3eef5'],
 pyrite:['#4a3a12','#6f5a1c','#98802c','#c0a646','#dfca70','#f5e9a8','#fffbe0'],
 gold:['#6b3f05','#96600a','#c48714','#e6ad28','#f9cf4f','#ffe88f','#fffbdc'],
 ruby:['#3d0416','#6b0822','#9d1031','#cc2145','#ea4a66','#fb8a98','#ffd6d8'],marble:['#9a9490','#b8b2ac','#d5d0c9','#ece9e3'],
 dia:['#4f86ad','#78add0','#a3cfe8','#c9e6f5','#e6f5fc','#ffffff']};
for(const k in R)R[k]=R[k].map(rgb);
const col=(r,v,x,y,d=.55)=>{const p=R[r],n=p.length-1;return p[cl(Math.round(cl(v)*n+BAY[(y&3)*4+(x&3)]*d),0,n)]};
const L=(()=>{const v=[-.56,-.66,.62],m=Math.hypot(...v);return v.map(q=>q/m)})();
const poly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const seg=(x,y,a,b,c,d)=>{const u=c-a,v=d-b,t=cl(((x-a)*u+(y-b)*v)/(u*u+v*v));return[Math.hypot(x-a-u*t,y-b-v*t),t]};
function canvas(){return new Array(S*S).fill(null)}
const put=(c,x,y,q)=>{if(x>=0&&y>=0&&x<S&&y<S&&q)c[y*S+x]=q};
// shade a height map: H(u,v) gives a height or null; u,v run from -1 to 1
function relief(c,H,ramp,o={}){const e=1/S,k=o.k||1,amb=o.amb??.12,dif=o.dif??.82;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x+.5)/S*2-1,v=(y+.5)/S*2-1,h=H(u,v);if(h===null)continue;
    const g=(a,b)=>{const q=H(a,b);return q===null?h-(o.drop??.10):q};const nx=-(g(u+e*2,v)-g(u-e*2,v))/(4*e)*k,ny=-(g(u,v+e*2)-g(u,v-e*2))/(4*e)*k,m=Math.hypot(nx,ny,1);
    const d=(nx*L[0]+ny*L[1]+L[2])/m;let t=amb+dif*Math.max(0,d)+(o.spec?Math.pow(Math.max(0,d),o.pow||18)*o.spec:0);if(o.add)t+=o.add(u,v,h);
    const r=typeof ramp==='function'?ramp(u,v):ramp;put(c,x,y,col(r,t,x,y,o.d))}}
const each=f=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++)f((x+.5)/S*2-1,(y+.5)/S*2-1,x,y)};
const rot=(u,v,a)=>[u*Math.cos(a)+v*Math.sin(a),-u*Math.sin(a)+v*Math.cos(a)];
const A={};
A.trilobite=c=>{
  const y0=-.28,y1=.46,N=9; // head above y0, tail below y1
  const wide=v=>v<y0?.70*Math.sqrt(Math.max(0,1-Math.pow((v-y0)/-.62,2))):v>y1?.47*Math.sqrt(Math.max(0,1-Math.pow((v-y1)/.40,2))):.66-.19*Math.pow((v-y0)/(y1-y0),1.4);
  const H=(U,v)=>{const u=U,au=Math.abs(u);let w=wide(v);
    if(v>=y0&&v<=y1){
      const sp=seg(au,v,.64,-.30,.76,.30);if(sp[0]<.055*(1-sp[1]*.8))return .10;
      const ax=.20-.06*(v-y0),p=(v-y0)/(y1-y0)*N,fa=p-Math.floor(p),ps=(v-y0-Math.max(0,au-ax)*.20)/(y1-y0)*N,fp=ps-Math.floor(ps);
      w+=.05*(1-fp)-.02;if(au>w)return null;
      if(au<ax)return .25+.15*Math.sqrt(1-(au/ax)**2)+.050*Math.sin(Math.PI*fa);
      const q=(au-ax)/(w-ax);return .15+.12*Math.cos((q-.32)*2.1)+.050*Math.sin(Math.PI*fp)-(q<.07?.05:0)}
    if(au>w)return null;
    if(v<y0){const rim=Math.hypot(u/.70,(v-y0)/.62);let h=.12+.20*Math.sqrt(Math.max(0,1-rim*rim));if(rim>.88)h=.13+.045*Math.sin((rim-.88)/.12*Math.PI);
      const gl=Math.hypot(u/.23,(v+.50)/.28);if(gl<1)h=.27+.19*Math.sqrt(1-gl*gl);else if(gl<1.16)h-=.04;
      const ey=Math.hypot((au-.40)/.115,(v+.47)/.15);if(ey<1)h=Math.max(h,.25+.15*Math.sqrt(1-ey*ey));if(v>y0-.035)h-=.05;return h}
    const rr=Math.hypot(u/.47,(v-y1)/.40),ax=.15*(1-(v-y1)/.44);let h=.10+.20*Math.sqrt(Math.max(0,1-rr*rr));if(au<ax)h+=.10*Math.sqrt(1-(au/ax)**2);const s3=((v-y1)-au*.25)/.09,f3=s3-Math.floor(s3);if(rr<.84)h+=.028*Math.sin(Math.PI*f3);if(v<y1+.03)h-=.04;return h};
  relief(c,H,'shell',{k:.92,spec:.20,pow:16,amb:.20,dif:.68,drop:.07,d:.4});
  each((u,v,x,y)=>{const e=Math.hypot((Math.abs(u)-.415)/.065,(v+.465)/.10);if(e<1)put(c,x,y,R.shell[(x*2+y)%3?0:1]);if(e<.5&&u*0+((x+y)%5===0))put(c,x,y,R.shell[3])})};
A.ammonite=c=>{
  const g=.080,turn=2*Math.PI,R0=1.06,ox=-.08,oy=-.05,start=.42;
  const at=(u,v)=>{const x=u-ox,y=v-oy,r=Math.hypot(x,y);let th=(((Math.atan2(y,x)-start)%turn)+turn)%turn;let out=R0*Math.exp(-g*th);if(r>out)return null;let lap=0;while(lap<6&&r<out*Math.exp(-g*turn)){out*=Math.exp(-g*turn);lap++}return[r,th,out,lap]};
  const H=(u,v)=>{const p=at(u,v);if(!p)return null;const[r,th,out,lap]=p,inn=out*Math.exp(-g*turn),w=out-inn,q=(r-inn)/w;if(out<.07)return .16;
    const dome=Math.sqrt(Math.max(0,1-Math.pow(q*2-1,2))),phi=(th+lap*turn),rib=Math.pow(Math.abs(Math.sin(phi*(9+lap*1.0)*.9+q*.9)),.8);
    return .02+w*(.50*dome+.13*rib*Math.min(1,dome*1.5))+lap*.012};
  relief(c,H,'ammo',{k:1.25,spec:.24,pow:16,amb:.10,dif:.78,drop:.12,d:.45});
  // the round open end of the shell, where the animal lived
  const rm=(R0+R0*Math.exp(-g*turn))/2,hw=(R0-R0*Math.exp(-g*turn))/2,cx=ox+Math.cos(start)*rm,cy=oy+Math.sin(start)*rm;
  each((u,v,x,y)=>{const[p,q]=rot(u-cx,v-cy,start),e=Math.hypot(p/hw,q/.085);if(e<1)put(c,x,y,R.ammo[e>.80?(p<0?5:4):e>.62?1:0])})};
A.fern=c=>{
  const edge=[[-.86,-.62],[-.52,-.90],[.10,-.84],[.62,-.92],[.90,-.50],[.80,.10],[.92,.58],[.50,.90],[-.12,.84],[-.62,.92],[-.92,.46],[-.80,-.06]];
  relief(c,(u,v)=>poly(edge,u,v)?.18+.05*sm(u*3+9,v*3+9,3)+.03*sm(u*9+9,v*9+9,4)+(sm(u*1.6+7,v*5+7,8)>.62?.022:0):null,'slab',{k:1.5,amb:.20,dif:.62,drop:.14});
  const mid=t=>[-.40+.72*t+.16*Math.sin(t*2.6),.74-1.42*t],paint=(u0,v0,u1,v1,w,k)=>each((u,v,x,y)=>{const[d,t]=seg(u,v,u0,v0,u1,v1);const wd=w*Math.pow(Math.sin(Math.PI*Math.min(1,.16+t*.84)),.7);if(d<wd&&poly(edge,u,v)){const side=((u-u0)*(v1-v0)-(v-v0)*(u1-u0))>0;put(c,x,y,col('leaf',k+(side?.30:.0)-(d<wd*.25?.18:0),x,y,.6))}});
  for(let n=0;n<13;n++){const t=.08+n*.068,[a,b]=mid(t),[a2,b2]=mid(t+.03),ang=Math.atan2(b2-b,a2-a),len=.50*Math.pow(Math.sin(Math.PI*(.24+t*.72)),1.1)+.03;
    for(const s of[-1,1]){const q=ang+s*(1.12-.25*t);const ex=a+Math.cos(q)*len,ey=b+Math.sin(q)*len;paint(a,b,ex,ey,.040,.30);
      const m=Math.max(2,Math.round(len/.075));for(let j=1;j<m;j++){const f=j/m,px=mix(a,ex,f),py=mix(b,ey,f),l=.085*(1-f*.75);for(const z of[-1,1])paint(px,py,px+Math.cos(q+z*.95)*l,py+Math.sin(q+z*.95)*l,.026,.34)}}}
  for(let n=0;n<40;n++){const[a,b]=mid(n/40),[p,q]=mid((n+1)/40);each((u,v,x,y)=>{if(seg(u,v,a,b,p,q)[0]<.026*(1-n/52))put(c,x,y,R.leaf[0])})}};
A.shark=c=>{
  const bend=t=>.15*t*t,line=u=>-.36+.20*Math.pow(Math.abs(u)/.6,1.6)*-1+.10; // where the crown meets the root
  const top=u=>-.26-.16*Math.pow(Math.abs(u)/.62,1.5);
  const H=(u,v)=>{const t=(v+.34)/1.24;
    if(v>top(u)){if(t>=1)return null;const w=.70*Math.pow(1-Math.max(0,t),.92)*(1-.12*Math.sin(Math.max(0,t)*3.1)),q=(u-bend(t))/Math.max(.02,w);if(Math.abs(q)>1)return null;return .05+.24*(1-t*.6)*(1-Math.pow(Math.abs(q),1.8))}
    // root: a wide arch with two arms
    const arm=Math.abs(u),hi=-.60-.24*Math.sin(Math.min(1,arm/.60)*Math.PI*.62)+.16*Math.max(0,arm-.56)*4,q=(v-hi)/(top(u)-hi);if(arm>.80||v<hi)return null;
    const e=Math.min(1,(.80-arm)/.12);return .09+.20*Math.sqrt(Math.max(0,1-Math.pow(q*2-1,2)))*Math.sqrt(e)+.045*sm(u*9+9,v*9+9,2)};
  relief(c,H,(u,v)=>v>top(u)?'tooth':'root',{k:.95,amb:.24,dif:.52,spec:.34,pow:20,drop:.05,d:.45});
  // saw-toothed edges, one pixel deep
  for(let y=0;y<S;y++){const v=(y+.5)/S*2-1;if(v<-.12||v>.72)continue;const xs=[];for(let x=0;x<S;x++)if(c[y*S+x])xs.push(x);if(xs.length>6){if(y%3===0){c[y*S+xs[0]]=null;c[y*S+xs[xs.length-1]]=null}else{put(c,xs[0],y,R.tooth[5]);put(c,xs[xs.length-1],y,R.tooth[1])}}}
  each((u,v,x,y)=>{if(v>top(u)&&v<top(u)+.055&&c[y*S+x])put(c,x,y,R.tooth[1]);const t=(v+.34)/1.24;if(v>top(u)+.12&&t<.72&&Math.abs(u-bend(t)+.25*(1-t))<.035)put(c,x,y,R.tooth[6])})};
A.bone=c=>{
  const H=(U,V)=>{const[u,v]=rot(U,V,.70);let h=-1;const ball=(a,b,r,k)=>{const d=Math.hypot(u-a,v-b)/r;if(d<1)h=Math.max(h,k*Math.sqrt(1-d*d))};
    const t=(v+.74)/1.5;if(v>-.74&&v<.74){const w=.155+.17*Math.pow(Math.abs(t-.47)*2,3.2),cx=.045*Math.sin(t*3);const q=(u-cx)/w;if(Math.abs(q)<1)h=Math.max(h,.30*Math.sqrt(1-q*q)*(w/.2+.25))}
    ball(-.27,-.76,.225,.40);ball(.17,-.80,.20,.33);ball(.32,-.62,.13,.26);ball(-.20,.80,.235,.40);ball(.20,.80,.235,.40);
    if(h<0)return null;const crack=Math.abs(u-.05*Math.sin(v*9)-.02)<.016&&v>-.42&&v<.05||Math.abs(v-.24-.06*Math.sin(u*14))<.018&&u<.10;return h+.022*sm(u*9+9,v*5+9,5)-(crack?.055:0)};
  relief(c,H,'bone',{k:.95,amb:.06,dif:.88,spec:.10,pow:12});
  each((U,V,x,y)=>{const[u,v]=rot(U,V,.70);if(c[y*S+x]&&(Math.abs(v)>.62)&&sm(u*17+9,v*17+9,12)>.80)put(c,x,y,R.bone[1])})};
A.amber=c=>{
  const rad=a=>.80+.06*Math.sin(a*2+.6)+.045*Math.sin(a*3+2)+.02*Math.sin(a*5);const IN=(u,v)=>Math.hypot(u,v*1.06)/rad(Math.atan2(v,u));
  each((u,v,x,y)=>{const r=IN(u,v);if(r>=1)return;const h=Math.sqrt(1-r*r);let t=.30+.50*cl((u*.5+v*.62)+.38)*(.55+.45*h)+.12*h-(r>.90?.20:0)+(sm(u*2.2+5,v*4+u*2+5,6)-.5)*.20;put(c,x,y,col('amber',t,x,y,.7))});
  // a little flying insect, caught mid-step
  const P=(a,b,r1,r2,an,rp,k)=>each((u,v,x,y)=>{const[p,q]=rot(u-a,v-b,an);const d=Math.hypot(p/r1,q/r2);if(d<1)put(c,x,y,R[rp][Math.min(R[rp].length-1,k+(p*.6+q<-.2*r2?1:0))])});
  const line=(a,b,d,e,w=.018,k=0)=>each((u,v,x,y)=>{if(seg(u,v,a,b,d,e)[0]<w)put(c,x,y,R.bug[k])});
  P(-.02,-.24,.40,.13,-.62,'wing',0);P(.30,-.10,.36,.12,-1.05,'wing',0);line(-.02,-.02,-.26,-.44,.012,2);line(.10,-.02,.42,-.38,.012,2);
  for(const[a,b,d,e,f,g]of[[-.14,.08,-.30,.20,-.36,.42],[-.02,.12,-.06,.32,-.16,.50],[.10,.12,.22,.30,.20,.50],[-.18,.00,-.42,.04,-.54,.20],[.16,.10,.38,.20,.46,.40],[-.24,-.04,-.44,-.12,-.56,-.04]]){line(a,b,d,e);line(d,e,f,g,.014)}
  P(.24,.10,.25,.125,.34,'bug',0);P(-.04,.03,.155,.125,.2,'bug',0);P(-.25,-.03,.11,.10,0,'bug',0);line(-.31,-.09,-.42,-.26,.013);line(-.27,-.11,-.31,-.30,.013);
  each((u,v,x,y)=>{if(Math.hypot(u+.28,v+.05)<.035)put(c,x,y,R.amber[3])});
  for(const[a,b,r]of[[.45,.42,.06],[-.05,.62,.045],[.56,.12,.035],[-.52,.36,.04]])each((u,v,x,y)=>{const d=Math.hypot(u-a,v-b);if(d<r)put(c,x,y,(u-a)+(v-b)<-r*.3?R.amber[6]:R.amber[2])});
  each((u,v,x,y)=>{const d=Math.hypot((u+.36)/.26,(v+.50)/.11+(u+.36)*2.2);if(d<1)put(c,x,y,R.amber[6]);if(Math.hypot((u+.60)/.05,(v+.20)/.10)<1)put(c,x,y,R.amber[5])})};
// a six-sided crystal standing on (a,b), leaning by an angle
function prism(c,a,b,w,len,an,ramp,o={}){const tip=o.tip||w*1.35;each((U,V,x,y)=>{const[p,q0]=rot(U-a,V-b,an),q=-q0;if(q<-.02||Math.abs(p)>w||q>len)return;const s=p/w;const top=len-tip;let f=s<-.42?0:s<.40?1:2,t=[.70,.92,.36][f];
    if(q>top){const k=(q-top)/tip;if(Math.abs(s)>1-k)return;const e=s/(1-k+.001);f=e<-.42?0:e<.40?1:2;t=[.98,.80,.24][f]}
    else{t+=-.16*(1-q/Math.max(.01,top))+(sm(p*30+9,q*4+9,7)-.5)*.14;if((q*21%1)<.10&&f===1&&h2(q*21,3)>.5)t-=.14}
    if(Math.abs(s)<.985&&(Math.abs(s+.42)<.05||Math.abs(s-.40)<.05)&&q<top)t+=.10;put(c,x,y,col(ramp,cl(t+(o.v||0)),x,y,.5))})}
const base=(c,ramp,yy,seed,h=.24,w=.80)=>relief(c,(u,v)=>{const e=Math.hypot(u/w,(v-yy)/h)+.16*(sm(u*5+9,v*5+9,seed)-.5);return e<1?.30*Math.sqrt(1-e*e)+.07*sm(u*7+5,v*7+5,seed+1):null},ramp,{k:1.1,amb:.10,dif:.75});
A.quartz=c=>{prism(c,-.30,.60,.15,1.00,-.42,'quartz',{v:-.14});prism(c,.34,.60,.16,1.05,.40,'quartz',{v:-.14});base(c,'rock',.66,21);prism(c,.02,.70,.225,1.62,.03,'quartz');prism(c,-.42,.74,.13,.70,-.62,'quartz',{v:-.05});prism(c,.40,.76,.14,.74,.58,'quartz',{v:-.04});prism(c,.22,.80,.10,.62,.20,'quartz',{v:.02})
  relief(c,(u,v)=>{const e=Math.hypot(u/.78,(v-.84)/.15)+.2*(sm(u*7+9,v*7+9,25)-.5);return e<1?.24*Math.sqrt(1-e*e)+.06*sm(u*9+5,v*9+5,26):null},'rock',{k:1.1,amb:.14,dif:.75})};
A.amethyst=c=>{
  const rr=(u,v)=>{const a=Math.atan2(v,u);return Math.hypot(u/.92,v/.80)/(1+.05*Math.sin(a*3+1)+.035*Math.sin(a*5+2)+.02*Math.sin(a*9))};
  relief(c,(u,v)=>{const r=rr(u,v);if(r>=1)return null;return r>.74?.30*Math.sqrt(Math.max(0,1-Math.pow((r-.80)/.20,2)))+.06*sm(u*8+9,v*8+9,31):.05},'rock',{k:1.0,amb:.10,dif:.72});
  each((u,v,x,y)=>{const r=rr(u,v);if(r<.80){const lit=(u+v)>0?.55:-.05;put(c,x,y,col('agate',r>.755?.15+lit*.5:.55+lit*.4,x,y,.4))}
    if(r<.715){ // a floor of crystal points, seen from above
      const K=4.6,X=Math.floor(u*K),Y=Math.floor(v*K);let d1=9,d2=9,id=0,dx=0,dy=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const px=X+i+.15+.7*h2(X+i,Y+j,33),py=Y+j+.15+.7*h2(X+i,Y+j,34),ex=u*K-px,ey=v*K-py,d=Math.hypot(ex,ey);if(d<d1){d2=d1;d1=d;id=h2(X+i,Y+j,35);dx=ex;dy=ey}else if(d<d2)d2=d}
      const sec=Math.floor((Math.atan2(dy,dx)+Math.PI+id)/(Math.PI/3)),an=sec*(Math.PI/3)+Math.PI/6-Math.PI-id;let t=.42-.36*(Math.cos(an)*.62+Math.sin(an)*.76)+(id-.5)*.16;if(d2-d1<.10)t-=.22;if(d1<.13)t+=.42;
      t-=.34*Math.max(0,.45-Math.hypot(u-.45,v-.5)*.0-(u*.62+v*.76+.55));t-=(r>.62&&(u*.62+v*.76)<0)?.28:0;put(c,x,y,col('ameth',t,x,y,.5))}})};
A.pyrite=c=>{
  const cube=(cx,cy,s,v,seed)=>{const a=s*.90,b=s*.46,T=[[cx,cy-b*2],[cx+a,cy-b],[cx,cy],[cx-a,cy-b]],Lf=[[cx-a,cy-b],[cx,cy],[cx,cy+s*1.02],[cx-a,cy+s*1.02-b]],Rt=[[cx,cy],[cx+a,cy-b],[cx+a,cy+s*1.02-b],[cx,cy+s*1.02]];
    const wrap=(l,w)=>(((l%1)+1)%1)<w;
    each((u,q,x,y)=>{let t=null;if(poly(T,u,q)){t=.84;if(wrap(((u-cx)/a+(q-cy)/b)*2.5,.18))t=.68;if((u-cx)*-.4-(q-cy)>b*1.25)t=.96}else if(poly(Lf,u,q)){t=.56;if(wrap((q-cy-(u-cx)*b/a)/s*6,.26))t=.42}else if(poly(Rt,u,q)){t=.24;if(wrap((u-cx)/a*5,.24))t=.36}
      if(t===null)return;put(c,x,y,col('pyrite',t+v,x,y,.18));
      if(seg(u,q,cx-a,cy-b,cx,cy)[0]<.018||seg(u,q,cx,cy,cx+a,cy-b)[0]<.018)put(c,x,y,R.pyrite[6]);else if(seg(u,q,cx,cy,cx,cy+s)[0]<.018)put(c,x,y,R.pyrite[5])})};
  cube(.40,-.40,.44,-.08,41);cube(-.14,.02,.66,0,42);cube(-.56,.46,.32,.02,43);cube(.46,.50,.40,.02,44)};
A.gold=c=>{const B=[[-.36,-.16,.44],[.10,-.34,.40],[.44,-.04,.38],[.06,.16,.50],[-.42,.30,.34],[.40,.40,.32],[-.10,.50,.28],[-.62,.04,.24],[.24,-.62,.20]];
  relief(c,(u,v)=>{let h=0;for(const[a,b,r]of B){const d=1-((u-a)**2+(v-b)**2)/(r*r);if(d>0)h=Math.max(h,Math.sqrt(d)*r*.9)+(h>0?.02:0)}if(h<.05)return null;return h+.075*sm(u*5+9,v*5+9,51)+.035*sm(u*11+9,v*11+9,52)},'gold',{k:1.05,amb:.10,dif:.60,spec:.62,pow:12,d:.6})};
A.ruby=c=>{
  relief(c,(u,v)=>{const e=Math.hypot(u/.92,(v-.60)/.33)+.22*(sm(u*4+9,v*5+9,61)-.5);return e<1?.32*Math.sqrt(1-e*e)+.10*sm(u*6+5,v*6+5,62):null},'marble',{k:1.1,amb:.12,dif:.80});
  const cx=0,cy=-.40,w=.60,hh=.30,H=.98,hex=[];for(let k=0;k<6;k++)hex.push([cx+w*Math.cos(k*Math.PI/3+.12),cy+hh*Math.sin(k*Math.PI/3+.12)]);
  const low=hex.map(([a,b])=>[cx+(a-cx)*.86,b+H]);
  each((u,v,x,y)=>{let t=null;for(const[k,q]of[[0,.16],[1,.40],[2,.62]]){const a=hex[k],b=hex[k+1],p=[a,b,low[k+1],low[k]];if(poly(p,u,v)){t=q+(sm(u*3+9,v*16+9,63)-.5)*.16-.10*(v-cy);if(((v*9%1)+1)%1<.10)t-=.08}}
    if(poly(hex,u,v)){t=.84-(u-cx)*.16-(v-cy)*.22;const p=u-cx+.05,q=(v-cy)*2;for(const s of[.40,.26,.12]){const e=Math.max(-q-.0,(q+Math.abs(p)*1.73)*.5)-0;if(Math.abs(Math.max(-q*1.0,q*.5+Math.abs(p)*.866)-s*.8)<.022)t-=.20}}
    if(t!==null)put(c,x,y,col('ruby',t,x,y,.5))});
  // light passing through the crystal and glowing near the bottom
  each((u,v,x,y)=>{if(c[y*S+x]&&v>.05&&v<.60&&u>-.26&&u<.26){const k=(v-.05)/.55*(1-Math.abs(u)/.30);const n=k>.58?4:k>.36?3:0;if(n)put(c,x,y,R.ruby[n])}});
  relief(c,(u,v)=>{const e=Math.hypot(u/.84,(v-.86)/.16)+.3*(sm(u*6+9,v*6+9,65)-.5);return e<1?.24*Math.sqrt(1-e*e)+.08*sm(u*8+5,v*8+5,66):null},'marble',{k:1.1,amb:.14,dif:.80})};
A.diamond=c=>{
  const T=[0,-.90],B=[.0,.90],l=[-.80,-.06],m=[-.10,.14],r=[.80,-.02],k=[.12,-.16];
  const F=[[[T,l,m],.86],[[T,m,r],.60],[[B,l,m],.46],[[B,m,r],.22]];
  each((u,v,x,y)=>{for(const[p,q]of F)if(poly(p,u,v)){let t=q+(sm(u*2.4+9,v*2.4+9,71)-.5)*.22;
      for(const[a,b,s]of[[-.32,-.16,.12],[-.17,-.44,.08],[.30,-.20,.12],[-.30,.26,.10],[.20,.40,.10]]){const p1=u-a,q1=v-b,d=Math.max(q1,-q1*.5+Math.abs(p1)*.866);if(d<s*.5&&d>s*.5-.034)t+=q>.5?-.20:.22} // the little triangles that grow on real diamonds
      if(u>.42&&v>-.30&&v<0&&u-v>.62)t+=.16;if(v>.5&&u<0)t+=.18;
      if(seg(u,v,...T,...m)[0]<.02||seg(u,v,...l,...m)[0]<.02||seg(u,v,...m,...r)[0]<.02)t+=.26;if(seg(u,v,...B,...m)[0]<.02)t+=.22;
      put(c,x,y,col('dia',t,x,y,.55));break}});
  each((u,v,x,y)=>{const a=u+.34,b=v+.40;if((Math.abs(a)<.02&&Math.abs(b)<.20)||(Math.abs(b)<.02&&Math.abs(a)<.20)||Math.hypot(a,b)<.055)put(c,x,y,[255,255,255])})};

// ---- the 7 rock pages: samples you could hold (or, for magma and steam, watch from far away) ----
Object.assign(R,{b0:['#8f6530','#c08f4c','#d3a55f','#e4bd78','#f1d397'],b1:['#4d3527','#7a5541','#8d664e','#a0785c','#b28b6d'],b2:['#8f866c','#c2b798','#d4caab','#e3dabd','#f8f2de'],b3:['#6b2f22','#9c4a35','#b15a41','#c56d50','#d88766'],b4:['#323b47','#4e5b6b','#5d6b7c','#6e7d8e','#8493a2'],
 gran:['#48414a','#6d656d','#8d858c','#ada5a9','#cbc4c2','#e4dfdc'],feld:['#7c4a52','#a86f77','#c9939a','#e2b6b9'],mica:['#17141b','#2c2831','#454049','#6b6570'],glassy:['#6c7078','#9aa0a8','#c4c9ce','#eceff1'],
 bas:['#151214','#282325','#3b3436','#504749','#6b6061','#8b7f7e'],obs:['#07050c','#140e20','#241a35','#3d2f5c','#6b5a96','#b6a8dc','#ffffff'],
 gls:['#3f8a90','#6bb5ba','#97d3d6','#bfe8ea','#e2f8f8','#ffffff'],lav:['#8a1a06','#c02a0a','#e2470c','#f66d14','#ff9626','#ffc04a','#ffe88c'],stm:['#8fa3b4','#aebfcc','#cbd8e1','#e4ecf1','#f7fafc','#ffffff']});
for(const k in R)if(typeof R[k][0]==='string')R[k]=R[k].map(rgb);
const lump=(seed,rx=.84,ry=.70,cy=.04,rough=.16)=>(u,v)=>{const a=Math.atan2(v-cy,u),r=Math.hypot(u/rx,(v-cy)/ry);let e=1+rough*(sm(Math.cos(a)*1.6+5,Math.sin(a)*1.6+5,seed)-.5)*2+rough*.5*(sm(Math.cos(a)*4+5,Math.sin(a)*4+5,seed+1)-.5);const q=r/e;if(q>=1)return null;
  // broken faces: a few flat cuts instead of a ball
  let h=.62*Math.pow(1-Math.pow(q,3.2),.6);const K=2.1,X=Math.floor(u*K+9.3),Y=Math.floor(v*K+9.7);let b=9,nx=0,ny=0,o=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const px=X+i+h2(X+i,Y+j,seed+3),py=Y+j+h2(X+i,Y+j,seed+4),d=Math.hypot(u*K+9.3-px,v*K+9.7-py);if(d<b){b=d;nx=h2(X+i,Y+j,seed+5)-.5;ny=h2(X+i,Y+j,seed+6)-.5;o=h2(X+i,Y+j,seed+7)}}
  return h+nx*u*.42+ny*v*.42+o*.035};
A.sedimentary=c=>{const H=lump(81,.86,.74,.02,.10),bands=['b0','b1','b2','b3','b4','b0','b2'];
  relief(c,(u,v)=>{const h=H(u,v);if(h===null)return null;const f=((v+.10*u+.05*Math.sin(u*4)+.95)*3.6);return h+.030*Math.sin((f-Math.floor(f))*Math.PI)},(u,v)=>bands[cl(Math.floor((v+.10*u+.05*Math.sin(u*4)+.95)*3.6),0,6)],{k:.95,amb:.20,dif:.72,d:.45});
  for(const[a,b,r]of[[-.30,-.20,.10],[.24,-.24,.08],[.02,.62,.07]])each((u,v,x,y)=>{const p=(u-a)/r,q=(v-b)/(r*.75);if(p*p+q*q<1&&q<.5&&c[y*S+x]){const f=Math.floor((Math.atan2(q-.6,p)+Math.PI)*3.2);put(c,x,y,f&1?R.b2[4]:R.b2[1])}});
  each((u,v,x,y)=>{if(c[y*S+x]&&h2(x,y,83)>.965)c[y*S+x]=c[y*S+x].map(q=>Math.round(q*.78))})};
A.granite=c=>{const H=lump(91,.84,.74,.02,.12);relief(c,H,(u,v)=>{const K=7.2,X=Math.floor(u*K),Y=Math.floor(v*K);let b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const d=Math.hypot(u*K-X-i-h2(X+i,Y+j,93),v*K-Y-j-h2(X+i,Y+j,94));if(d<b){b=d;id=h2(X+i,Y+j,95)}}return id>.84?'mica':id<.30?'feld':id<.55?'glassy':'gran'},{k:.95,amb:.22,dif:.70,spec:.12,pow:20,d:.5})};
A.basalt=c=>{const H=lump(101,.86,.70,.04,.13),holes=[];for(let k=0;k<34;k++)holes.push([h2(k,1,102)*1.7-.85,h2(k,2,102)*1.5-.75,.022+h2(k,3,102)*.055]);relief(c,(u,v)=>{let h=H(u,v);if(h===null)return null;for(const[a,b,r]of holes){const d=Math.hypot(u-a,(v-b)*1.2)/r;if(d<1)h-=.075*Math.sqrt(1-d*d)}return h+.02*sm(u*14+9,v*14+9,103)},'bas',{k:1.05,amb:.30,dif:.80,d:.45})};
A.obsidian=c=>{const P=[[-.72,.30],[-.56,-.34],[-.12,-.82],[.40,-.66],[.80,-.10],[.62,.52],[.10,.80],[-.40,.70]];
  relief(c,(u,v)=>{if(!poly(P,u,v))return null;let h=0;for(const[a,b,r,k]of[[-.70,-.70,1.05,1],[.85,-.55,.95,1],[.30,1.0,.95,1],[-.80,.75,.75,1]]){const d=Math.hypot(u-a,v-b);if(d<r)h-=.34*(1-Math.pow(d/r,2))*k-.012*Math.sin(d*30)*(1-d/r)*2}return .6+h},'obs',{k:1.5,amb:.02,dif:.52,spec:.95,pow:16,drop:.02,d:.45});
  each((u,v,x,y)=>{if(!c[y*S+x])return;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(seg(u,v,...a,...b)[0]<.022&&(i<4))put(c,x,y,R.obs[5])}})};
A.glass=c=>{const P=[[-.66,.46],[-.74,-.14],[-.30,-.76],[.30,-.70],[.74,-.18],[.66,.44],[.16,.78]],m=[.02,.02];
  each((u,v,x,y)=>{if(!poly(P,u,v))return;let t=.5;for(let i=0;i<P.length;i++)if(poly([m,P[i],P[(i+1)%P.length]],u,v))t=[.58,.86,.96,.66,.38,.26,.36][i];t+=(sm(u*3+9,v*3+9,111)-.5)*.16;const e=Math.min(...P.map((p,i)=>seg(u,v,...p,...P[(i+1)%P.length])[0]));if(e<.05)t=e<.028?.98:t-.18;for(const p of P)if(seg(u,v,...m,...p)[0]<.016)t+=.16;put(c,x,y,col('gls',t,x,y,.5))});
  for(const[a,b,r]of[[.28,.30,.07],[-.22,.40,.05],[.42,.06,.04],[-.40,.08,.045]])each((u,v,x,y)=>{const d=Math.hypot(u-a,v-b);if(d<r)put(c,x,y,(u-a+v-b)<-r*.3?R.gls[5]:R.gls[1])});
  each((u,v,x,y)=>{if(seg(u,v,-.44,-.16,-.16,-.50)[0]<.045||seg(u,v,-.36,.02,-.26,-.10)[0]<.03)put(c,x,y,R.gls[5])})};
A.magma=c=>{const e=lump(121,.90,.62,.12,.12);each((u,v,x,y)=>{const h=e(u,v);if(h===null)return;const K=2.7,X=Math.floor(u*K+9),Y=Math.floor(v*K*1.25+9);let d1=9,d2=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const d=Math.hypot(u*K+9-X-i-h2(X+i,Y+j,123),v*K*1.25+9-Y-j-h2(X+i,Y+j,124));if(d<d1){d2=d1;d1=d;id=h2(X+i,Y+j,125)}else if(d<d2)d2=d}const g=d2-d1;put(c,x,y,g<.30?col('lav',1-g*2.4+(sm(u*5+9,v*5+9,126)-.5)*.2,x,y,.6):col('bas',.20+(1-d1)*.36+(id-.5)*.22-(u+v)*.10,x,y,.5))});
  for(const[a,b,r]of[[-.22,-.58,.085],[.10,-.80,.06],[.34,-.52,.07],[-.46,-.70,.045],[.52,-.76,.04]])each((u,v,x,y)=>{const d=Math.hypot(u-a,v-b)/r;if(d<1)put(c,x,y,R.lav[d<.4?6:d<.75?5:3])})};
A.steam=c=>{const B=[[-.30,.62,.26],[.22,.66,.28],[-.02,.46,.30],[-.38,.24,.28],[.28,.20,.33],[-.06,.02,.34],[-.46,-.22,.27],[.34,-.28,.34],[-.08,-.42,.34],[.10,-.70,.24]];relief(c,(u,v)=>{let h=0;for(const[a,b,r]of B){const d=1-((u-a)**2+(v-b)**2)/(r*r);if(d>0)h=Math.max(h,Math.sqrt(d)*r)}return h>.03?h+.03*sm(u*6+9,v*6+9,131):null},'stm',{k:.95,amb:.36,dif:.62,drop:.05,d:.6});
  each((u,v,x,y)=>{for(const[a,b]of[[-.76,.10],[.76,.02],[-.70,-.52],[.80,-.56],[-.66,.52],[.68,.50]]){const p=u-a,q=v-b;if(Math.hypot(p*1.1,q<0?q*.62:q)<.055)put(c,x,y,p+q<0?R.water?.[4]||[134,203,234]:[82,170,219])}})};
// ---- 12 x 12 pictures for in the ground. 0-6 is a step in the first ramp, a-g in the second, . is empty ----
const SMALL={
 trilobite:['shell','shell',['...45543....','..4556443...','.450565042..','.445565432..','.222333221..','.455665442..','.233443221..','.455665432..','.233443221..','..4556532...','..2334221...','...45542....']],
 ammonite:['ammo','ammo',['...35543....','..5654432...','.565322343..','.5421143243.','56314654243.','453254321320','344235432310','.34321122200','.23454332100','..234543210.','...233321...','............']],
 fern:['slab','leaf',['..44554433..','.4555444c33.','.45444ccdc3.','.4544cbdac2.','4544cdbccb3.','444ccbbcc33.','.4ccdbccb32.','.44cbbcc432.','.4ccbccb332.','.44bccb4322.','.34a4333322.','..33322222..']],
 shark:['tooth','root',['.dde....dcb.','dedddeddccb.','ddcccccccbb.','.11111111b..','.5653332221.','..56533221..','..56532221..','...565322...','...5653221..','....56322...','.....5322...','......532...']],
 bone:['bone','bone',['.......554..','......55441.','......454354','.....543.441','....5431.10.','...5431.....','..5431......','.45431......','54431.......','4434431.....','.1.4321.....','...210......']],
 amber:['amber','bug',['...12222....','..2664332...','.266433332..','.2643a34432.','2543aa333432','233a3aaa4432','1234abaaa443','123a4a3aa443','.23a3a434a43','.1233445543.','..12344443..','....2222....']],
 quartz:['quartz','rock',['.....5......','.....54.....','....5543..4.','.5..5543.543','.54.5543.542','.543554354.2','..543544542.','4.5535545.2.','543554355425','.54355435432','.bcddddccbb.','..abbbbbaa..']],
 amethyst:['ameth','rock',['...dcccb....','..dcgggcbb..','.dcg4352gcb.','.dg253423gb.','dcg542534gca','dcg3543524gb','ccg2534253gb','.cg4253435ga','.cbg43254gba','..bbg435gba.','...bbgggaa..','.....aaa....']],
 pyrite:['pyrite','pyrite',['......55....','....556655..','..5566555555','.65555555531','.44665555321','.44446633211','.4443362221.','.3444362121.','.4443362155.','654433255655','.446...44311','..4....4431.']],
 gold:['gold','gold',['......33....','..34.3553...','.3665554432.','.4655443443.','.45543445532','345443655432','355436554321','.44335443321','.34433332.1.','..23.44321..','......3321..','............']],
 ruby:['ruby','marble',['....5555....','..55666554..','.5665555544.','.4455555421.','.3344442211.','.3333222211.','.333322211..','.333342211..','..33442211..','.cdd3322cc..','cddddddcccb.','.bccccccbb..']],
 diamond:['dia','dia',['.....55.....','....5543....','...55543....','..5555443...','.555554433..','55555544332.','344554433221','.3444322221.','..34432111..','...343211...','....3221....','.....21.....']]};
// ---- write earth-lab/art.js ----
const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
const CRC=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n});
const crc=b=>{let c=~0;for(const v of b)c=CRC[(c^v)&255]^(c>>>8);return(~c)>>>0};
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),n=Buffer.alloc(4),e=Buffer.alloc(4);n.writeUInt32BE(d.length);e.writeUInt32BE(crc(b));return Buffer.concat([n,b,e])};
function png(c){ // palette PNG, color 0 is see-through
  const pal=[],of=new Map();for(const q of c)if(q&&!of.has(hex(q))){of.set(hex(q),pal.length+1);pal.push(q)}
  const raw=Buffer.alloc((S+1)*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=c[y*S+x];raw[y*(S+1)+1+x]=q?of.get(hex(q)):0}
  const h=Buffer.alloc(13);h.writeUInt32BE(S,0);h.writeUInt32BE(S,4);h[8]=8;h[9]=3;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('PLTE',Buffer.from([0,0,0,...pal.flat()])),chunk('tRNS',Buffer.from([0])),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]).toString('base64')}
const small={},large={};
for(const k in SMALL){const[a,b,rows]=SMALL[k],pal=[];let px='';
  rows.forEach((row,y)=>{if(row.length!==12)throw Error(k+' row '+y+' is '+row.length+' wide');for(const q of row){if(q==='.'){px+='.';continue}
    const r=R[/\d/.test(q)?a:b],h=hex(r[Math.min(/\d/.test(q)?+q:q.charCodeAt(0)-97,r.length-1)]);let i=pal.indexOf(h);if(i<0)i=pal.push(h)-1;px+=i.toString(36)}});
  small[k]={pal,px}}
for(const n of Object.keys(A)){const c=canvas();A[n](c);large[n]='data:image/png;base64,'+png(c)}
fs.writeFileSync(path.join(__dirname,'..','earth-lab','art.js'),'// Made by tools/earth_art.js. Change the drawings there, not here.\nwindow.EARTH_ART='+JSON.stringify({small,large}).replace(/("(?:small|large)":\{)/g,'\n$1\n').replace(/,"(?=\w+":(?:\{"pal|"data))/g,',\n"')+';\n');
