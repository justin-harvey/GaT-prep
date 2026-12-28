// Going back works the same way everywhere: a white ← button at the top left goes back one step, and it says where.
// In a pop-up: give the button class="btn back" and call NAV.bar(sheet). It moves to a bar at the top that stays put while he scrolls.
// While he plays: NAV.corner(up) adds the ← button. up() goes one step back, or opens the pause menu when there's a game to leave.
(()=>{'use strict';
const $=i=>document.getElementById(i),L='max(10px,env(safe-area-inset-left))',st=document.createElement('style');
st.textContent=`.navbar{position:sticky;top:0;z-index:4;display:flex;margin:0 0 10px;pointer-events:none}.navbar .back{pointer-events:auto}
.btn.back{background:#fff;color:var(--ink);width:auto;flex:none;min-height:44px;font-size:17px;line-height:1.1;padding:7px 14px}
#navB{position:absolute;left:${L};top:10px;width:48px;height:48px;padding:0;font-size:24px;box-shadow:2px 2px 0 var(--ink);background:#fff;z-index:7;display:grid;place-items:center}#backB{display:none!important}
@media(max-width:640px){.nav>#tbar{left:calc(${L} + 55px)}}
@media(min-width:641px){.nav:not(.low)>#coach{left:calc(${L} + 57px)}}
@media(min-width:641px) and (max-width:1000px) and (min-height:461px){.nav:not(.low):not(.close)>#coach{max-width:min(370px,calc(100vw - 300px))}}
@media(min-width:641px) and (max-width:1000px){.nav:not(.low)>#fact{left:calc(${L} + 57px);max-width:calc(100vw - 300px)}}
@media(min-width:901px){.nav.low>#coach{left:67px}}`;
document.head.append(st);
const TEST=/[?&]test/.test(location.search),seen=[];
const good=(el,b)=>{if(el.querySelectorAll('.back').length!==1||b.textContent.replace('←','').trim().length<4)return false;const r=b.getBoundingClientRect(),s=el.getBoundingClientRect();return !r.width||r.height>=43&&r.left-s.left<45&&r.top-s.top<45};
window.NAV={
 // for the checks: did every pop-up have one way back, at the top left, that says where it goes?
 check(ok){const bad=seen.filter(x=>!x[1]).map(x=>x[0]),n=$('navB');ok('Every pop-up says how to go back, at the top left',seen.length&&!bad.length,bad.join(', ')||seen.length+' pop-ups');ok('There is a back button while he plays',n&&n.getAttribute('aria-label')==='Back')},
 bar(el){const b=el.querySelector('.back');el.scrollTop=0;if(b){const d=document.createElement('div');d.className='navbar';d.append(b);el.prepend(d)}
  if(TEST)seen.push([(el.querySelector('h2')||el).textContent.trim().slice(0,40),b?good(el,b):!!el.querySelector('.btn')]);
  const f=el.querySelector('.btn.y:not([disabled])')||el.querySelector('button');if(f)f.focus({preventScroll:true})},
 // low: the message card sits under the top bar on tablets (Ocean Lab, Orbit Lab)
 corner(up,low,into){const p=$(into||'play');if(!p||$('navB'))return;const b=document.createElement('button');b.id='navB';b.className='btn';b.textContent='←';b.setAttribute('aria-label','Back');b.onclick=up;p.classList.add('nav');if(low)p.classList.add('low');p.append(b);return b}};
})();
