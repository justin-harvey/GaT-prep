// Checks for Orbit Lab. Open index.html?test to run them (a few seconds).
// Test mode uses a blank, throwaway save, so real progress is never read or changed.
(async()=>{
'use strict';
const S=SIM,L=LAB,{V}=S,box=document.createElement('div'),results=window.__results=[];
box.style.cssText='position:fixed;left:8px;top:8px;z-index:99;max-width:380px;max-height:94%;overflow:auto;background:#fff;color:#111;font:13px/1.4 system-ui,sans-serif;padding:10px 12px;border-radius:10px';
box.innerHTML='<b>Orbit Lab checks</b>';document.body.appendChild(box);
const report=(name,ok,detail)=>{results.push({name,ok:!!ok,detail});const d=document.createElement('div');d.textContent=(ok?'✅ ':'❌ ')+name+(detail?' ('+detail+')':'');box.appendChild(d)},rest=()=>new Promise(r=>setTimeout(r));
const near=(a,b,p)=>Math.abs(a-b)<=Math.abs(b)*p,E=S.BODY.earth,M=S.BODY.moon,D={e1:'bison',e2:'hawk',f1:18,f2:6,b:0,pay:'weather'},plan={head:90,start:800,end:42000,ap:80000};
// physics
{const g=E.mu/E.R**2,m=M.mu/M.R**2;report('Gravity is real strength on Earth and Moon',near(g,9.8,.01)&&near(m,1.62,.01),g.toFixed(2)+', '+m.toFixed(2)+' m/s²');
 const r=E.R+80000,v=Math.sqrt(E.mu/r),o=S.orbit([r,0,0],[0,0,-v],E.mu,0);report('A sideways push of the right speed makes a circle',o.e<1e-6&&o.inc<1e-6,num(v)+' m/s');
 const o2=S.orbit([r,0,0],[0,0,-v*1.2],E.mu,0),q=S.at(o2,o2.T/2),back=S.at(o2,o2.T);report('Faster at the low point, slower at the high point',V.len(q.v)<v&&near(V.len(q.r),o2.ra,1e-9));report('One lap ends where it began',V.len(V.sub(back.r,[r,0,0]))<.01);
 const u=S.orbit([r,0,0],[0,0,-v*Math.SQRT2*1.001],E.mu,0);report('Escape speed is about 1.41 times circle speed',u.e>1);
 const day=86164.1/S.REAL,geo=S.orbit([E.R+3579000,0,0],[0,0,-Math.sqrt(E.mu/(E.R+3579000))],E.mu,0);report('At 3,579 km one lap is one Earth day',near(geo.T,day,.001));
 // the step-by-step engine and the exact orbit must agree
 const s=S.orbitState(D,plan),a=S.info(s);s.boost=null;const t=s.t+500,want=S.at(S.orbit(s.r,s.v,E.mu,s.t),t);s.warp=50;while(s.t<t-1e-6)S.step(s,Math.min(.03,(t-s.t)/50));report('Skipping time lands in exactly the right place',V.len(V.sub(s.r,want.r))<1);}
function num(x){return Math.round(x).toLocaleString()}
{const w=S.plans.window('mars',0),real=x=>x*S.REAL/86400,n=S.plans.window('mars',w.t+1e5);report('A thrifty trip to Mars takes about 259 real days',near(real(w.tof),259,.01),Math.round(real(w.tof))+' days');report('Mars must be about 44° ahead at launch',near(w.lead*57.3,44.3,.02),(w.lead*57.3).toFixed(1)+'°');report('Launch windows to Mars open about every 26 months',near(real(n.t-w.t)/30.44,25.6,.01),(real(n.t-w.t)/30.44).toFixed(1)+' months');
 const vw=S.plans.window('venus',0);report('A thrifty trip to Venus takes about 146 real days',near(real(vw.tof),146,.01),Math.round(real(vw.tof))+' days');
 const sl=S.SLING;report('The Venus slingshot reaches Mercury and lines up in time',sl.Tm>sl.T&&sl.pe>S.BODY.venus.air&&near(S.V.len(S.place('mercury',sl.Tm)),S.BODY.mercury.D,1e-6),'bends the path '+Math.round(sl.turn*57.3)+'°');
 const J=S.GRAND.to.jupiter,B=S.BODY.jupiter,rp=B.R+3.4e6,vi=1770,esc=r=>Math.sqrt(2*B.mu/r),low=Math.hypot(vi,esc(rp))-esc(rp),high=Math.hypot(vi,esc(B.soi*.9))-esc(B.soi*.9);
 report('Passing behind Jupiter speeds the ship up',J.after>J.before*1.5,num(J.before)+' to '+num(J.after)+' m/s');report('The four giants line up for the Grand Tour',['jupiter','saturn','uranus'].every(k=>S.GRAND.to[k]&&S.GRAND.to[k].after>S.GRAND.to[k].before),(S.GRAND.Tend/86400*S.REAL/365.25).toFixed(1)+' real years to Neptune');report('Oberth effect: the catch burn is far smaller down low',high>low*8,num(low)+' m/s low, '+num(high)+' m/s high');
 const o=ACADEMY.LEVELS.find(l=>l.id==='planets').words;report('The planets are in order from the Sun',o.length===8&&o.every((p,i)=>!i||S.BODY[p].D>S.BODY[o[i-1]].D));report('Every planet has a tour card',ACADEMY.TOUR.length===9&&ACADEMY.TOUR.slice(1).every((p,i)=>p.id===o[i]))}
// every mission, flown by pressing the coach's button at each step
function fly(m,head,design){const p={...m.plan};if(m.pick)p.head=356;const d=design||m.design,s=head?S.orbitState(d,p):S.launchState(d,p);s.helper=true;if(!head)S.hold(s);let k=0,acted=-1,t0=0;
 for(let f=0;f<120000;f++){const st=m.steps[k];if(!st)return{ok:true,s};if(st.ok(s)){k++;t0=f;continue}if(s.status==='crash'||f-t0>9000)return{ok:false,s,at:st.id+' '+s.why};
  if(acted!==k&&st.act&&!s.auto){st.act[1](s);acted=k}if(!st.act)s.warp=S.airAlt(s)>60000?10:4;S.step(s,1/30)}return{ok:false,s,at:'time'}}
for(const m of L.MISSIONS){if(m.free)continue;for(const h of m.start?[0,1]:[0]){const r=fly(m,h);report(`${m.name}${h?' (starting in orbit)':''} can be finished`,r.ok,r.at||(r.s.touch?`touched down at ${r.s.touch.vv.toFixed(1)} m/s`:''));await rest()}
 const have=S.budget({stages:S.stagesOf(m.design),pay:m.design.pay,boost:m.design.b?{n:m.design.b,fuel:S.BOOST.fuel}:null}).reduce((a,x)=>a+x.dv,0),need=m.need.reduce((a,x)=>a+x[1],0);report(`${m.name}: starting rocket has enough speed budget`,have*.985>need,`${num(have)} of ${num(need)} m/s`)}
{const T={hop:[5,2],orbit:[8,5],weather:[11,7],mapper:[11,7],relay:[14,10],probe:[12,8],orbiter:[14,8],lander:[15,10],mars:[15,14],venus:[15,11],mercury:[14,11],jupiter:[20,13,'hawk'],saturn:[20,13,'hawk'],grand:[20,13,'hawk']};
 for(const m of L.MISSIONS)if(!m.free){const[f1,f2,e2=m.design.e2]=T[m.id],r=fly(m,0,{...m.design,e2,f1,f2,b:0});report(`${m.name}: the fuel star can be won`,r.ok&&f1+f2<=m.thrift,`${f1+f2} of ${m.thrift} tonnes`);await rest()}}
// things that should go wrong
{const heavy={...D,e1:'puffin',f1:45,f2:16},s=S.launchState(heavy,plan);S.hold(s);S.pressStage(s);for(let i=0;i<150;i++)S.step(s,1/30);report('A rocket that is too heavy stays on the pad',s.status==='pad'&&S.liftoffPush(heavy)<1);
 const t=S.launchState(D,plan);S.hold(t);S.pressStage(t);t.sas='manual';t.pitch=90;let i=0;for(;i<900&&S.info(t).srf<420;i++)S.step(t,1/30);t.pitch=-20;for(let j=0;j<600&&t.status!=='crash';j++)S.step(t,1/30);report('A sharp turn in thick air bends the rocket',t.why==='bend');
 const u=S.launchState(D,plan);S.hold(u);S.pressStage(u);for(let j=0;j<1500;j++)S.step(u,1/30);u.thr=0;u.warp=4;for(let j=0;j<20000&&u.status==='fly';j++)S.step(u,1/30);report('What goes straight up comes back down',u.status==='crash')}
// the page itself
{const o=__orbit,m=L.MISSIONS[1];o.G.stop=true;o.build(m);report('The builder opens',!document.getElementById('build').hidden&&document.querySelectorAll('[data-g]').length===3);document.querySelector('[data-g="2"]').click();document.getElementById('launchBtn').click();
 report('The launch pad opens',o.G.screen==='fly'&&o.G.s.status==='pad');const dr=WORLD.draw;WORLD.draw=()=>{};let n=0,act=-1;for(;n<9000&&!o.G.done;n++){const b=document.getElementById('act');if(b&&act!==o.G.step&&!o.G.s.auto){b.click();act=o.G.step}o.loop(1/30,n*33)}WORLD.draw=dr;await new Promise(r=>setTimeout(r,60));
 report('Pressing the real buttons wins the mission',o.G.done&&/Mission complete/.test(document.getElementById('sheet').textContent));report('A right guess earns its star',(o.P.stars.orbit||[])[1]===1);
 const ids=new Set(Object.keys(L.WORDS)),bad=[];for(const x of L.MISSIONS)for(const st of x.steps)for(const w of st.say.matchAll(/\{(\w+)\|/g))if(!ids.has(w[1]))bad.push(w[1]);report('Every highlighted word has a card',!bad.length,bad.join());}
// the guide: after LAUNCH it must fly a whole mission by itself, and never leave anyone stuck
{const o=__orbit,G=o.G,$=i=>document.getElementById(i),dr=WORLD.draw,pn=performance.now;let c=pn.call(performance);WORLD.draw=()=>{};performance.now=()=>c;
 const pad=async id=>{$('modal').hidden=true;G.paused=G.sticky=false;o.build(L.MISSIONS.find(m=>m.id===id));document.querySelector('[data-g="0"]').click();$('launchBtn').click();for(let i=0;i<600&&G.screen!=='fly';i++)await new Promise(r=>setTimeout(r,50))},run=(sec,until)=>{let n=0;for(;n<sec*30&&!G.done&&G.s.status!=='crash'&&!(until&&until());n++){c+=1000/30;o.loop(1/30,c)}return n/30};
 const tick=async f=>{f();await rest()};
 await pad('saturn');$('act').click();let quiet=0,worst=0;const seen=new Set();run(900,()=>{const talk=!$('cL').hidden||$('act')&&/Starts in/.test($('act').textContent);quiet=talk?0:quiet+1;worst=Math.max(worst,quiet);seen.add($('cN').textContent);return false});
 report('Saturn flies itself after LAUNCH',G.done,G.done?'':'stopped at '+$('cN').textContent);report('The guide never goes quiet for more than 2 seconds',worst<60,(worst/30).toFixed(1)+' s');report('Every step has a name',seen.size===12&&![...seen].some(x=>/undefined|Next step/.test(x)));await tick(()=>o.home());
 await pad('orbit');$('act').click();run(20);$('tCut').click();report('One bump does not switch the helper off',G.s.auto==='ascent');run(1);$('tCut').click();report('A second tap hands over the controls',!G.s.auto&&!!$('give'));run(4);$('give').click();run(500);report('The helper can take over again and finish',G.done,$('cN').textContent);await tick(()=>o.home());
 await pad('saturn');$('act').click();run(400,()=>G.step===4);$('hush').click();G.s.warpTo=G.s.t+30*86400;run(60,()=>G.s.warpTo==null);$('act').click();const late=!!$('fixit');if(late)$('fixit').click();run(150,()=>G.step>5);report('A missed launch window can be fixed',late&&G.step>5);await tick(()=>o.home());
 await pad('mapper');const asked=!!$('pre');$('stageBtn').click();const held=G.s.status==='pad'&&!G.s.ign;if(asked)$('pre').click();report('Map Maker checks the compass before launch',asked&&held&&!!$('act')&&G.s.plan.head===356);o.home();
 const bad=[];for(const m of L.MISSIONS)m.steps.forEach((st,i)=>{const t=GUIDE.title(m,i);if(/undefined|Next step/.test(t))bad.push(m.id+' '+st.id)});for(const t of[...Object.values(GUIDE.WAIT),...Object.values(GUIDE.BURN)])for(const w of t.matchAll(/\{(\w+)\|/g))if(!L.WORDS[w[1]])bad.push(w[1]);report('Every step of every mission is named',!bad.length,bad.join());
 WORLD.draw=dr;performance.now=pn}
// the planet tour
{const o=__orbit;try{await WORLD.planets();WORLD.ready=true;await o.tour();let ok=true;for(const p of ACADEMY.TOUR){o.visit(p.id);o.loop(.03,0);if(!document.getElementById('tCard').textContent.includes(p.n))ok=false}report('All eight planets and the Sun can be visited',ok);
 o.mystery(0);const n=document.querySelectorAll('#tCard [data-o]');n[0].click();report('The mystery planet game gives an answer',n.length===4&&/Yes!|Not quite/.test(document.getElementById('tCard').textContent));o.home()}catch(e){report('The planet tour works',false,String(e))}}
// aerobraking: the plan for a dip must match what the flight really does
{const s=S.orbitState({...D,pay:'lander'},plan),B=S.BODY.venus,rp=B.R+1.3e5,ra=B.R+5e6,a=(rp+ra)/2;s.body='venus';s.r=[-ra,0,0];s.v=[0,0,Math.sqrt(B.mu*(2/ra-1/a))];s.topAlt=1e9;s.auto='aero';s.ver++;let n=0,got=null,want=null;for(;n<30000&&!got;n++){S.step(s,1/30);for(const e of s.ev.splice(0))if(e.k==='dip')got=e.x.ap}
 want=5e6*.36;report('A dip through the air of Venus lowers the high point as planned',got&&near(got,want,.03),got?num(got/1e3)+' km, planned '+num(want/1e3)+' km':'no dip')}
// the academy
{const A=ACADEMY,o=__orbit,bad=[];for(const l of A.LEVELS){for(const w of l.words)if(!L.WORDS[w]||!A.Q[w]||A.Q[w].c.toLowerCase().includes(A.Q[w].n.toLowerCase()))bad.push(w);
  for(let i=0;i<150;i++)for(const q of A.makeTest(l))if(q.opts.filter(x=>x===q.a).length!==1||new Set(q.opts).size!==q.opts.length||q.pic&&!A.pics[q.pic])bad.push(q.q);if(A.makeTest(l).length!==A.COUNT)bad.push(l.id)}
 report('Every test question has one right answer and no clue gives it away',!bad.length,bad.slice(0,3).join());
 const sit=(l,right)=>{o.test(l);const qs=o.G.test.qs;for(const[i,q]of qs.entries()){const k=q.opts.findIndex(x=>(x===q.a)===(i<right));document.querySelector(`#sheet [data-o="${k}"]`).click();document.getElementById('nq').click()}};
 const l=A.LEVELS[1];sit(l,A.PASS-1);report('7 of 10 is not a pass, and the missed words are saved',!o.P.acad.orbit.pass&&Object.keys(o.P.miss).length>0);sit(l,A.PASS);report('8 of 10 earns the badge',o.P.acad.orbit.pass&&o.P.acad.orbit.best===8);sit(l,2);report('A worse score later never takes a badge away',o.P.acad.orbit.pass&&o.P.acad.orbit.best===8);
 const again=A.makeTest(l,['apogee','perigee']).map(q=>q.w);report('Missed words come back in the next test',again.includes('apogee')&&again.includes('perigee'))}
NAV.check(report);const f=results.filter(r=>!r.ok).length,d=document.createElement('p');d.innerHTML=`<b>${f?f+' failed':'All '+results.length+' checks passed'}</b>`;box.appendChild(d);box.scrollTop=1e9;window.__done=true;
})();
