// Runs when the page is opened with ?test. It checks the list in things.js against the labs' own lists.
(async()=>{'use strict';
const R=window.__results=[],ok=(n,p,m)=>R.push({name:n,ok:!!p,detail:String(m??'')}),X=__explore,T=X.T,L='../orbit-lab/',load=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=n;document.head.append(s)});
const row=(t,k)=>T.find(q=>q.id===t).rows.filter(r=>r.kind===k||r.t===k).flatMap(r=>r.items),same=(a,b)=>a.length===b.length&&b.every(x=>a.includes(x)),all=X.all(),url=all.map(i=>i[3]);
await load(L+'ocean-wild.js');await load(L+'animal-list.js');
ok('All 50 wild animals are here',same(row('animals','wild').map(i=>i[4]),WILD.ids),row('animals','wild').length);
ok('Each is at the place where it lives',row('animals','wild').every(i=>i[3].endsWith('#find='+i[4])));
ok('All 12 wild places are here',same(row('sea','Sail to a wild place').map(i=>i[3].split('#wild=')[1]),Object.keys(WILD.PL)));
ok('All 11 animals he can be are here',same(row('animals','be').map(i=>i[4]),ANIMALS.list.map(a=>a.key)));
const text=async u=>{try{return await(await fetch(u)).text()}catch(e){return null}},ids=(s,a)=>[...s.matchAll(a)].map(m=>m[1]);
const sea=await text(L+'ocean-missions.js'),orb=await text(L+'missions.js');if(sea&&orb){const miss=(t,k,s)=>row(t,k).filter(i=>!new RegExp(`id:'${i[4]}'`).test(s)).map(i=>i[0]);ok('Every sailing mission is a real one',!miss('sea','sea',sea).length,miss('sea','sea',sea));ok('Every rocket mission is a real one',!miss('space','orbit',orb).length,miss('space','orbit',orb))}
ok('Every card has a name, words, a picture and an address',all.every(i=>i[0]&&i[1]&&i[2]&&/^\.\.\//.test(i[3])));
const twice=url.filter((u,i)=>url.indexOf(u)!==i&&!/#portland|harbor\.html/.test(u));ok('No two cards go to the same place',!twice.length,twice.join(' '));
const bad=/stomp|crumble|knock|giant t|super ?size|secret/i;ok('The two secrets stay secret',!all.some(i=>bad.test(i.join(' ')))&&!T.some(t=>t.rows.some(r=>bad.test(r.t+(r.say||'')))));
// going back: one word for it everywhere. A button that goes back starts with ← and says where, so none of these are left
const PAGES=['../index.html','../waffle-works/index.html','../waffle-works/game.js','../earth-lab/index.html','../science-quest/index.html','../dig-lab/index.html','../dig-lab/game.js','../dig-lab/school.js',...'index.html ages.html harbor.html shore.html pier.html sky.html skyhawk.html skyhawk.js ocean.html whale.html fox.html game.js ocean-game.js ocean-explorer.js sky-game.js sky-school.js pier-game.js shore-game.js harbor-game.js ages-games.js animal-kit.js whale-game.js'.split(' ').map(x=>L+x)],OLD=/>[^<>]{0,12}(?:\bClose\b|\bQuit\b|\bExit\b|✖|✕|All voyages|All missions|Cities|Back to (?:digging|exploring|the comic|missions|arcade|team))[^<>]{0,20}<\/(?:button|a)>/gi,left=[];
for(const u of PAGES){const t=await text(u);if(t)for(const m of t.replace(/base64,[A-Za-z0-9+\/=]+/g,'').match(OLD)||[])left.push(u.replace('../','')+' '+m)}ok('Every way back says ← and where it goes',!left.length,left);
const wordy=all.filter(i=>i[1].split(' ').length>6);ok('The words are short',!wordy.length,wordy.map(i=>i[0]));
const gone=[],emo=[],wide=[],small=[];for(const t of T){X.show(t.id);const im=[...document.querySelectorAll('#page img')];im.forEach(i=>i.loading='eager');await Promise.all(im.map(i=>i.decode().catch(()=>gone.push(i.getAttribute('src')))));if(document.documentElement.scrollWidth>innerWidth)wide.push(t.id);await new Promise(r=>setTimeout(r,60));
 for(const b of document.querySelectorAll('.pic.big,#tabs i'))if(b.textContent.trim()&&!PICTURES.has(b.textContent.trim()))emo.push(b.textContent);for(const b of document.querySelectorAll('#page .card,#tabs button,.go'))if(b.getBoundingClientRect().height<43)small.push(b.textContent)}
ok('Every picture is there',!gone.length,gone.slice(0,5));ok('Every emoji has a drawing',!emo.length,emo.join(' '));ok('Nothing runs off the side',!wide.length,wide);ok('Everything is easy to tap',!small.length,small);
X.show('space');ok('Tabs show which one is open',document.querySelectorAll('[aria-selected=true]').length===1);ok('How many cards',all.length>150,all.length);window.__done=true})();
