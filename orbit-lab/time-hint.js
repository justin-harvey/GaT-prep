// The first ride in a time machine: he learns GO, STOP, look closer and GO again by doing each one. It shows once.
// He can skip it, and "How it works" in the pause menu brings it back. Used by ages.html, harbor.html and shore.html.
//   const HINT=TIMEHINT(G,K,{main:()=>is the time slider on screen?, items:'where the things to tap are', home:()=>go back to the slider, last:the last stop});
//   HINT.frame(dt) runs at the end of every frame.
window.TIMEHINT=(G,K,o)=>{'use strict';
const $=i=>document.getElementById(i),go=$('goB'),TEXT=['','Press <b class="g">GO</b> to ride through time!','See something fun? Press <b class="s">STOP</b>!','Now tap one to look closer!','Press <b class="g">GO</b> to ride some more!'],box=document.createElement('div');
box.id='tip';box.className='card';box.setAttribute('role','status');box.hidden=true;$('play').append(box);
let step=0,shown='',opened=false,idle=0;
const things=()=>[...document.querySelectorAll(o.items)].filter(e=>e.offsetWidth&&e.style.visibility!=='hidden');
function end(ok){step=0;K.P.how=1;K.save();put(null);if(ok){K.chime();K.toast('Now you know how!',2.2)}}
function put(at,k){document.querySelectorAll('.tipped').forEach(e=>at&&(e===at||k===3&&e.matches(o.items))||e.classList.remove('tipped'));
 if(!at){box.hidden=true;shown='';return}
 const key=k+(K.P.read?'r':'');if(shown!==key){shown=key;box.innerHTML=`<p>${TEXT[k]}</p><div><span aria-hidden="true">${[1,2,3,4].map(i=>`<i class="${i<step?'d':i===step?'n':''}"></i>`).join('')}</span><button class="btn" id="tipX">Skip</button></div><u></u>`;box.hidden=false;$('tipX').onclick=()=>{K.audio();end()};if(K.P.read)K.speak(box.firstChild.textContent)}
 if(k===3)things().forEach(e=>e.classList.add('tipped'));else at.classList.add('tipped');
 const r=at.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),up=r.top-h-18>8,y=up?r.top-h-18:r.bottom+18;
 // a list down the right side: the sign goes beside it, so it doesn't cover the rest of the list
 const side=k===3&&r.left>innerWidth*.62&&r.left>w+26;box.classList.toggle('side',side);if(side){box.classList.remove('under');box.style.transform=`translate(${(r.left-w-22).toFixed(1)}px,${Math.max(8,r.top+r.height/2-h/2).toFixed(1)}px)`;box.lastChild.style.left='';return}
 box.classList.toggle('under',!up);box.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;box.lastChild.style.left=Math.max(24,Math.min(w-24,r.left+r.width/2-x)).toFixed(1)+'px'}
function frame(dt){const main=o.main();
 // after he looks at something, GO glows so he knows how to move on
 if(!main)opened=true;idle=main&&opened&&!G.play&&!G.paused&&G.want<o.last-.02?idle+dt:0;if(G.play&&main)opened=false;go.classList.toggle('glow',!step&&idle>2.5);
 if(!step)return;if(G.paused)return put(null);
 if(!main){if(o.open()&&step<4)step=4;return put(null)}
 if(step===1&&G.play)step=2;
 if(step===2){if(G.play){if(!(G.rest>0))return put(null);G.rest=2.5;return put(go,2)}step=3} // time waits here until he presses STOP
 if(step===3){if(G.play){step=2;return put(null)}const t=things();return t.length?put(t.find(e=>!e.classList.contains('ok'))||t[0],3):put(go,4)}
 if(step===4&&G.play)return end(true);
 put(go,step)}
const start=()=>{if(!o.main())o.home();G.play=false;face(false);opened=false;step=1};
function face(on){go.innerHTML=on?'⏸<br>Stop':'▶<br>Go';go.setAttribute('aria-label',on?'Stop time':'Let time run')}
G.how=start;G.tip=()=>step;if(!K.P.how&&!K.TEST)step=1;
return{frame,start,face}};
