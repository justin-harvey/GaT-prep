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
const LAND=D.map(d=>{const p=[];let x=0,y=0,a=[1e9,1e9,-1e9,-1e9];for(let i=0;i<d.length;i+=2){x+=d[i];y+=d[i+1];const X=x/${Q},Y=y/${Q};p.push([X,Y]);a=[Math.min(a[0],X),Math.min(a[1],Y),Math.max(a[2],X),Math.max(a[3],Y)]}return{p,box:a}});
const onLand=(lat,lon)=>LAND.some(({p,box:b})=>{if(lon<b[0]||lon>b[2]||lat<b[1]||lat>b[3])return false;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>lat)!==(p[j][1]>lat)&&lon<(p[j][0]-p[i][0])*(lat-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c});
if(typeof module!=='undefined')module.exports={LAND,onLand};else{root.SEAMAP={LAND,onLand}}
})(typeof window!=='undefined'?window:globalThis);
`);
console.log(out.length,'shapes',out.reduce((a,d)=>a+d.length/2,0),'points');
