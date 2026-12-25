// Every emoji on the site is shown as one of our own drawings, so it looks the same on every phone, tablet and computer.
// Made by tools/pictures/build.py. Don't edit this file by hand: change the drawings in tools/pictures/set-*.txt and build again.
// The emoji stays in the page as hidden text, so buttons, tests and reading aloud work just as before. Only the look changes.
(()=>{
'use strict';
const ART=/*PICTURES*/,NAME=/*NAMES*/,SIGN=new Set(/*SIGNS*/),norm=s=>s.replace(/\uFE0F/g,'');
let rx,hit,id=new Map(),sheet=null;
const build=()=>{const k=Object.keys(ART).sort((a,b)=>b.length-a.length),q=s=>[...s].map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\uFE0F?')+'\\uFE0F?';rx=new RegExp('('+k.map(q).join('|')+')','u');hit=new RegExp(rx.source,'gu')};
const file=(k,c)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 100 100">${c?ART[k].replace(/#1d1d1d/g,c):ART[k]}</svg>`).replace(/'/g,'%27');
const rule=t=>{if(!sheet){const s=document.createElement('style');(document.head||document.documentElement).appendChild(s);sheet=s.sheet;
  for(const r of['x-i{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.25em;background:center/contain no-repeat;overflow:hidden;text-indent:9em;white-space:nowrap;line-height:1;text-align:left;letter-spacing:0;flex:none;-webkit-user-select:none;user-select:none}','x-i.x-sign{width:.84em;height:.84em;vertical-align:-.06em;background:currentColor;-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat}','@media print{x-i{-webkit-print-color-adjust:exact;print-color-adjust:exact}}'])sheet.insertRule(r,sheet.cssRules.length)}sheet.insertRule(t,sheet.cssRules.length)};
// each picture gets its own small style, the first time it's needed
const cls=k=>{let c=id.get(k);if(!c){c='x-p'+id.size;id.set(k,c);const u=`url('${file(k)}')`;rule(SIGN.has(k)?`x-i.${c}{-webkit-mask-image:${u};mask-image:${u}}`:`x-i.${c}{background-image:${u}}`);if(SIGN.has(k))c+=' x-sign';id.set(k,c)}return c};
const pic=t=>{const k=norm(t),e=document.createElement('x-i');e.className=cls(k);e.textContent=t;e.setAttribute('role','img');e.setAttribute('aria-label',NAME[k]||t);return e};
const SKIP=/^(SCRIPT|STYLE|TEXTAREA|TITLE|OPTION|NOSCRIPT|X-I)$/i;
function text(n){const p=n.parentNode;if(!p||SKIP.test(p.nodeName)||p.namespaceURI==='http://www.w3.org/2000/svg'||p.isContentEditable)return;const v=n.nodeValue;if(!v||!rx.test(v))return;
 const parts=v.split(rx).filter(s=>s!==''),one=parts.length===1,run=[];
 // words, pictures and line breaks that sit side by side stay together, as they did when they were all text
 const near=q=>q&&(q.nodeName==='BR'||q.nodeType===3&&q.nodeValue.trim());let a=n;while(near(a.previousSibling))a=a.previousSibling;for(let q=a;q&&(q===n||near(q));q=q.nextSibling)run.push(q);
 const box=one&&run.length===1?document.createDocumentFragment():document.createElement('x-t');if(run.length===1&&(!/\s/.test(v.trim())||v.length<15&&SIGN.has(norm(parts[0]))))if(box.style)box.style.whiteSpace='nowrap';
 const put=(to,t)=>{for(const s of t)to.appendChild(rx.test(s)?pic(s):document.createTextNode(s))};if(run.length===1){put(box,parts);p.replaceChild(box,n);return}
 p.insertBefore(box,a);for(const q of run)if(q===n){put(box,parts);n.remove()}else box.appendChild(q)}
function look(n){if(n.nodeType===3)return text(n);if(n.nodeType!==1||SKIP.test(n.nodeName))return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(text)}
build();
new MutationObserver(l=>{for(const m of l)if(m.type==='characterData')text(m.target);else for(const n of m.addedNodes)look(n)}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});

// maps, signs and pictures drawn on a canvas
const imgs=new Map(),img=(k,c)=>{const q=k+(c||'');let i=imgs.get(q);if(!i){i=new Image();i.src=file(k,c);imgs.set(q,i)}return i},G=CanvasRenderingContext2D.prototype,fill=G.fillText,stroke=G.strokeText,size=G.measureText,px=g=>parseFloat((/([\d.]+)px/.exec(g.font)||[0,16])[1]);
const wide=(g,l,s)=>l.map(t=>rx.test(t)?s*1.2:size.call(g,t).width);
function draw(g,f,t,x,y,on){t=String(t);if(!rx.test(t))return false;const s=px(g),l=t.split(rx).filter(q=>q!==''),w=wide(g,l,s),all=w.reduce((a,b)=>a+b,0),al=g.textAlign,b=g.textBaseline;let q=x-(al==='center'?all/2:al==='right'||al==='end'?all:0);const my=y+(b==='middle'?0:b==='top'||b==='hanging'?s*.5:b==='bottom'?-s*.5:-s*.34);g.save();g.textAlign='left';
 l.forEach((p,i)=>{if(rx.test(p)){if(on){const k=norm(p),m=img(k,SIGN.has(k)&&typeof g.fillStyle==='string'?g.fillStyle:''),z=SIGN.has(k)?s*.84:s*1.2;if(m.complete&&m.naturalWidth)g.drawImage(m,q+(s*1.2-z)/2,my-z/2,z,z);else fill.call(g,p,q,y)}}else f.call(g,p,q,y);q+=w[i]});g.restore();return true}
G.fillText=function(t,x,y,m){if(!draw(this,fill,t,x,y,true))m===undefined?fill.call(this,t,x,y):fill.call(this,t,x,y,m)};
G.strokeText=function(t,x,y,m){if(!draw(this,stroke,t,x,y,false))m===undefined?stroke.call(this,t,x,y):stroke.call(this,t,x,y,m)};
G.measureText=function(t){t=String(t);if(!rx.test(t))return size.call(this,t);const r=size.call(this,t.replace(hit,'M')),w=wide(this,t.split(rx).filter(q=>q!==''),px(this)).reduce((a,b)=>a+b,0);return{width:w,actualBoundingBoxAscent:r.actualBoundingBoxAscent,actualBoundingBoxDescent:r.actualBoundingBoxDescent,actualBoundingBoxLeft:0,actualBoundingBoxRight:w}};

window.PICTURES={has:t=>!!ART[norm(t)],svg:t=>ART[norm(t)],url:t=>file(norm(t)),
 // a page can bring more drawings, like the ones made for the word puzzles
 add(more,names){for(const k in more)if(!ART[norm(k)])ART[norm(k)]=more[k];for(const k in names||{})NAME[norm(k)]=names[k];build();if(document.body)look(document.body)},
 // draw these ahead of time, for pages that paint them once on a canvas
 ready:l=>Promise.all(l.map(t=>{const i=img(norm(t));return i.decode?i.decode().catch(()=>{}):0}))};
PICTURES.ready(['⭐','🧪','🏗️','🌍']);
})();
