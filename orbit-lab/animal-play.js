// The buttons, dials, arrow and map that the newer animal games share. It sits on top of animal-kit.js.
// ANIMALPLAY.page(o) builds the parts of the screen. ANIMALPLAY.run(G, K, o) makes them work.
(()=>{
'use strict';
const D=Math.PI/180,clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>((a+180)%360+360)%360-180,$=i=>document.getElementById(i);
window.ANIMALPLAY={
// o: {knob, map, stick, hold}
page(o){const h=`<canvas id="gl" aria-label="${o.view}. Drag to look around."></canvas>
<section id="play" hidden>
 <div id="marks"><div id="arrow" hidden><svg viewBox="-26 -26 52 52"><path d="M0-22 18 8 7 6 7 20-7 20-7 6-18 8Z" fill="#FFD93D" stroke="#130d2b" stroke-width="3.5" stroke-linejoin="round"/></svg></div></div>
 <div id="coach" class="card"><div id="ticks" aria-hidden="true"></div><p id="cT" aria-live="polite"></p></div>
 <div id="tbar"><button class="btn" id="backB" aria-label="Stop" hidden>↩</button><button class="btn" id="menuB" aria-label="Pause">⏸</button></div>
 <canvas id="map" width="300" height="300" role="img" aria-label="${o.map||'Map'}"></canvas>
 <div id="fact" class="card" hidden><h3 id="fN"></h3><button class="btn" id="fR" aria-label="Read it to me">🔈</button><p id="fT"></p></div>
 <div id="base"><button class="btn big1" id="actB" hidden></button><div id="gauge" class="card" hidden></div></div>
 ${o.extra||''}
 <button id="hold" aria-label="${o.hold||'Hold'}" hidden><b><i id="hI"></i><em id="hN" hidden></em><span id="hT">HOLD</span></b></button>
 <div id="stick" class="card" aria-label="${o.stick||'Walking stick'}"><div id="knob">${o.knob}</div></div>
 <div id="toast" class="card" role="status"></div>
</section>
<div id="modal" hidden><div id="sheet" class="card" role="dialog" aria-modal="true"></div></div>`;$('load').insertAdjacentHTML('beforebegin',h)},
// side: true when we watch from the side, so up on the screen is up in the world.
// o: {A: the stage, S: the rules, acts, action(), hold, gauges(), say(), arrow(), map, tick(dt), noise(), step}
run(G,K,o){const{toast,inp}=K,A=o.A,S=o.S;let hudT=0;
 const setT=(i,t)=>{if($(i).textContent!==t)$(i).textContent=t},hide=(i,h)=>{const e=$(i);if(h!==e.hasAttribute('hidden'))e.toggleAttribute('hidden',h)};
 // ---------- Buttons ----------
 const act=()=>{if(G.mode!=='play'||G.paused)return false;K.audio();const a=o.action();if(!a)return false;const c=o.acts[a];c[1]();if(!c[2])K.still();hud(true);return true};let down=false;
 const press=on=>{if(G.mode!=='play'||G.paused&&on)return;if(on===down)return;if(on&&!(o.hold&&o.hold.show()))return;K.audio();down=on;o.hold.down(on);hud(true)};
 const key=c=>{if(c==='Space'||c==='Enter'&&document.activeElement===document.body){const h=o.hold&&o.hold.show(),a=o.action();if(h&&!(a&&o.first&&o.first(a)))press(true);else act();return true}if(c==='KeyE'){act();return true}return false};
 addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')press(false)});addEventListener('blur',()=>press(false));
 const hb=$('hold');hb.onpointerdown=e=>{e.preventDefault();try{hb.setPointerCapture(e.pointerId)}catch(x){}press(true)};hb.onpointerup=hb.onpointercancel=()=>press(false);hb.oncontextmenu=e=>e.preventDefault();$('actB').onclick=act;$('backB').onclick=()=>{if(o.back&&o.back())hud(true)};
 // ---------- Dials ----------
 // each dial is [name, how full from 0 to 1, words, color]
 let made='';function dials(){const l=(o.gauges()||[]).filter(Boolean),k=l.map(q=>q[0]).join();hide('gauge',!l.length);if(k!==made){made=k;$('gauge').innerHTML=l.map((q,i)=>`<b>${q[0]}</b><div class="bar"><i id="g${i}"></i></div><span id="n${i}"></span>`).join('')}l.forEach((q,i)=>{const e=$('g'+i);e.style.width=Math.round(clamp(q[1],0,1)*100)+'%';e.style.background=q[3]||'';setT('n'+i,q[2]||'')})}
 function hud(now){hudT-=1;if(hudT>0&&!now)return;hudT=3;const p=G.p,a=o.action(),h=o.hold;hide('actB',!a);if(a){const c=o.acts[a],t=typeof c[0]==='function'?c[0]():c[0];setT('actB',t);$('actB').classList.toggle('glow',c[3]?c[3]():true)}
  if(h){const on=h.show();hide('hold',!on);if(!on&&down)press(false);if(on){const q=h.look();setT('hI',q.icon||'');hide('hI',!q.icon);setT('hT',q.text);hide('hN',q.num===undefined);if(q.num!==undefined)setT('hN',String(q.num));hb.style.setProperty('--p',clamp(q.p||0,0,1).toFixed(3));hb.classList.toggle('ready',!!q.ready&&!down);hb.classList.toggle('down',down)}}else hide('hold',true);
  hide('stick',!!(o.nostick&&o.nostick()));hide('backB',!(o.canBack&&o.canBack()));dials();const g=K.goal();K.coach(o.say(g));map();if(o.hud)o.hud(p)}
 // ---------- Map ----------
 // o.map: {size: how many meters across, wide: meters across the whole picture, color(x,y): [r,g,b], dots(): [[x,y,size,color,icon]]}
 const M=o.map,pic=document.createElement('canvas'),PN=M?M.n||180:0;function paintMap(){if(!M)return;pic.width=pic.height=PN;const g=pic.getContext('2d'),im=g.createImageData(PN,PN);for(let j=0;j<PN;j++)for(let i=0;i<PN;i++){const c=M.color(((i+.5)/PN-.5)*M.wide,(.5-(j+.5)/PN)*M.wide);im.data.set([c[0],c[1],c[2],255],(j*PN+i)*4)}g.putImageData(im,0,0)}
 function map(){const c=$('map');if(!M||!c.offsetWidth)return;if(M.draw)return M.draw(c.getContext('2d'),G.p);if(!pic.width||pic.width!==PN)paintMap();const g=c.getContext('2d'),p=G.p,k=300/M.size,X=(x,y)=>[(x-p.x)*k+150,150-(y-p.y)*k];g.fillStyle=M.out||'#5f8f4a';g.fillRect(0,0,300,300);const q=M.wide*k,[x0,y0]=X(-M.wide/2,M.wide/2);g.drawImage(pic,x0,y0,q,q);g.lineWidth=3;g.strokeStyle='#130d2b';for(const[x,y,r,f,ic]of M.dots()){const a=X(x,y),d=Math.hypot(a[0]-150,a[1]-150);if(d>132){a[0]=150+(a[0]-150)/d*132;a[1]=150+(a[1]-150)/d*132}if(ic){g.font=r*2.2+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ic,a[0],a[1]+2);continue}g.beginPath();g.arc(a[0],a[1],r,0,7);g.fillStyle=f;g.fill();g.stroke()}g.save();g.translate(150,150);g.rotate(p.h*D);g.beginPath();g.moveTo(0,-19);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.closePath();g.fillStyle='#ffd93d';g.fill();g.lineWidth=4;g.lineJoin='round';g.stroke();g.restore()}
 // ---------- The arrow ----------
 function over(){const p=G.p,W0=innerWidth,h=innerHeight,el=$('arrow'),t=o.arrow&&o.arrow(K.goal());if(!t){if(!el.hidden)el.hidden=true;return}el.hidden=false;const q=A.project(t.x,t.y,t.z),m=70;if(q.on&&q.x>m&&q.x<W0-m&&q.y>m+20&&q.y<h-90){el.style.transform=`translate(${q.x}px,${q.y-26+Math.sin(p.t*5)*6}px) rotate(180deg)`;return}
  const a=o.side?Math.atan2(t.x-p.x,t.z-p.z):wrap(Math.atan2(t.x-p.x,t.y-p.y)/D-A.cam.a)*D,c=Math.sin(a),e=-Math.cos(a),r=Math.min((W0/2-m)/Math.max(.001,Math.abs(c)),(h*.5-m-30)/Math.max(.001,Math.abs(e)),Math.min(W0,h)*.34);el.style.transform=`translate(${W0/2+c*r}px,${h*.46+e*r}px) rotate(${a}rad)`}
 G.frame=dt=>{if(G.mode!=='play')return;const go=!G.paused;if(go)for(let t=dt;t>1e-4;t-=.02)o.tick(Math.min(.02,t));K.tidy(dt);A.draw(G.p,G.s,go?dt:0,G.w);over();if(go)hud();if(o.noise)o.noise()};
 addEventListener('resize',()=>K.knob());Object.assign(G,{act,press,hud,action:o.action,isDown:()=>down,lift:()=>{down=false}});return{hud,press,act,setT,hide,paintMap}},
// everything a new game starts with
fresh(G,K,A,s){K.shut();G.done={};G.over=false;G.end=0;G.say='';G.mode='play';G.lift&&G.lift();G.s={mode:'bay',lat:0,lon:0,x:0,y:0,h:0,t:10*3600,warp:1,sky0:60,fog:0,wind:{from:290,kn:5},u:0,...s};A.reset();Object.assign(A.cam,{yaw:0,pitch:0,snap:true});K.still();K.forget();$('play').hidden=false;K.ticks()}};
})();
