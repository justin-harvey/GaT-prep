// When he comes from the Explore page, the back button goes there again. The address says so: ocean.html?from=explore
// The page's own way back has data-explore="sea" (the Explore tab to open).
(()=>{'use strict';
const on=/[?&]from=explore\b/.test(location.search),me=document.currentScript.src.replace(/back\.js.*$/,'');
window.FROMEXPLORE=on?t=>me+'index.html'+(t?'#'+t:''):null;
if(on)addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-explore]').forEach(a=>{a.href=FROMEXPLORE(a.dataset.explore);a.textContent='← Explore'}));
})();
