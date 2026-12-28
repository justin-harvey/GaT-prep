// Helpers for checking the newer animal games: a robot player, someone who mashes every button, and a list of results in window.__results.
window.ANIMALCHECKS=(G,A,S)=>{
const W=SEAWORLD,R=window.__results=[],$=i=>document.getElementById(i),D=Math.PI/180,gl=W.gl(),paint=gl.render,ok=(name,pass,detail)=>R.push({name,ok:!!pass,detail:detail===undefined?'':typeof detail==='object'?JSON.stringify(detail):String(detail)});gl.render=()=>{};
let seed=23;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,C={R,ok,rnd,$,D,time:0,frame:null};
const calm=C.calm=()=>{G.inp.sx=G.inp.sy=0;G.press(false)},step=C.step=()=>{G.frame(1/30);C.time+=1/30;if(C.frame)C.frame()};
// plays until something happens. do_ runs before every picture
C.until=(do_,done,max=60)=>{let q=0;while(!done()&&q<max){do_();step();q+=1/30}return!!done()};
// steers to a place. slow: how close he starts to slow down
C.go=(c,near=.6,slow=3)=>{const p=G.p,d=Math.hypot(c.x-p.x,c.y-p.y);if(d<near){G.inp.sx=G.inp.sy=0;return true}const a=(Math.atan2(c.x-p.x,c.y-p.y)/D-(A.cam.a||0))*D,k=Math.min(1,d/slow+.25);G.inp.sx=Math.sin(a)*k;G.inp.sy=Math.cos(a)*k;return false};
// walks around things that are in the way
C.walk=(c,near,slow)=>{const p=G.p;C.last=C.last||{x:p.x,y:p.y,t:0,off:0,s:1};const l=C.last;l.t+=1/30;if(l.t>.8){if(Math.hypot(p.x-l.x,p.y-l.y)<.5&&l.off<=0){l.off=1.3;l.s=-l.s}l.x=p.x;l.y=p.y;l.t=0}if(C.go(c,near,slow))return true;if(l.off>0){l.off-=1/30;const x=G.inp.sx,y=G.inp.sy;G.inp.sx=y*l.s;G.inp.sy=-x*l.s}return false};
C.tap=(max=8)=>{G.act()};
C.facts=()=>{for(const g of G.GOALS)ok(`${g.id}: the fact is short enough to read`,g.fact[1].length<175&&g.fact[1].split(/[.!?]\s/).every(s=>s.split(' ').length<=18),g.fact[1].length)};
// presses everything at random. setups: a list of functions that start the game at different places
C.mash=(setups,bad_,sec=50)=>{let bad=0,worst='';for(const f of setups){G.start();f();for(let i=0;i<30*sec;i++){if(i%24===0){G.inp.sx=rnd()*2-1;G.inp.sy=rnd()*2-1}if(rnd()<.06)G.act();if(rnd()<.07)G.press(true);if(rnd()<.05)G.press(false);if(rnd()<.006&&!$('backB').hidden)$('backB').click();G.frame(1/30);const p=G.p,c=W.cam().position,n=Object.values(p).filter(v=>typeof v==='number').reduce((a,b)=>a+b,0)+c.x+c.y+c.z;const w=!isFinite(n)?'number':bad_&&bad_();if(w){bad++;worst=worst||w}}calm();if(!$('modal').hidden&&$('mG'))$('mG').click()}ok('Mashing every button never breaks it',!bad,{bad,worst})};
C.light=(f,most=330000)=>{gl.render=paint;f();A.cam.snap=true;for(let i=0;i<4;i++)G.frame(1/30);const i=A.info();ok('The busiest picture is light enough for a tablet',i.triangles<most&&i.calls<100,{triangles:i.triangles,calls:i.calls})};
C.end=()=>{gl.render=paint;G.start();G.frame(1/30);NAV.check(ok);window.__done=true;console.log(R.filter(r=>r.ok).length+' of '+R.length+' checks passed')};
C.saved=k=>{ok('Robot: gets the ending, and it is saved',!$('modal').hidden&&G.saved()[k].hero===1,Math.round(C.time)+' s');if($('mG'))$('mG').click()};
return C};
