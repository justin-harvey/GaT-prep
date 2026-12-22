// Draws the six "when it was alive" scenes for the Field Guide and writes earth-lab/alive/*.png.
//   node tools/earth_alive.js
// 152 x 88 pixels each. They follow earth-lab/ART.md: light from the upper left, no outlines, short color ramps.
const fs=require('fs'),zlib=require('zlib'),path=require('path');const W=152,H=88;
const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,mx=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const h2=(x,y,s=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const sm=(x,y,s=0)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v);return(h2(X,Y,s)*(1-a)+h2(X+1,Y,s)*a)*(1-b)+(h2(X,Y+1,s)*(1-a)+h2(X+1,Y+1,s)*a)*b};
const fb=(x,y,s)=>(sm(x,y,s)*4+sm(x*2,y*2,s+1)*2+sm(x*4,y*4,s+2))/7;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const C=(p,v,x,y,d=.55)=>{const n=p.length-1;return p[cl(Math.round(cl(v)*n+BAY[(y&3)*4+(x&3)]*d),0,n)]};
const P=(...a)=>a.map(rgb);
const each=f=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)f(x,y)};
const L=(()=>{const v=[-.52,-.68,.62],m=Math.hypot(...v);return v.map(q=>q/m)})();
// ---- shapes give a height, or -1 outside ----
const tube=p=>(x,y)=>{let h=-1;for(let i=0;i<p.length-1;i++){const[a,b,r]=p[i],[c,d,s]=p[i+1],u=c-a,v=d-b,t=cl(((x-a)*u+(y-b)*v)/(u*u+v*v||1)),R=mix(r,s,t),e=Math.hypot(x-a-u*t,y-b-v*t);if(e<R)h=Math.max(h,Math.sqrt(R*R-e*e))}return h};
const ball=(a,b,r,k=1)=>(x,y)=>{const d=Math.hypot(x-a,(y-b)*k);return d<r?Math.sqrt(r*r-d*d):-1};
const poly=(p,hgt=2)=>(x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}if(!c)return-1;let m=99;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j],u=d-a,v=e-b,t=cl(((x-a)*u+(y-b)*v)/(u*u+v*v));m=Math.min(m,Math.hypot(x-a-u*t,y-b-v*t))}return Math.min(hgt,m)};
const curve=(p,n=24)=>{const o=[];for(let i=0;i<p.length-1;i++){const q=[p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(p.length-1,i+2)]];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*q[1][j]+(q[2][j]-q[0][j])*t+(2*q[0][j]-5*q[1][j]+4*q[2][j]-q[3][j])*t*t+(3*q[1][j]-q[0][j]-3*q[2][j]+q[3][j])*t*t*t);o.push([f(0),f(1),Math.max(.4,f(2))])}}o.push(p[p.length-1]);return o};
function paint(c,shapes,ramp,o={}){const h=new Float32Array(W*H).fill(-1),tex=o.tex;for(const s of shapes)each((x,y)=>{const v=s(x+.5,y+.5);if(v>h[y*W+x])h[y*W+x]=v});
  each((x,y)=>{const i=y*W+x;if(h[i]<0)return;const g=(a,b)=>{const q=a<0||b<0||a>=W||b>=H?h[i]:h[b*W+a];return q<0?h[i]-1.6:q};const nx=-(g(x+1,y)-g(x-1,y))/2*(o.k||1),ny=-(g(x,y+1)-g(x,y-1))/2*(o.k||1),m=Math.hypot(nx,ny,1),d=(nx*L[0]+ny*L[1]+L[2])/m;
    let t=(o.amb??.16)+(o.dif??.80)*Math.max(0,d)+(o.spec?Math.pow(Math.max(0,d),18)*o.spec:0)+(tex?tex(x,y,h[i]):0);const r=typeof ramp==='function'?ramp(x,y,h[i]):ramp;if(r)c[i]=o.fade?mx(C(r,t,x,y,o.d),o.fade[0],o.fade[1]):C(r,t,x,y,o.d)})}
const line=(c,p,col,w=.6)=>{const f=tube(p.map(q=>[q[0],q[1],w]));each((x,y)=>{if(f(x+.5,y+.5)>=0)c[y*W+x]=col})};
const dot=(c,x,y,q)=>{if(x>=0&&y>=0&&x<W&&y<H)c[(y|0)*W+(x|0)]=q};
// ---- water, seen from below the surface ----
function sea(c,ramp,sand,floor,seed,far){each((x,y)=>{let t=1-y/H*1.05+(sm(x/26,y/18,seed)-.5)*.14;const ray=Math.sin((x+y*.55)/9+seed)+Math.sin((x+y*.55)/5.3+seed*2);t+=Math.max(0,ray-.7)*.16*(1-y/H);c[y*W+x]=C(ramp,t,x,y,.8);
    const hill=far+5*Math.sin(x/19+seed)+3*Math.sin(x/8);if(y>hill)c[y*W+x]=mx(c[y*W+x],sand[0],.42);
    const f=floor+1.6*Math.sin(x/14+seed)+Math.sin(x/5);if(y>f)c[y*W+x]=C(sand,.42+(y-f)/30+.24*Math.sin((y*2.1+x*.25+3*Math.sin(x/11)))*.6+(h2(x,y,seed)>.93?-.2:0),x,y,.6)})}
const bubbles=(c,l,q)=>{for(const[x,y,r]of l)each((a,b)=>{const d=Math.hypot(a+.5-x,b+.5-y);if(d<r)c[b*W+a]=(a-x)+(b-y)<-r*.4?[240,252,255]:mx(c[b*W+a],q,.45)})};
const fish=(c,x,y,s,q,dir=-1)=>{for(let a=-3;a<=3;a++)for(let b=-1;b<=1;b++)if(Math.abs(a)/3+Math.abs(b)/1.5<=1.05)dot(c,x+a*s,y+b,b<0?mx(q,[255,255,255],.25):q);dot(c,x-dir*4*s,y-1,q);dot(c,x-dir*4*s,y+1,q)};
const S={};
S.trilobite=c=>{
  sea(c,P('#0d4a5c','#14677a','#1f8794','#3da8ad','#73c9c4','#b5e6da'),P('#6d6148','#8f7f5c','#b19f74','#cfbd90','#e6d8b0'),66,2,50);
  // sea lilies: animals on stalks
  for(const[x,y,h,s,f]of[[17,72,36,1,0],[27,70,24,.8,.25],[133,69,30,.9,.15],[142,73,40,1.1,0]]){const st=curve([[x,y,.9],[x+3*s,y-h*.5,.9],[x-1*s,y-h,.9]]);paint(c,[tube(st)],P('#8a4a4a','#b86a5e','#dc9478'),{fade:[[31,135,148],f]});for(let k=-4;k<=4;k++)paint(c,[tube(curve([[x-s,y-h,1.1],[x-s+k*1.5*s,y-h-5*s,1],[x-s+k*2.6*s,y-h-(11-Math.abs(k)*.9)*s,.5]],8))],P('#a83e4e','#d8605f','#f29a7c','#ffd0a0'),{fade:[[31,135,148],f]})}
  const sh=P('#3a1f16','#5f3420','#8a5230','#b47844','#d8a463','#f4d295');
  // a small friend further back
  paint(c,[(x,y)=>{const e=Math.hypot((x-126)/9,(y-65)/7);return e<1&&y<66?6*Math.sqrt(1-e*e):-1}],sh,{k:.8,fade:[[31,135,148],.35],tex:(x)=>x%2?-.10:.04});
  // feelers and legs
  line(c,curve([[45,60,.6],[34,52,.6],[25,54,.6],[18,60,.6]],10),rgb('#5f3420'),.55);line(c,curve([[46,62,.6],[36,59,.6],[29,63,.6],[24,69,.6]],10),rgb('#8a5230'),.55);
  for(let k=0;k<12;k++){const x=50+k*4.7,lift=k%3===0?2:0;line(c,[[x,66],[x-2.5,70-lift],[x-4.5,74-lift]],rgb(k%2?'#5f3420':'#3a1f16'),.75)}
  const dome=(x,y)=>{const e=Math.hypot((x-79)/36,(y-66)/27);if(y>67.5||e>=1)return-1;const ax=y-66+27*Math.sqrt(1-((x-79)/36)**2);let h=17*Math.sqrt(1-e*e);const seg=(x-58+(y-50)*.10)/4.3,f=seg-Math.floor(seg);if(x>58&&x<104)h+=1.1*Math.sin(Math.PI*f);if(ax<9)h+=1.6*Math.sqrt(1-Math.pow(ax/9,2));if(ax>=9&&ax<10.3)h-=1.2;return h};
  const head=(x,y)=>{const e=Math.hypot((x-57)/16.5,(y-66)/22);return e<1&&y<68&&x<62?11+7*Math.sqrt(1-e*e):-1};
  paint(c,[tube([[60,65,2],[74,69,1.2],[84,70.5,.5]])],sh,{});paint(c,[dome,head],sh,{k:.62,amb:.10,dif:.86,spec:.16,d:.5});
  paint(c,[ball(56,54,4.6)],sh,{k:.7,amb:.25});each((x,y)=>{const d=Math.hypot(x+.5-55.5,(y+.5-54)*1.1);if(d<3)c[y*W+x]=(x+y)&1?rgb('#1a1012'):rgb('#4a3230');if(Math.hypot(x+.5-54.5,y+.5-53)<.9)c[y*W+x]=[255,244,220]});
  bubbles(c,[[40,34,1.8],[44,24,1.3],[38,15,2.2],[96,20,1.5],[101,11,1.1]],[180,235,230])};
S.ammonite=c=>{
  sea(c,P('#0b2f5c','#124680','#1d63a3','#3787c2','#6bb1da','#aedcf0'),P('#2e4a5e','#42647a','#5d8295','#83a5b0'),80,5,70);
  for(const[x,y]of[[118,16],[126,20],[122,25],[133,14],[136,22],[129,28]])fish(c,x,y,1,rgb('#9cc7dd'),1);
  const cx=84,cy=39,g=.085,turn=2*Math.PI,R0=31,start=2.62;
  const at=(x,y)=>{const u=x-cx,v=y-cy,r=Math.hypot(u,v);let th=((( -Math.atan2(v,u)+start)%turn)+turn)%turn;let out=R0*Math.exp(-g*th);if(r>out)return null;let lap=0;while(lap<6&&r<out*Math.exp(-g*turn)){out*=Math.exp(-g*turn);lap++}return[r,th+lap*turn,out]};
  // soft body first, so the shell sits over it
  const bx=cx+Math.cos(-start)*0+Math.cos(start)*24.5,by=cy+Math.sin(start)*24.5;const flesh=P('#8c2f3a','#b84a48','#dd7059','#f39a76','#ffc79c');
  const arms=[[-34,-8,-6],[-38,-1,-8],[-40,6,-4],[-37,13,4],[-31,19,8],[-24,23,9],[-42,2,3],[-28,-12,-5]];
  arms.forEach(([dx,dy,b],k)=>paint(c,[tube(curve([[bx-3,by+3+k*.3,2.6],[bx-14,by+4+dy*.35,1.9],[bx-24,by+4+dy*.8+b*.4,1.3],[bx+dx,by+4+dy+b,.55]],12))],flesh,{amb:k%2?.02:.18}));
  paint(c,[tube([[bx+5,by-1,9.5],[bx-6,by+3,8]])],flesh,{k:.8,spec:.1});
  const H1=(x,y)=>{const p=at(x,y);if(!p)return-1;const[r,ph,out]=p,inn=out*Math.exp(-g*turn),w=out-inn,q=(r-inn)/w;if(out<2.4)return 3;const dome=Math.sqrt(Math.max(0,1-(q*2-1)**2));return w*(.52*dome+.10*Math.abs(Math.sin(ph*8+q*.8))*Math.min(1,dome*1.5))+3};
  paint(c,[H1],(x,y)=>{const p=at(x+.5,y+.5);if(!p)return null;const q=(p[0]/p[2]);const band=Math.sin(p[1]*4+3*Math.sin(q*9))>.18;return band?P('#4a1f14','#7a3520','#a8522e','#d07a46','#eeae74'):P('#8a6a44','#bd9663','#e2c18c','#f6e2b8','#fffaea')},{k:1.0,amb:.16,dif:.78,spec:.18,d:.5});
  // eye
  const ex=bx-5,ey=by-1;each((x,y)=>{const d=Math.hypot(x+.5-ex,y+.5-ey);if(d<3.9)c[y*W+x]=d>2.9?rgb('#ffe6b0'):rgb('#1c1420');if(Math.hypot(x+.5-ex+1,y+.5-ey+1.1)<1)c[y*W+x]=[255,255,255]});
  bubbles(c,[[20,20,1.6],[25,12,1.1],[138,42,1.4],[52,10,1.2]],[190,225,245])};
S.fern=c=>{
  each((x,y)=>{const t=.95-y/H*.75+(fb(x/30,y/22,3)-.5)*.3;c[y*W+x]=C(P('#2c5a48','#4a8062','#79a97c','#aecb98','#dfe6b8','#fbf3cf'),t,x,y,.8)});
  // giant trunks fading into mist
  const mist=[190,212,166];for(const[x,w,f]of[[12,5,.62],[52,4,.72],[98,4.5,.68],[139,6,.55],[30,7,.35],[121,8,.28]]){paint(c,[(a,b)=>{const e=Math.abs(a-x-Math.sin(b/20)*.8)/(w*(1+b/H*.25));return e<1?w*Math.sqrt(1-e*e):-1}],P('#2f2a22','#4a4032','#6b5c44','#8c7a58','#ab9870'),{fade:[mist,f],tex:(a,b)=>((a-x+b*.9+90)%5<1.1||(x-a+b*.9+90)%5<1.1)?-.22:.04})}
  // tree ferns behind
  const frond=(p,n,len,ramp,o={})=>{const q=curve(p,Math.ceil(n/(p.length-1)));q.forEach(([x,y],i)=>{if(!i||i>=q.length-1)return;const t=i/q.length,a=Math.atan2(q[i+1][1]-q[i-1][1],q[i+1][0]-q[i-1][0]),l=len*Math.pow(Math.sin(Math.PI*(.12+t*.86)),.7);for(const s of[-1,1]){const b=a+s*1.18,ex=x+Math.cos(b)*l,ey=y+Math.sin(b)*l+l*.18;paint(c,[tube([[x,y,o.w||.95],[(x+ex)/2,(y+ey)/2,o.w||1.05],[ex,ey,.45]])],ramp,{amb:(s*Math.cos(a)>0?.34:.10)+(o.b||0),dif:.55,fade:o.fade})}});line(c,q.map(v=>[v[0],v[1]]),o.fade?mx(ramp[0],o.fade[0],o.fade[1]):ramp[0],.55)};
  const G=P('#17331d','#255129','#3b7534','#5b9a41','#8fc256','#c8e07c');
  for(const[x,y,s,f]of[[74,30,1,.5]]){paint(c,[tube([[x,y,1.6],[x+2,72,2.6]])],P('#3a2f22','#5d4a34','#7d6647'),{fade:[mist,f]});for(let k=0;k<7;k++){const a=-Math.PI*(.06+k*.147);frond([[x,y,1],[x+Math.cos(a)*13*s,y+Math.sin(a)*8*s,1],[x+Math.cos(a)*24*s,y+Math.sin(a)*4*s+7*s,1]],12,4,G,{fade:[mist,f],w:.8})}}
  each((x,y)=>{const f=71+2*Math.sin(x/17)+1.2*Math.sin(x/6);if(y>f)c[y*W+x]=C(P('#1d2a18','#2f4422','#48632c','#6d8a3c'),.62-(y-f)/26+(sm(x/3,y/2,8)-.5)*.6,x,y)});
  // the fern itself
  for(const p of[[[76,76,1],[52,52,1],[26,48,1],[8,62,1]],[[76,76,1],[100,50,1],[126,46,1],[145,61,1]],[[75,76,1],[60,42,1],[40,26,1],[20,28,1]],[[77,76,1],[92,42,1],[112,26,1],[132,30,1]],[[76,76,1],[74,46,1],[66,22,1],[52,8,1]],[[76,76,1],[82,46,1],[90,22,1],[104,9,1]]])frond(p,30,8.5,G);
  // new leaves still curled up
  for(const[x,h,d]of[[70,15,-1],[84,12,1]]){const q=[];for(let k=0;k<26;k++){const a=k/26*Math.PI*3.2,r=4.2*(1-k/30);q.push([x+d*(4.4-Math.cos(a)*r),76-h-Math.sin(a)*r,1.1])}paint(c,[tube([[76,77,1.3],[x,76-h,1.3]]),tube(q)],P('#3f6b2c','#6b9a3e','#a3c95a','#d6ec8e'),{amb:.25})}};
S.shark=c=>{
  sea(c,P('#0a2c5a','#0f4583','#1a66ab','#3a90cc','#76bfe4','#c3e8f6'),P('#24466a','#355d82','#4f7c9c','#749db4'),82,9,72);
  for(const[x,y]of[[14,66],[21,70],[28,65],[34,71],[41,67],[24,75]])fish(c,x,y,1,rgb('#f3c65a'),-1);
  const G=P('#22344a','#34506c','#4d7090','#7195b0','#9dbccd','#cfe2ea'),fin=P('#1d2d42','#2c455f','#446483','#678aa6','#93b2c5'),B=P('#7d95a6','#aabdc8','#d3dfe4','#f3f7f7','#ffffff');
  paint(c,[poly([[104,52],[112,62],[115,62],[113,51]],1.4),poly([[72,51],[88,66],[92,65],[84,49]],1.6)],fin,{amb:.05,dif:.6});
  paint(c,[poly([[66,32],[82,14],[87,15],[87,33]],1.8),poly([[106,39],[112,33],[114,34],[114,41]],1.2),poly([[122,44],[143,20],[147,21],[137,45],[143,60],[139,61],[123,49]],1.8)],fin,{amb:.18});
  const sp=curve([[17,41,1.2],[25,40.5,4.6],[38,40,8.6],[56,40,11.6],[76,41,11.4],[96,43,8.2],[114,44.6,4.8],[128,45.6,2.6]],16),mid=x=>{let b=sp[0];for(const q of sp)if(Math.abs(q[0]-x)<Math.abs(b[0]-x))b=q;return b};
  paint(c,[tube(sp)],(x,y)=>{const m=mid(x);return y+.5>m[1]+m[2]*.24+1.1*Math.sin(x/4.2)+.6*Math.sin(x/1.9)?B:G},{k:.95,amb:.20,dif:.78,spec:.12,d:.5});
  paint(c,[poly([[52,47],[62,69],[67,70],[68,48]],1.8)],fin,{amb:.22});
  for(let k=0;k<5;k++)line(c,curve([[44+k*2.6,36,1],[45.4+k*2.6,40,1],[44.6+k*2.6,45,1]],6),rgb('#22344a'),.45);
  line(c,curve([[22,45.4,1],[28,47.6,1],[36,46.6,1]],10),rgb('#3a2030'),.6);for(let k=0;k<6;k++)dot(c,24+k*2,46+(k>1&&k<5?1:0),[255,255,255]);
  each((x,y)=>{const d=Math.hypot(x+.5-29.5,y+.5-38.5);if(d<2.1)c[y*W+x]=rgb('#0c1018');if(d<2.1&&x===28&&y===37)c[y*W+x]=[255,255,255]});dot(c,20,42,rgb('#22344a'));
  bubbles(c,[[58,12,1.4],[62,7,1],[118,70,1.3]],[200,232,246])};
S.bone=c=>{
  each((x,y)=>{c[y*W+x]=C(P('#5fa8d8','#8cc4e4','#b9dfec','#dcebe0','#f8e9c4'),y/58,x,y,.8)});
  each((x,y)=>{const d=Math.hypot(x-122,y-14);if(d<6)c[y*W+x]=rgb('#fff4cc');else if(d<8)c[y*W+x]=rgb('#ffe69e')});
  // volcano on the horizon
  each((x,y)=>{const e=Math.abs(x-70)/1.7;if(y>30+e&&y>31&&y<62)c[y*W+x]=x<70?rgb('#8fa9b6'):rgb('#7b95a5')});paint(c,[ball(70,26,3.4),ball(75,21,4.6),ball(82,17,5.6),ball(91,14,6)],P('#a9b4bd','#c4ccd1','#dfe3e2','#f3f3ec'),{k:.7,amb:.3});
  each((x,y)=>{const a=52+3*Math.sin(x/16)+2*Math.sin(x/7),b=60+2*Math.sin(x/20+2);if(y>a)c[y*W+x]=C(P('#6d9f86','#7fb193'),h2(x>>1,y>>1,4),x,y);if(y>b)c[y*W+x]=C(P('#4f8a4c','#66a256','#86ba64','#a8cf78'),.75-(y-b)/40+(sm(x/5,y/2,6)-.5)*.5,x,y)});
  const pine=(x,y,s,f)=>{paint(c,[tube([[x,y,1.3*s],[x,y-20*s,.8*s]])],P('#3b2a1e','#5c4330','#7d5e42'),{fade:f});for(let k=0;k<6;k++)paint(c,[(a,b)=>{const t=(b-(y-(26-k*3.4)*s))/(5.4*s),w=(2.4+k*1.55)*s*t;return t>0&&t<1&&Math.abs(a-x)<w+(h2(a|0,b|0,9)-.5)*1.6?2.2*(1-Math.abs(a-x)/(w+1)):-1}],P('#1c4632','#2b633c','#45854a','#6fab5c'),{amb:.24,fade:f})};
  pine(104,60,.62,[[185,215,205],.35]);pine(114,61,.75,[[185,215,205],.25]);pine(145,64,.9,[[185,215,205],.12]);pine(12,78,2.25);
  const skin=P('#3c3524','#5b5034','#7d6f46','#a3935f','#c8b983','#e6dbb0'),far=P('#2c2719','#443c28','#5e5437','#7a6d49');
  const leg=(x0,y0,x1,y1,r)=>tube([[x0,y0,r*1.35],[(x0+x1)/2+.5,(y0+y1)/2,r*.95],[x1,y1-2,r],[x1-.6,y1-1,r*1.1]]);
  paint(c,[leg(74,56,71,79,3.7),leg(110,55,114,79,4)],far,{amb:.12});
  const body=curve([[33,17,2.5],[38,17,2.9],[47,24,3.5],[58,36,5.2],[72,45,10],[92,46,14],[108,48,11.5],[124,54,6.2],[138,61,3],[149,66,1]],14);
  const clip=f=>(x,y)=>y<80?f(x,y):-1;
  paint(c,[tube(body),clip(leg(82,55,84,81,4.6)),clip(leg(100,55,101,81,5.2)),tube([[30,18,3.3],[25,20,2.3]])],skin,{k:.95,amb:.12,dif:.86,d:.5,tex:(x,y,h)=>{let b=body[0];for(const q of body)if(Math.abs(q[0]-x)<Math.abs(b[0]-x))b=q;const up=(b[1]-y)/b[2];return(up>.35&&sm(x/3.4,y/7,14)>.56?-.20:0)+(up<-.45&&y<62?.10:0)+(sm(x/1.5,y/1.5,15)-.5)*.10}});
  for(const x of[81,84,87,98,101,104])dot(c,x-2,79,rgb('#f0e6c4'));
  each((x,y)=>{if(Math.hypot(x+.5-30.5,y+.5-16.5)<1.3)c[y*W+x]=rgb('#17120c')});dot(c,30,15,[255,255,255]);line(c,[[23.5,21],[28,21]],rgb('#3c3524'),.4);
  for(const[x,y]of[[21,20],[20,22],[22,22],[19,21]])dot(c,x,y,rgb('#8fc256'));
  // ferns up front
  for(const[x,y,s]of[[42,86,1],[132,87,1.2],[62,88,.8]])for(let k=0;k<7;k++){const a=-Math.PI*(.1+k*.133);line(c,curve([[x,y,1],[x+Math.cos(a)*6*s,y+Math.sin(a)*8*s,1],[x+Math.cos(a)*12*s,y+Math.sin(a)*8*s+2,1]],8),rgb(k%2?'#2f6b34':'#5a9a44'),.8)}};
S.amber=c=>{
  each((x,y)=>{c[y*W+x]=C(P('#244a34','#3a6b42','#5f9354','#93bb68','#cddc8c'),.30+.55*fb(x/20,y/18,11)+(x-90)/260,x,y,.9)});
  for(const[a,b,r]of[[132,16,9],[146,40,7],[118,30,5],[138,66,10],[124,82,6]])each((x,y)=>{if(Math.hypot(x-a,y-b)<r)c[y*W+x]=mx(c[y*W+x],[232,240,166],.34)});
  // tree trunk close up
  const edge=y=>112+5*Math.sin(y/17+1)+2*Math.sin(y/6),bark=P('#4a2f1c','#6b482c','#8b633f','#aa7f54','#c69d6e','#dcb98a');
  const plate=(x,y)=>{const u=x/9+1.2*sm(y/16,x/40,21),v=y/19+sm(x/14,y/30,22);const X=Math.floor(u),fy=v+h2(X,0,23)*3,Y=Math.floor(fy),fu=u-X,fv=fy-Y;return Math.min(Math.min(fu,1-fu)*9,Math.min(fv,1-fv)*14)};
  paint(c,[(x,y)=>x<edge(y)?10+Math.min(3.2,plate(x,y)*1.25)+2.2*Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,(edge(y)-x)/16),2)))*3+sm(x/2,y/5,24)*1.1:-1],bark,{k:.50,amb:.16,dif:.84,d:.6});
  // moss
  each((x,y)=>{if(x<edge(y)-1&&sm(x/8,y/9,27)>.70&&x<34)c[y*W+x]=C(P('#355a2a','#55843a','#86b04e'),h2(x,y,28),x,y)});
  // golden sap running down and pooling in a drop
  const sap=P('#8a3a06','#c0600c','#e88a18','#fbb53a','#ffd976','#fff6cf');
  paint(c,[tube(curve([[36,-3,3.5],[39,14,4.4],[35,30,5],[38,46,6.4],[37,60,9.5],[37,65,10.5]],10)),tube(curve([[52,-3,2],[50,10,2.4],[53,22,3.4],[53,26,3.8]],8))],sap,{k:.85,amb:.20,dif:.62,spec:.55,d:.5,tex:(x,y)=>(x>38?.12:0)});
  each((x,y)=>{if(Math.hypot((x-32.5)/1.6,(y-59)/4)<1||Math.hypot((x-36)/1,(y-18)/4)<1)c[y*W+x]=[255,252,232]});
  // the winged insect, out for a walk
  const ink=P('#140b08','#2c1710','#5a2a18','#8e4a26','#c77b45'),leg=rgb('#1c0f0a');
  each((x,y)=>{const e=Math.hypot((x-86)/24,(y-62)/5);if(e<1&&x<edge(y)-2)c[y*W+x]=mx(c[y*W+x],[40,22,14],.35)}); // its shadow
  for(const[a,b,d,e,f,g]of[[74,55,66,48,59,53],[79,57,75,66,67,72],[85,57,88,67,83,74],[77,52,69,42,62,42],[86,57,96,66,98,74]])line(c,[[a,b],[d,e],[f,g]],leg,.85);
  const wing=(p,k)=>each((x,y)=>{const h=poly(p,3)(x+.5,y+.5);if(h>=0)c[y*W+x]=h<.95?rgb('#fff6d8'):mx(c[y*W+x],[252,246,222],k)});
  wing([[82,47],[86,30],[96,17],[104,16],[104,27],[95,40],[86,49]],.50);
  wing([[84,48],[96,36],[108,29],[113,32],[110,41],[98,48],[87,51]],.62);
  for(const p of[[[84,46],[99,21]],[[88,42],[101,28]],[[86,49],[109,35]]])line(c,p,rgb('#d8c48e'),.4);
  paint(c,[tube([[87,54,2.2],[93,55,5.2],[101,57,6],[108,59.5,4],[112,61,1.2]]),ball(80,52,5.6),ball(69,50,4.9)],ink,{k:.85,amb:.18,dif:.72,spec:.40,d:.45,tex:(x)=>x>90&&x%4===0?-.22:0});
  line(c,curve([[66,47,1],[59,40,1],[52,42,1]],8),leg,.6);line(c,curve([[68,46,1],[63,36,1],[57,32,1]],8),leg,.6);
  each((x,y)=>{const d=Math.hypot(x+.5-67.3,y+.5-49);if(d<1.9)c[y*W+x]=rgb('#e88a18')});dot(c,66,48,[255,246,214])};
const out={};for(const k of['trilobite','ammonite','fern','shark','bone','amber']){const c=new Array(W*H).fill([0,0,0]);S[k](c);out[k]=c}
// ---- write small palette PNGs ----
const CRC=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n});
const crc=b=>{let c=~0;for(const v of b)c=CRC[(c^v)&255]^(c>>>8);return(~c)>>>0};
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),n=Buffer.alloc(4),e=Buffer.alloc(4);n.writeUInt32BE(d.length);e.writeUInt32BE(crc(b));return Buffer.concat([n,b,e])};
const dir=path.join(__dirname,'..','earth-lab','alive');fs.mkdirSync(dir,{recursive:true});
for(const k in out){const pal=[],of=new Map(),raw=Buffer.alloc((W+1)*H);
  out[k].forEach((q,i)=>{q=q.map(v=>cl(Math.round(v),0,255));const h=q.join();if(!of.has(h)){of.set(h,pal.length);pal.push(q)}raw[((i/W)|0)*(W+1)+1+i%W]=of.get(h)});
  if(pal.length>256)throw Error(k+' has '+pal.length+' colors');
  const h=Buffer.alloc(13);h.writeUInt32BE(W,0);h.writeUInt32BE(H,4);h[8]=8;h[9]=3;
  fs.writeFileSync(path.join(dir,k+'.png'),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('PLTE',Buffer.from(pal.flat())),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]))}
