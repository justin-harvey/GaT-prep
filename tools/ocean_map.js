// Makes orbit-lab/ocean-map.js, the coastlines on Ocean Lab's chart. Natural Earth 1:50m, public domain.
// Uses the same land.json as tools/orbit_art.py:   node tools/ocean_map.js land.json
const fs=require('fs'),land=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),Q=20; // steps of 1/20 of a degree
const far=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
const thin=(r,e)=>{if(r.length<3)return r;let m=0,k=0;for(let i=1;i<r.length-1;i++){const d=far(r[i],r[0],r[r.length-1]);if(d>m){m=d;k=i}}return m>e?thin(r.slice(0,k+1),e).slice(0,-1).concat(thin(r.slice(k),e)):[r[0],r[r.length-1]]};
const area=r=>Math.abs(r.reduce((a,p,i)=>{const q=r[(i+1)%r.length];return a+p[0]*q[1]-q[0]*p[1]},0)/2);
const out=[];for(const poly of land)for(const ring of[poly[0]]){const a=area(ring);if(a<.008)continue;const h=Math.floor(ring.length/2),e=a<.5?.03:a<20?.07:.12;let t=thin(ring.slice(0,h+1),e).slice(0,-1).concat(thin(ring.slice(h),e)).map(p=>[Math.round(p[0]*Q),Math.round(p[1]*Q)]).filter((p,i,x)=>!i||p[0]!==x[i-1][0]||p[1]!==x[i-1][1]);if(t.length<4)continue;const d=[];let px=0,py=0;for(const[x,y]of t){d.push(x-px,y-py);px=x;py=y}out.push(d)}
fs.writeFileSync(__dirname+'/../orbit-lab/ocean-map.js',`// Coastlines of the Earth, from Natural Earth (public domain). Made by tools/ocean_map.js.
// Each line is one island or continent: steps of 1/${Q} degree, east then north.
(function(root){const D=[
${out.map(d=>JSON.stringify(d)).join(',\n')}
];
// Siberia and a few islands cross the edge of the map at 180 degrees. Those are kept in one piece and added twice, once at each edge.
const LAND=[];for(const d of D){const p=[];let x=0,y=0,off=0,last=null;for(let i=0;i<d.length;i+=2){x+=d[i];y+=d[i+1];const X=x/${Q};if(last!==null&&Math.abs(X-last)>180)off+=X<last?360:-360;last=X;p.push([X+off,y/${Q}])}
 const w=Math.min(...p.map(q=>q[0])),e=Math.max(...p.map(q=>q[0])),box=[w,Math.min(...p.map(q=>q[1])),e,Math.max(...p.map(q=>q[1]))];LAND.push({p,box});
 if(w<-180||e>180){const k=e>180?-360:360;LAND.push({p:p.map(q=>[q[0]+k,q[1]]),box:[w+k,box[1],e+k,box[3]]})}}
// every edge, sorted by shape into 1-degree bands, so asking "is this land?" is quick
const BAND=Array.from({length:180},()=>[]);for(const{p,box}of LAND){const mine={};for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]===b[1])continue;const lo=Math.max(0,Math.floor(Math.min(a[1],b[1])+90)),hi=Math.min(179,Math.floor(Math.max(a[1],b[1])+90));for(let k=lo;k<=hi;k++){if(!mine[k])BAND[k].push(mine[k]={w:box[0],e:box[2],l:[]});mine[k].l.push(a[0],a[1],b[0],b[1])}}}
const onLand=(lat,lon)=>{for(const s of BAND[Math.max(0,Math.min(179,Math.floor(lat+90)))]){if(lon<s.w||lon>s.e)continue;const e=s.l;let c=false;for(let i=0;i<e.length;i+=4){const y=e[i+1],v=e[i+3];if((y>lat)!==(v>lat)&&lon<(e[i+2]-e[i])*(lat-y)/(v-y)+e[i])c=!c}if(c)return true}return false};
if(typeof module!=='undefined')module.exports={LAND,onLand};else{root.SEAMAP={LAND,onLand}}
})(typeof window!=='undefined'?window:globalThis);
`);
console.log(out.length,'shapes',out.reduce((a,d)=>a+d.length/2,0),'points');
