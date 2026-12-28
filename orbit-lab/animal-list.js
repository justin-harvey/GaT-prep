// The 11 animals he can play. The Explorer journal, Animal Lab and the menus all read this list.
// id: its name in the journal. key: its page and its name in the save. n: how many things there are to do (8 if it isn't here). at: where it lives in Explorer Mode. notes: a little tune.
window.ANIMALS=(()=>{
'use strict';
const list=[
 {id:'humpback',key:'whale',n:6,at:'newfoundland',icon:'🐋',label:'Be the whale',name:'Humpback Whale',trick:'Blow a net of bubbles and leap out of the sea!',c:['#7fdcf7','#0a2f6b'],notes:[392,330,262,196]},
 {id:'spermwhale',key:'deep',at:'home',icon:'🐳',label:'Be the sperm whale',name:'Sperm Whale',trick:'See in the dark with clicks and meet a giant squid!',c:['#45b8e0','#030a1e'],notes:[262,196,165,131]},
 {id:'flamingo',key:'flamingo',n:7,at:'namibia',icon:'🦩',label:'Be the flamingo',name:'Flamingo',trick:'Stomp, eat upside down, and turn pink!',c:['#ffe3e8','#ff6f91'],notes:[330,392,494,659]},
 {id:'arcticfox',key:'fox',at:'svalbard',icon:'🦊',label:'Be the fox',name:'Arctic Fox',trick:'Listen, then pounce nose first into the snow!',c:['#b9d8f6','#4f7cc4'],notes:[523,659,784,1047]},
 {id:'gentoopenguin',key:'penguin',at:'falklands',icon:'🐧',label:'Be the penguin',name:'Gentoo Penguin',trick:'Zoom underwater and surf a wave to the beach!',c:['#9fe0f0','#0f5f94'],notes:[392,523,466,622]},
 {id:'forestelephant',key:'elephant',at:'gabon',icon:'🐘',label:'Be the elephant',name:'Forest Elephant',trick:'Grab, spray and pull with your trunk!',c:['#dff5c8','#1f5a45'],notes:[196,262,233,349]},
 {id:'sloth',key:'sloth',at:'amazon',icon:'🦥',label:'Be the sloth',name:'Sloth',trick:'Do everything… in… slow… motion.',c:['#e4f7c4','#355a2c'],notes:[392,349,330,262]},
 {id:'alligator',key:'gator',at:'everglades',icon:'🐊',label:'Be the alligator',name:'Alligator',trick:'Float like a log and carry your babies!',c:['#eef0c0','#2f5a50'],notes:[196,220,262,175]},
 {id:'baldeagle',key:'eagle',at:'maine',icon:'🦅',label:'Be the eagle',name:'Bald Eagle',trick:'Swoop for fish and build a giant nest!',c:['#a9d4f5','#3a6a94'],notes:[392,523,659,880]},
 {id:'tern',key:'tern',at:'iceland',icon:'🐦',label:'Be the tern',name:'Arctic Tern',trick:'Hover, dive, and fly all the way to Antarctica!',c:['#7cc4e4','#1c5a86'],notes:[1175,1568,1319,1760]},
 {id:'guanaco',key:'guanaco',at:'patagonia',icon:'🦙',label:'Be the guanaco',name:'Guanaco',trick:'Outrun a puma and win a spitting contest!',c:['#fff0c4','#a8702c'],notes:[392,440,392,587]}];
// what the save says: how many of the 50 animals are in his journal, and what he has done in each game. Every game is open from the start.
// found: he took its photo, so the journal has a button for it too
const ALL=50,read=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:{}}catch(e){return{}}};
function look(){const v=read('bb-orbit-lab-v1'),got=((v.sea||{}).wild||{}).got||{},n=Object.keys(got).filter(k=>got[k]).length,full=n>=ALL;return{n:Math.min(n,ALL),full,found:a=>!!got[a.id],goals:a=>Object.keys((v[a.key]||{}).done||{}).length,hero:a=>!!(v[a.key]||{}).hero}}
return{list,ALL,look,by:id=>list.find(a=>a.id===id),at:p=>list.find(a=>a.at===p)}})();
