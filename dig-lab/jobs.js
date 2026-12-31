// Dig Lab, the jobs: how the ground starts, what it should look like at the end, and how it is scored.
(root=>{
'use strict';const S=root.SIM||require('./sim.js');
const inside=(x,z,x0,x1,z0,z1)=>x>=x0&&x<=x1&&z>=z0&&z<=z1,sm=t=>{t=S.clamp(t,0,1);return t*t*(3-2*t)};
const mound=(x,z,cx,cz,r,h)=>{const d=Math.hypot(x-cx,z-cz);return d<r?h*sm(1-d/r):0};
const JOBS=[
{id:'pad',m:'dozer',name:'Level the pad',what:'Make a flat pad for a shed.',brief:'Push the bumps into the dips until the pad is flat. Green means just right, red is too high, blue is too low.',tip:'Take thin cuts. Small passes make a flat pad.',start:[0,14,0],tol:.13,box:[-6,6,-9,5],
 ground(){S.shape((x,z,h)=>{const m=mound(x,z,-2.5,1.5,3.4,.55)+mound(x,z,2.8,-2,3.2,.5)+mound(x,z,-2,-6,2.8,.42)-mound(x,z,2.6,2.4,2.6,.42)-mound(x,z,-3,-2.6,2.4,.4)-mound(x,z,2.6,-6.4,2.4,.4);const k=inside(x,z,-9,9,-12,17)?0:1;return m?[h*k+m,m>0?m:0]:h*k})},plan:(x,z)=>inside(x,z,-6,6,-9,5)?0:null},
{id:'fill',m:'dozer',name:'Fill the hole',what:'Push a dirt pile into an old pit.',brief:'Use the big pile to fill the pit, then smooth it over.',tip:'Push from behind the pile. Let the dirt fall in and stay back from the edge.',start:[0,17,0],tol:.24,box:[-4,4,-11,-5],
 ground(){S.shape((x,z,h)=>{const d=Math.max(Math.abs(x)-3.2,Math.abs(z+8)-2.2),p=d<0?-1.05*sm(-d/1+.25):0,m=mound(x,z,0,5,5.2,1.9),k=inside(x,z,-12,12,-16,20)?0:1;return m?[h*k+m,m]:h*k+p})},plan:(x,z)=>inside(x,z,-4,4,-11,-5)?0:null},
{id:'ramp',m:'dozer',name:'Build a ramp',what:'Cut and fill a steady slope.',brief:'Shape a ramp that climbs from the flat ground up to the high bench. No steps and no holes.',tip:'Start at the top, push dirt downhill and spread it thin.',start:[0,-15,Math.PI],tol:.24,box:[-3,3,-7,7],
 ground(){S.shape((x,z,h)=>{const k=inside(x,z,-14,14,-24,22)?0:1,w=S.clamp(1-Math.max(0,Math.abs(x)-10)/2.6,0,1),b=S.clamp(1-Math.max(0,-20-z)/3,0,1);return h*k+1.6*w*b*sm((.9-z)/1.8)})},plan:(x,z)=>inside(x,z,-3,3,-7,7)?1.6*S.clamp((7-z)/14,0,1):null},
{id:'trench',m:'digger',name:'Dig a trench',what:'Dig a pipe trench 4 feet deep.',brief:'Dig between the stakes. Go down 4 feet (1.2 meters) and keep the bottom flat. Put the dirt well away from the edge.',tip:'Pull toward you in long, thin bites. Then back up and dig the next part.',start:[0,-1.6,0],tol:.36,box:[-.6,.6,-9,-3],trench:1,
 ground(){S.shape((x,z,h)=>inside(x,z,-13,13,-16,12)?0:h)},plan:(x,z)=>inside(x,z,-.6,.6,-9,-3)?-1.2:null},
{id:'load',m:'digger',name:'Load the truck',what:'Fill the dump truck without spilling.',brief:'Scoop from the pile and load the truck two times. Swing over the back of the truck, never over the cab.',tip:'Fill the bucket, curl it closed, lift, then swing. Open it low over the bed.',start:[0,2,0],truck:[6.4,3.6,0],loads:2,
 ground(){S.shape((x,z,h)=>{const m=mound(x,z,-2.5,-7,6.2,3)+mound(x,z,2.5,-8,4.5,2),k=inside(x,z,-12,12,-14,14)?0:1;return m?[h*k+m,m]:h*k})}},
];
for(const j of JOBS)j.score=()=>{if(j.loads)return null;const g=S.grade(j.plan,j.tol);if(j.trench){let near=0;for(let b=3;b<S.N-3;b++)for(let a=3;a<S.N-3;a++){const x=a*S.C-S.HALF,z=b*S.C-S.HALF;if(j.plan(x,z)===null&&inside(x,z,-1.6,1.6,-9.6,-2.4)&&S.L[b*S.N+a]>.22)near++}g.near=near}return g};
root.JOBS=JOBS;if(typeof module!=='undefined')module.exports=JOBS;
})(typeof window!=='undefined'?window:globalThis);
