// Plants for the newer animal games: forest trees, palms, ferns, wide leaves and bushes. W.plants(L) uses the shape makers of a stage (animal-stage.js).
// look: 0 is for close up, 1 for a little way off, 2 for far away.
(()=>{
'use strict';
const T=THREE,W=SEAWORLD,{hash}=ANIMALRULES;
W.plants=L=>{const dice=s=>{let q=s*7919+1;return()=>(q=(q*16807)%2147483647)/2147483647},GREEN=[['#5fa23c','#2c5f2c'],['#7fb145','#3b6b2c'],['#4c9150','#22543a']],BARK=['#8a7462','#6d5a4c','#97877a'];
// joins leaves that are cut into leaflets with parts that aren't
const whole=l=>{for(const g of l)if(!g.attributes.comb)g.setAttribute('comb',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return L.pack(l)},plain=g=>{g.attributes.comb.array.fill(0);return g};
// a tall forest tree: a bare trunk with roots like fins, then a wide crown
const tree=(k,look,tall=1)=>{const z=dice(k*7+3),l=[],H=[7.2,6.2,8.4][k]*tall,n=look===0?8:look===1?6:5,big=look===0?2:1,bend=(z()-.5)*.8;l.push(L.limb([[0,-.3,0,.62],[0,.7,0,.42],[bend*.3,H*.4,.1,.33],[bend*.7,H*.75,.05,.28],[bend,H,0,.20]],BARK[k],look?5:8,'#4e4036'));
 if(!look)for(let i=0;i<5;i++){const a=i/5*6.283+z();l.push(L.limb([[Math.cos(a)*1.05,-.25,Math.sin(a)*1.05,.10],[Math.cos(a)*.55,.35,Math.sin(a)*.55,.13],[Math.cos(a)*.18,1.3,Math.sin(a)*.18,.12]],BARK[k],5,'#4e4036'))}
 for(let i=0;i<n;i++){const a=i*2.4+z(),q=i?1.35+1.25*z():0,y=H+.4+(i?(z()-.45)*1.7:1.0),r=(i?1.25+.55*z():1.75)*(look>1?1.18:1);l.push(L.lump(r,bend+Math.cos(a)*q,y,Math.sin(a)*q,GREEN[k][0],{low:GREEN[k][1],sy:.72,d:big,rough:.2,seed:i+k*9}));if(!look&&i&&i<5)l.push(L.limb([[bend*.8,H*.8,0,.13],[bend+Math.cos(a)*q*.55,H*.95,Math.sin(a)*q*.55,.09],[bend+Math.cos(a)*q*.9,y-.1,Math.sin(a)*q*.9,.05]],BARK[k],5))}return L.pack(l)};
const palm=look=>{const l=[L.limb([[0,-.2,0,.24],[.12,1.4,0,.17],[.35,3.2,.05,.14],[.75,5.2,.1,.13]],'#a58a68',look?5:7,'#7b644c')],n=look?9:14;for(let i=0;i<n;i++)l.push(L.frond({long:2.5+.5*hash(i,2),wide:.52,up:.75+.55*hash(i,5),drop:1.5,turn:i*2.39996,x:.75,y:5.2,z:.1,n:look?4:7,c:i%3?'#6fae45':'#8dbb50',low:'#3d7434'}));for(let i=0;i<5;i++)l.push(L.lump(.13,.75+Math.cos(i*1.3)*.2,5.0,.1+Math.sin(i*1.3)*.2,'#c98a3a',{d:1,rough:.02}));return whole(l)};
// a fern with n leaves, each made of q pieces, and a plant with wide leaves
const fern=(n,q,c=['#6db04a','#58a04a'],low='#2f6b34')=>whole(Array.from({length:n},(_,i)=>L.frond({long:.95+.3*hash(i,1),wide:.24,up:.75,drop:.85,turn:i*2.39996,n:q,c:c[i%2],low})));
const wide=(n,q,c=['#4f9a4c','#7cbc4c'],low='#2b6a38')=>whole(Array.from({length:n},(_,i)=>plain(L.frond({long:.8+.35*hash(i,3),wide:.30,up:1.15,drop:.75,turn:i*2.39996,n:q,c:c[i%2],low}))));
const bush=(d,c='#76a93f',low='#3a6e2e')=>L.pack([[.55,0,.32,0],[.42,.45,.24,.12],[.40,-.35,.22,.25],[.36,.05,.2,-.42]].map((q,i)=>L.lump(q[0],q[1],q[2],q[3],c,{low,sy:.8,d,rough:.2,seed:i+70})));
// places for n plants, picked at random. f(x,y) says how likely a plant is there, from 0 to 1
const spots=(n,f,s0,s1,o={})=>{const q=dice(o.seed||5),r=o.r||70,x0=o.x||0,y0=o.y||0,l=[];for(let i=0;i<n*(o.tries||14)&&l.length<n;i++){const x=x0+(q()*2-1)*r,y=y0+(q()*2-1)*(o.ry||r);if(q()<f(x,y)&&!(o.gap&&l.some(k=>Math.hypot(k.x-x,k.y-y)<o.gap)))l.push({x,y,h:q()*360,s:s0+(s1-s0)*q(),k:Math.floor(q()*3)})}return l};
return{dice,whole,plain,tree,palm,fern,wide,bush,spots,GREEN,BARK}};
})();
