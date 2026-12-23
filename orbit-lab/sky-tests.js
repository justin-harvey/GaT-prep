// Sky Lab checks: open sky.html?test. Nothing here touches the real save.
(async()=>{
const S=SKYSIM,Y=SKYTOURS,A=SEAWORLD.air,G=__sky,out=window.__results=[],ok=(name,v,detail='')=>{out.push({name,ok:!!v,detail:String(typeof detail==='object'?JSON.stringify(detail):detail)});console.info((v?'ok ':'FAIL ')+name+' '+(typeof detail==='object'?JSON.stringify(detail):detail))},rest=()=>new Promise(r=>setTimeout(r,0));
const open={land:()=>-1,dry:()=>false,solid:()=>false,top:()=>0,mid:[0,0],reach:1e6,lane:{x:0,y:0,h:0,len:330,wide:56}},run=(p,sec,f=()=>({x:0,y:0}),env=open)=>{for(let t=0;t<sec;t+=1/60)S.step(p,f(p),env,1/60);return p};
// ---------- Flying ----------
{let p=S.make({y:-150,thr:1}),t=0;while(p.wet&&t<20){S.step(p,{x:0,y:1},open,1/60);t+=1/60}ok('Takeoff takes a few seconds and fits in the lane',t>2.5&&t<8&&p.y<150,t.toFixed(1)+' s');
 p=run(S.make({y:-150,thr:1}),14);ok('She takes off even if he forgets the stick',!p.wet,p.z.toFixed(0)+' m');
 p=run(S.make({y:-150,thr:0}),10,()=>({x:0,y:1}));ok('No engine, no takeoff',p.wet&&p.v<.5);
 const air=o=>S.make({z:120,v:40,thr:.5,wet:false,...o});p=run(air(),20);ok('Hands off, she flies level',Math.abs(p.z-120)<12&&Math.abs(p.roll)<.02,p.z.toFixed(0));
 p=run(air(),3,()=>({x:1,y:0}));ok('Stick right turns right',p.h>30&&p.h<220,p.h.toFixed(0));p=run(air(),3,()=>({x:-1,y:0}));ok('Stick left turns left',p.h>140&&p.h<330,p.h.toFixed(0));
 const v0=run(air(),1).v,up=run(air(),3,()=>({x:0,y:1})),dn=run(air({z:300}),3,()=>({x:0,y:-1}));ok('Climbing slows her down and diving speeds her up',up.v<v0-3&&dn.v>v0+3,[up.v,v0,dn.v].map(x=>Math.round(x)));
 p=air({thr:0});let n=0;while(!p.wet&&n++<20000)S.step(p,{x:0,y:0},open,1/60);const e=p.events.find(v=>v.k==='land');ok('Lever down: she glides to the water all by herself, softly',p.wet&&e&&e.down<3,e);
 p=air({z:3000});p.z=S.CEIL-10;run(p,20,()=>({x:0,y:1}));ok('She stops climbing at the top of the sky',p.z<S.CEIL+15,p.z.toFixed(0));
 for(const k of['loop','roll']){p=air({trick:{k,t:0,side:1}});const h=p.h;run(p,5);ok(`A ${k} ends level, facing the same way`,!p.trick&&Math.abs(p.pitch)<.05&&Math.abs(p.roll)<.05&&Math.abs(S.wrap(p.h-h))<2&&p.z>70,[p.pitch,p.roll,p.z].map(x=>x.toFixed(2)))}
 ok('A soft, straight landing scores more than a hard, crooked one',S.judge({x:0,y:-60,h:0},open,1).score>S.judge({x:20,y:100,h:40},open,6).score+30);
 const r={x:0,y:0,z:50,h:0,r:18},c=(a,b)=>S.crossed({x:a[0],y:a[1],z:a[2]},{x:b[0],y:b[1],z:b[2]},r);ok('Rings count from the front only',c([0,-5,50],[0,5,50])===1&&c([0,5,50],[0,-5,50])===0&&c([30,-5,50],[30,5,50])===-1&&c([400,-5,50],[400,5,50])===0);
 const wall={...open,solid:(x,y,z)=>y>200&&y<240&&z<100,top:(x,y)=>y>180&&y<260?100:0};p=air({z:40,y:100});run(p,12,()=>({x:0,y:0}),wall);const b=p.events.filter(v=>v.k==='boing').length;ok('Flying at a tower: she pulls up or bounces over it, and keeps flying',!p.wet&&p.y>300&&isFinite(p.z)&&b<=1,{b,y:Math.round(p.y),z:Math.round(p.z)});
 p=air({z:40,y:100});for(let t=0;t<12;t+=1/60)S.step(p,{x:0,y:0},wall,1/60,false);ok('The same with no helper: boing, up and over',!p.wet&&p.y>300&&p.events.some(v=>v.k==='boing'),Math.round(p.y))}
// ---------- Words ----------
for(const n of Y.ORDER)for(const s of Y.TOURS[n].sights)ok(`${Y.title(n)}, ${s[0]}: the fact is short`,s[5].length<=100&&s[5].split(' ').length<=20,s[5].length);
ok('Every city is on the list once',Y.ORDER.length===12&&new Set(Y.ORDER).size===12&&Y.ORDER.every(n=>Y.TOURS[n]&&SEAWORLD.city.CITY[n]));
// ---------- Every tour, flown for real by the game with hands off the stick ----------
const draw=A.draw,quick=(p,s,dt)=>{A.px=p.x;A.py=p.y};
for(const n of Y.ORDER){A.draw=draw;G.start(n);const R=G.R,E=R.env,L=E.lane,a=L.h*S.D;let bad=[];for(let i=-.5;i<=.5;i+=.05)for(const k of[-.5,0,.5]){const x=L.x+Math.sin(a)*L.len*i+Math.cos(a)*L.wide*k,y=L.y+Math.cos(a)*L.len*i-Math.sin(a)*L.wide*k;if(E.land(x,y)>=0||E.solid(x,y,3)||E.solid(x,y,20))bad.push(i.toFixed(2))}ok(`${Y.title(n)}: the takeoff lane is open water`,!bad.length,bad);
 bad=[];G.plan.rings.forEach((r,i)=>{const c=Math.cos(r.h*S.D),s=Math.sin(r.h*S.D);for(let q=0;q<8;q++){const t=q/8*6.283,o=Math.cos(t)*r.r*.72,z=r.z+Math.sin(t)*r.r*.72,x=r.x+c*o,y=r.y-s*o;if(z<1.5||E.solid(x,y,z)||E.land(x,y)>z){bad.push(i+1);break}}});ok(`${Y.title(n)}: nothing is stuck in a ring`,!bad.length,bad);
 for(const s of G.plan.sights){const d=Math.min(...G.plan.rings.map(r=>Math.hypot(r.x-s.x,r.y-s.y)));ok(`${Y.title(n)}: the tour passes ${s.name}`,d<s.near+20,Math.round(d))}
 A.draw=quick;for(const speed of[.5,1]){G.start(n);let t=0,boings=0,h=G.p;G.thr(1);const step=S.step;while(!G.done&&t<230){const p=G.p;if(p.wet&&G.phase==='takeoff'){G.thr(1);G.inp.sy=1}else{G.inp.sy=0;G.thr(G.phase==='land'||G.phase==='done'?0:speed)}G.frame(1/30);t+=1/30;if(p.hop&&!p.was)boings++;p.was=!!p.hop;if(!isFinite(p.x+p.y+p.z)){t=999}}
  ok(`${Y.title(n)}: hands off at ${speed===1?'full':'half'} speed, the whole tour works`,G.done&&G.got>=G.plan.rings.length-(speed===1?2:0)&&!boings&&G.seen.size===G.plan.sights.length,{rings:G.got+'/'+G.plan.rings.length,boings,seen:G.seen.size,s:Math.round(t),land:G.down&&[G.down.inLane,G.down.score]});if(speed===.5)ok(`${Y.title(n)}: she lands between the buoys`,G.down&&G.down.inLane,G.down&&G.down.score)}
 ok(`${Y.title(n)}: the stars are saved`,G.P.stars[n]===3,G.P.stars[n]);await rest()}
// ---------- A wild pilot: mash everything for a while in every city ----------
let seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;for(const n of Y.ORDER){G.start(n,rnd()<.5);let worst=0,stuck=0,last=[0,0];for(let i=0;i<30*70;i++){const p=G.p;if(i%25===0){G.inp.sx=rnd()*2-1;G.inp.sy=rnd()*2-.9;G.thr(rnd()<.8?1:rnd())}if(i%310===300)G.trick(rnd()<.5?'loop':'roll');G.frame(1/30);worst=Math.max(worst,Math.hypot(p.x-G.R.env.mid[0],p.y-G.R.env.mid[1]));if(!isFinite(p.x+p.y+p.z+p.v+p.h))break}const p=G.p;ok(`${Y.title(n)}: a wild pilot never breaks it`,isFinite(p.x+p.y+p.z+p.v)&&p.z>0&&p.z<S.CEIL+60&&worst<G.R.env.reach+420,{far:Math.round(worst),z:Math.round(p.z)})}
A.draw=draw;G.start('Sydney');for(const m of[0,1,2]){A.cam.mode=m;G.frame(1/30);const c=SEAWORLD.cam().position;ok('The camera works, view '+(m+1),isFinite(c.x+c.y+c.z)&&c.y>.5)}
for(const k of['sunset','night','day']){document.getElementById('sunB').click();for(let i=0;i<30;i++)G.frame(1/30);ok('Time of day: '+k,G.sun===k&&isFinite(SEAWORLD.cam().position.y))}
ok('Progress is kept inside the Orbit Lab save',G.saved&&Object.keys(G.saved().air.stars).length===12);document.getElementById('menuB').click();ok('Pause stops the plane',G.paused);const z=G.p.t;G.frame(.05);ok('Nothing moves while paused',G.p.t===z);document.getElementById('mG').click();ok('Keep flying',!G.paused);
G.home();ok('Back to the city list',!document.getElementById('home').hidden&&document.querySelectorAll('.city').length===12);for(let i=0;i<30*40;i++){A.draw=i%60?quick:draw;G.frame(1/30)}ok('The plane behind the list keeps flying',!G.p.wet&&G.p.z>30,Math.round(G.p.z));A.draw=draw;
window.__done=true;const bad=out.filter(r=>!r.ok);document.title=bad.length?`${bad.length} problems`:`All ${out.length} checks passed`;console.info(document.title)
})();
