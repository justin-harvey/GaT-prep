// Checks for Earth Layers Lab. Open index.html?test to run them (it takes a minute or two).
// Test mode uses a blank, throwaway save, so real progress is never read or changed.
(async()=>{
'use strict';
const L=window.__lab,{W,H,N,type,aux}=L,cv=document.getElementById('c'),stage=document.getElementById('stage'),flash=document.getElementById('flash');
const WATER=2,STONE=4,TNT=6,FOSSIL=19,GEM=20,E=0,GRANITE=15,SURFACE_ROWS=60;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const box=document.createElement('div');
box.style.cssText='position:fixed;left:8px;top:8px;z-index:99;max-width:340px;max-height:90%;overflow:auto;background:#fff;color:#111;font:13px/1.4 system-ui,sans-serif;padding:10px 12px;border-radius:10px;pointer-events:none';
box.innerHTML='<b>Earth Layers Lab checks</b>';document.body.appendChild(box);
const results=window.__results=[];
function report(name,ok,detail){results.push({name,ok,detail});const d=document.createElement('div');d.textContent=(ok?'✅ ':'❌ ')+name+(detail?' ('+detail+')':'');box.appendChild(d)}

const wait=ms=>new Promise(r=>setTimeout(r,ms)),frame=()=>new Promise(r=>requestAnimationFrame(r));
const count=t=>{let n=0;for(let i=0;i<N;i++)if(type[i]===t)n++;return n};
function point(kind,id,gx,gy){const r=cv.getBoundingClientRect();
  cv.dispatchEvent(new PointerEvent(kind,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+(gx+.5)/W*r.width,clientY:r.top+(gy+.5)/H*r.height}))}
async function fresh(tool){ // new world, no stars, no cards
  await wait(1700); // let any mission card from the last check arrive first
  while(L.cardOpen)L.closeCards();
  for(const k in L.save.missions)delete L.save.missions[k];
  L.initWorld();if(tool)L.selectTool(tool);await wait(800);
}
// Most flashes in any one second. A flash is a rise in brightness of 10% or more over a quarter of the picture.
async function flashesPerSecond(ms){
  const small=document.createElement('canvas');small.width=18;small.height=28;const g=small.getContext('2d',{willReadFrequently:true});
  const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)},cells=18*28,lo=new Float32Array(cells).fill(9),hi=new Float32Array(cells).fill(-9),up=new Uint8Array(cells);
  const rises=[],start=performance.now();let overlay=0,prev=0;
  while(performance.now()-start<ms){await frame();
    const o=+getComputedStyle(flash).opacity;if(o>prev+.05)overlay++;prev=o;
    g.drawImage(cv,0,0,18,28);const d=g.getImageData(0,0,18,28).data;let n=0;
    for(let c=0;c<cells;c++){const mix=k=>lin(d[c*4+k]*(1-o)+255*o),v=.2126*mix(0)+.7152*mix(1)+.0722*mix(2);
      if(!up[c]){lo[c]=Math.min(lo[c],v);if(v>=lo[c]+.1){up[c]=1;hi[c]=v;n++}}
      else{hi[c]=Math.max(hi[c],v);if(v<=hi[c]-.1){up[c]=0;lo[c]=v}}}
    if(n>=cells/4)rises.push(performance.now());
  }
  let most=0;for(const a of rises)most=Math.max(most,rises.filter(t=>t>=a&&t<a+1000).length);
  return{most,overlay};
}

// ---------- flashing and shaking ----------
await fresh();
{const watch=flashesPerSecond(3500);await wait(200);
 for(let y=52;y<60;y++)for(let x=2;x<W-2;x++)L.set(y*W+x,TNT);
 aux[56*W+3]=1;
 const f=await watch;
 report('A long chain of TNT flashes at most once',f.overlay<=(calm?0:1),f.overlay+' pulses')}

for(const gap of [180,300,420]){
 await fresh('meteor');
 const watch=flashesPerSecond(4500);await wait(200);
 for(let t=0,k=0;t<3400;t+=gap,k++){point('pointerdown',1,15+(k*37)%150,20);point('pointerup',1,15+(k*37)%150,20);await wait(gap)}
 const f=await watch;
 report('Meteors every '+gap/1000+' seconds: 3 flashes a second or fewer',f.most<=3,'most was '+f.most)}

await fresh();
document.getElementById('quakeBtn').click();await wait(250);
{const card=L.cardOpen,shaking=stage.classList.contains('shake');L.closeCards();await wait(120);const after=stage.classList.contains('shake');
 report('The screen holds still while a card is open',card&&!shaking);
 report(calm?'Reduced motion: no shaking at all':'The quake shakes once the card is closed',calm?!after:after)}

// ---------- drawing ----------
await fresh('stone');
{const a=count(STONE);point('pointerdown',1,60,8);point('pointerup',1,60,8);report('The quickest tap still draws',count(STONE)>a)}

await fresh('stone');L.run(false);
{point('pointerdown',1,30,8);await frame();point('pointerdown',2,110,8);
 for(let k=0;k<6;k++){point('pointermove',1,30,8);await frame();point('pointermove',2,110,8);await frame()}
 point('pointerup',2,110,8);point('pointerup',1,30,8);
 let between=0;for(let y=0;y<16;y++)for(let x=45;x<95;x++)if(type[y*W+x]===STONE)between++;
 report('Two fingers don\'t draw a bar between them',between===0,between+' cells')}
L.run(true);

// ---------- missions ----------
await fresh();
document.getElementById('eruptBtn').click();await wait(100);
report('Erupting the ready-made volcano earns no star',!L.save.missions.erupt);

await fresh('volcano');
point('pointerdown',1,90,30);point('pointerup',1,90,30);document.getElementById('eruptBtn').click();await wait(100);
report('Erupting your own volcano earns the star',!!L.save.missions.erupt);

await fresh('dig');
point('pointerdown',1,60,220);await wait(80);point('pointerup',1,60,220);
report('Tapping the core with no tunnel earns no star',!L.save.missions.core);

await fresh('dig');
point('pointerdown',1,95,30);
for(let y=30;y<=206&&!L.save.missions.core;y++){point('pointermove',1,95,y);for(let k=0;k<5;k++)await frame();if(L.cardOpen)L.closeCards()}
point('pointerup',1,95,206);
report('Digging a real tunnel to the core earns the star',!!L.save.missions.core);

// ---------- saving and undo ----------
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const copy=()=>[type.slice(),aux.slice(),L.shade.slice()],matches=c=>same(type,c[0])&&same(aux,c[1])&&same(L.shade,c[2]);
const drain=()=>{while(L.past.length)L.past.pop()};
await fresh();L.run(false);
{for(let k=0;k<1500;k++)L.tick(); // let it erupt and flow first, so there is something to remember
 const was=copy(),text=L.packWorld(),people=JSON.stringify([L.clusters,L.volcanoes]);
 L.initWorld();const ok=L.unpackWorld(text);
 report('A saved world comes back exactly',ok&&matches(was)&&JSON.stringify([L.clusters.map(c=>c&&[c.item,c.x,c.y,c.got]),L.volcanoes.map(v=>[v.cells,v.p,v.max,v.x])])===JSON.stringify([JSON.parse(people)[0].map(c=>c&&[c.item,c.x,c.y,c.got]),JSON.parse(people)[1].map(v=>[v.cells,v.p,v.max,v.x])]),Math.round(text.length/1024)+' KB');
 const now=copy(),o=JSON.parse(text),bad=['','null','{}','[1]',text.slice(0,900),JSON.stringify({...o,v:2}),JSON.stringify({...o,shade:o.shade.slice(8)}),JSON.stringify({...o,type:o.aux.slice(0,40)}),JSON.stringify({...o,clusters:[null]}),JSON.stringify({...o,clusters:[null,{item:99,x:1,y:1}]}),JSON.stringify({...o,volcanoes:[{cells:['x']}]})];
 report('Damaged saves are refused and change nothing',bad.every(t=>L.unpackWorld(t)===false)&&matches(now))}

await fresh('meteor');L.run(false);drain();
{const was=copy();point('pointerdown',1,90,20);point('pointerup',1,90,20);for(let k=0;k<200;k++)L.tick();
 const hit=!matches(was);L.undo();report('Undo takes back a meteor',hit&&matches(was))}

await fresh('stone');L.run(false);drain();
{const was=copy();for(const [x,y] of [[20,6],[50,6],[80,6]]){await wait(750);point('pointerdown',1,x,y);point('pointerup',1,x,y)}
 const kept=L.past.length;L.undo();L.undo();const partly=!matches(was);L.undo();
 report('Undo steps back one stroke at a time',kept===3&&partly&&matches(was),kept+' steps kept');
 L.selectTool('sand');await wait(750);point('pointerdown',1,60,150);point('pointerup',1,60,150);
 report('A stroke that changes nothing uses no undo step',L.past.length===0)}

await fresh('dig');L.run(false);drain();
{const c=L.clusters.find(c=>c),id=L.ITEMS[c.item].id;const n0=L.save.found[id]||0;
 const dig=async()=>{for(let k=0;k<40&&!c.got&&!L.clusters[L.clusters.findIndex(q=>q&&q.x===c.x&&q.y===c.y)].got;k++){point('pointerdown',1,c.x+3,c.y+3);point('pointerup',1,c.x+3,c.y+3)}};
 await dig();const n1=L.save.found[id];await wait(100);while(L.cardOpen)L.closeCards();
 L.undo();const back=!L.clusters.find(q=>q&&q.x===c.x&&q.y===c.y).got;await dig();const n2=L.save.found[id];while(L.cardOpen)L.closeCards();
 report('Undo keeps found treasure, and it can\'t be counted twice',n1===n0+1&&back&&n2===n1,n0+' → '+n1+' → '+n2)}

await fresh();L.run(false);drain();
{const was=copy(),saved=L.saveSlot(2);L.initWorld();const moved=!matches(was),opened=L.openSlot(2);
 report('A world slot saves and opens',saved&&moved&&opened&&matches(was));
 const before=copy();document.getElementById('worldsBtn').click();document.querySelector('[data-do=new]').click();const fresh2=!matches(before);L.undo();
 report('Undo brings back your world after New Earth',fresh2&&matches(before));
 const reset=document.getElementById('resetBtn');reset.click();const waits=matches(before)&&/Sure/.test(reset.textContent);reset.click();const wiped=!matches(before);L.undo();
 report('Reset asks first, then starts over, and Undo brings the world back',waits&&wiped&&matches(before)&&/Reset/.test(reset.textContent));
 L.memory['bb-earth-lab-slot3']=JSON.stringify({when:'x',thumb:'javascript:1',world:'{}'});drain();const ok=L.openSlot(3);
 report('A damaged slot doesn\'t open or harm the world',!ok&&matches(before)&&L.past.length===0)}
{let t=performance.now();for(let k=0;k<20;k++)L.autosave();t=(performance.now()-t)/20;report('Saving is too quick to notice',t<16,t.toFixed(1)+' ms')}
L.run(true);

// ---------- hidden treasure ----------
await fresh();L.run(false);L.initWorld();L.render();
{const hidden=[];for(let i=0;i<N;i++)if((type[i]===FOSSIL||type[i]===GEM)&&!L.clusters[aux[i]].seen)hidden.push(i);
 const named=hidden.filter(i=>{const n=L.matName(i%W,(i/W)|0);return n==='rock'||/buried/.test(n)||((i/W)>102&&!/mantle/.test(n))}).length;
 report('The readout doesn\'t give hidden treasure away',hidden.length>0&&named===0,named+' of '+hidden.length+' cells');
 // swap every hidden treasure for the plain rock around it: the picture must not change at all
 const shot=()=>{L.render();return new Uint32Array(cv.getContext('2d').getImageData(0,0,W,H).data.buffer)};
 for(let k=0;k<30;k++)L.render();
 const with_=shot();const kept=hidden.map(i=>[i,type[i],aux[i]]);hidden.forEach(i=>{type[i]=L.hostOf(L.clusters[aux[i]])});
 const without=shot();kept.forEach(([i,t,a])=>{type[i]=t;aux[i]=a});
 const differ=hidden.filter(i=>with_[i]!==without[i]).length;
 report('Hidden treasure can\'t be seen in the rock',differ===0,differ+' of '+hidden.length+' cells look different')}

{let least=99,missing=0,shown=0;
 for(let k=0;k<40;k++){L.initWorld();const have=new Map();L.clusters.forEach(c=>{if(c)have.set(c.item,(have.get(c.item)||0)+1)});missing+=L.ITEMS.length-have.size;least=Math.min(least,L.clusters.length-1);
  for(let i=0;i<N;i++)if((type[i]===FOSSIL||type[i]===GEM)&&!L.clusters[aux[i]].seen&&L.exposed(i%W,(i/W)|0))shown++}
 report('Every new world hides all 12 kinds of treasure',missing===0&&shown===0,'40 worlds, at least '+least+' treasures in each')}
{ // a world from before the new drawings: 7 x 7 treasures, one of them half dug out
 L.initWorld();const o=JSON.parse(L.packWorld());const got=[];
 L.clusters.forEach((c,id)=>{if(!c)return;for(let dy=0;dy<12;dy++)for(let dx=0;dx<12;dx++){const i=(c.y+dy)*W+c.x+dx;if((type[i]===FOSSIL||type[i]===GEM)&&aux[i]===id){type[i]=L.hostOf(c);aux[i]=0}}
  c.big=false;c.x+=2;c.y+=2;const it=L.ITEMS[c.item];it.tpl.forEach((r,dy)=>{for(let dx=0;dx<7;dx++)if(r[dx]!=='.'){const i=(c.y+dy)*W+c.x+dx;type[i]=it.kind==='fossil'?FOSSIL:GEM;L.shade[i]=r[dx]==='a'?0:1;aux[i]=id}});got.push(it.id)});
 const c1=L.clusters[1];for(let y=c1.y-3;y<c1.y+3;y++)for(let x=c1.x-3;x<c1.x+10;x++)type[y*W+x]=E;c1.seen=true; // dug halfway, so it has to stay small
 const old=JSON.parse(L.packWorld());old.clusters.forEach(c=>{if(c)delete c.big});
 const ok=L.unpackWorld(JSON.stringify(old)),big=L.clusters.filter(c=>c&&c.big).length,same=JSON.stringify(L.clusters.slice(1).map(c=>L.ITEMS[c.item].id))===JSON.stringify(got);
 L.render();report('Treasures in older saved worlds get the new drawings',ok&&same&&big>=got.length-1&&!L.clusters[1].big,big+' of '+got.length+' enlarged, the half-dug one kept as it was')}
{const all=[...L.ITEMS.map(i=>i.id),'sedimentary','granite','basalt','obsidian','glass','magma','steam'];
 const sizes=await Promise.all(all.map(id=>new Promise(r=>{const im=new Image();im.onload=()=>r(im.naturalWidth===64&&im.naturalHeight===64);im.onerror=()=>r(false);im.src=(L.ART.large[id]||'')+''})));
 report('Every Field Guide page has its picture',sizes.every(Boolean),sizes.filter(Boolean).length+' of '+all.length)}

// ---------- explorers and living scenes ----------
{const size=src=>new Promise(r=>{const im=new Image();im.onload=()=>r([im.naturalWidth,im.naturalHeight].join('x'));im.onerror=()=>r('missing');im.src=src});
 const pics=async html=>{const d=document.createElement('template');d.innerHTML=html;const out=[];for(const im of d.content.querySelectorAll('img'))out.push(await size(im.getAttribute('src'))===im.getAttribute('width')+'x'+im.getAttribute('height')&&!!im.alt);return out};
 const had={...L.save.found};L.ITEMS.forEach(i=>{L.save.found[i.id]=1});
 const fossils=L.ITEMS.filter(i=>i.kind==='fossil');let ok=0;for(const f of fossils){const p=await pics(L.entryHTML(f.id));if(p.length===1&&p[0])ok++}
 L.save.found={};const hidden=fossils.every(f=>!L.entryHTML(f.id).includes('alive/'));L.save.found=had;
 report('Every fossil page shows it alive, but only once found',ok===6&&hidden,ok+' of 6');
 const cards=L.MISSIONS.filter(m=>m.fact);let good=(await pics(L.introHTML())).join()==='true'?1:0;for(const m of cards)if(m.say&&(await pics(L.missionHTML(m))).join()==='true')good++;
 report('Captain Waffle and Gizmo are on the welcome and mission cards',good===cards.length+1,good+' of '+(cards.length+1)+' cards')}

// ---------- the look ----------
await fresh();L.run(false);
{L.initWorld();const at=(x,y)=>y*W+x;let tops=[];for(let x=0;x<56;x++){let y=0;while(y<60&&type[at(x,y)]!==WATER&&type[at(x,y)]!==5)y++;if(type[at(x,y)]===WATER)tops.push(y)}
 report('The pond starts out level',tops.length>20&&Math.max(...tops)===Math.min(...tops));
 let gaps=0;for(let x=104;x<172;x++)for(let y=30;y<46;y++)if(type[at(x,y)]===E&&Math.abs(x-138)>1){for(let q=1;q<9;q++)if(type[at(x,y-q)]===STONE){gaps++;break}}
 report('No sky shows under the volcano',gaps===0,gaps+' cells');
 const PLANT=11,tree=()=>{let n=0;for(let i=0;i<46*W;i++)if(type[i]===PLANT)n++;return n};
 const quiet=L.volcanoes.splice(0),grown=tree();for(let k=0;k<1200;k++)L.tick();let later=tree();
 report('Trees stand on their own',grown>40&&later>=grown,grown+' leaves, '+later+' after 20 seconds');
 for(let i=0;i<46*W;i++)if(type[i]===PLANT)type[i]=E;for(let k=0;k<7200;k++)L.tick();const back=tree();
 report('Trees grow back after a fire',back>60,back+' leaves two minutes later');later=back;
 for(let y=26;y<46;y++)for(let x=0;x<W;x++)if(type[at(x,y)]===5)type[at(x,y)]=E;for(let k=0;k<900;k++)L.tick();
 report('Plants wither when their ground is gone',tree()<later*.25,later+' leaves, then '+tree())}
{L.initWorld();for(let k=0;k<200;k++)L.tick();L.startErupt(L.volcanoes[0]);for(let k=0;k<60;k++){L.tick();L.render()}
 let t=performance.now();for(let k=0;k<120;k++)L.render();cv.getContext('2d').getImageData(0,0,1,1);t=(performance.now()-t)/120;report('Drawing an eruption is quick',t<8,t.toFixed(1)+' ms of the 16.7 available')}
L.run(true);

// ---------- half an hour with nobody playing ----------
const line=document.createElement('div');box.appendChild(line);
const sky=()=>{let all=0,rock=0;for(let x=0;x<W;x++)for(let y=0;y<L.skyLimit[x];y++){all++;if(type[y*W+x]===STONE)rock++}return rock/all*100};
const pond=()=>{let n=0;for(let y=0;y<SURFACE_ROWS;y++)for(let x=8;x<=56;x++)if(type[y*W+x]===WATER)n++;return n};
L.initWorld();const s0=sky(),p0=pond();
for(let t=0;t<108000;t++){L.tick();if(t%1500===0){line.textContent='⏳ Playing 30 minutes ahead: '+Math.round(t/1080)+'%';await wait(0)}}
line.remove();
report('After 30 minutes the sky is still open',sky()<25,Math.round(s0)+'% rock at the start, '+Math.round(sky())+'% now');
report('After 30 minutes there is still a pond',pond()>=p0*.4,p0+' water cells at the start, '+pond()+' now');

while(L.cardOpen)L.closeCards();L.run(true);
const bad=results.filter(r=>!r.ok).length,end=document.createElement('b');end.textContent=bad?bad+' of '+results.length+' checks failed':'All '+results.length+' checks passed';box.appendChild(end);
window.__done=true;
})();
