// The message card at the top folds down to one line, so there is more sea and sky to see. Ocean Lab and Sky Lab both use it.
// P.fold remembers what he picked. need(true) opens the card for a moment that has buttons he must press; news() puts a dot on the button.
window.FOLD=(P,save,o={})=>{
 const $=i=>document.getElementById(i),card=$('coach'),b=document.createElement('button');let need=false;
 b.id='foldB';b.className='btn';b.innerHTML='<i></i>';(o.into||card).append(b);
 const folded=()=>!!P.fold&&!need;
 function draw(){const f=folded();$('play').classList.toggle('folded',f);b.setAttribute('aria-expanded',!f);b.setAttribute('aria-label',f?'Show the message':'Fold the message away');if(!f)b.classList.remove('news');if(o.changed)o.changed(f)}
 b.onclick=e=>{e.stopPropagation();if(o.tap)o.tap();P.fold=!folded();need=false;save();draw()};
 card.addEventListener('click',e=>{if(folded()&&!e.target.closest('button'))b.click()});
 draw();return{folded,draw,need(v){if(need!==!!v){need=!!v;draw()}},news(){if(folded())b.classList.add('news')}}};
