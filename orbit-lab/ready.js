// If a page can't start, this says so, instead of leaving the loading bar half full.
// The usual reason is a mix of old and new files right after an update, so it gets fresh copies and tries again, once, all by itself.
(()=>{
'use strict';
const KEY='bb-fresh:'+location.pathname,$=i=>document.getElementById(i),TEST=/[?&]test/.test(location.search);let done=false;
const loading=()=>{const l=$('load');return!!l&&!l.hidden};
const can3D=()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();return true}catch(e){return false}};
const files=()=>[...[...document.scripts].map(s=>s.src),...[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href),location.href.split('#')[0]].filter(u=>u&&u.startsWith(location.origin));
const again=()=>Promise.race([Promise.all(files().map(u=>fetch(u,{cache:'reload'}).catch(()=>{}))),new Promise(r=>setTimeout(r,15000))]).catch(()=>{}).then(()=>location.reload());
const tried=()=>{try{const t=+sessionStorage.getItem(KEY)||0,now=Date.now();if(now-t<120000)return true;sessionStorage.setItem(KEY,now);return+sessionStorage.getItem(KEY)!==now}catch(e){return true}};
// pages call this when something goes wrong while they load
window.STUCK=e=>{if(done||!loading())return;done=true;const bar=$('bar'),t=$('loadT');if(TEST)return;if(!can3D()){if(bar)bar.style.display='none';if(t&&!/3D/.test(t.textContent))t.textContent='This device can’t show 3D right now. Try another browser or device.';return}
 if(/^http/.test(location.protocol)&&!tried()){if(t)t.textContent='Getting the newest files…';again();return}
 if(bar)bar.style.display='none';if(t){const a=t.querySelector('a');t.innerHTML='Oops! Something didn’t load right.<br><br><button class="btn" id="tryB">↻ Try again</button> ';if(a)t.append(a);$('tryB').onclick=()=>{t.textContent='Getting the newest files…';again()}}};
addEventListener('error',e=>{if(e.target&&e.target.tagName==='SCRIPT'||e.error)STUCK(e.error||e)},true);addEventListener('unhandledrejection',e=>STUCK(e.reason));
})();
