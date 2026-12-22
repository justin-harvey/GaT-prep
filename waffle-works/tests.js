/* node waffle-works/tests.js: checks every explanation and story, then lets pretend kids play for weeks. */
const F=require('./facts.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m);}};
const calc=s=>{let m;if(m=s.match(/^(\d+) \+ (\d+)$/))return +m[1]+ +m[2];if(m=s.match(/^(\d+) − (\d+)$/))return m[1]-m[2];if(m=s.match(/^half of (\d+)$/))return m[1]/2;if(m=s.match(/^(\d+) tens$/))return m[1]*10;if(m=s.match(/^1 row of (\d+)$/))return +m[1];return NaN;};
ok(F.ALL.length===55,'55 facts');ok(F.ORDER.map(t=>F.fresh(t).length).join()==='10,9,8,7,6,5,4,3,2,1','each table brings one fact fewer');
for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){const t=F.trick(a,b);ok(t.p===a*b&&t.rows*t.n===a*b,`trick ${a}x${b}`);ok(calc(t.sum)===a*b,`sum ${a}x${b}: ${t.sum}`);ok(!t.cut||t.cut[0]+t.cut[1]===t.rows,`cut ${a}x${b}`);ok(!t.say.includes(' '+a*b+'.')||t.rows<=2,`${a}x${b} gives the answer away: ${t.say}`);}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
F.STORY.forEach((s,i)=>{for(let a=2;a<=10;a++)for(let b=2;b<=10;b++)for(let e=2;e<=Math.min(9,a*b-2);e++){const [text,ans]=s.make(a,b,e),n=(text.match(/\d+/g)||[]).map(Number);
  const w=[a*b-e,a*b+e,a*b-e,a*b+e,b,a,e][i];ok(ans===w&&ans>0&&Number.isInteger(ans),`story ${i} ${a} ${b} ${e}`);ok(n.length>=2,'story numbers');}});
for(let i=0;i<4000;i++){const s=F.story({},rnd);ok(s.answer>0&&Number.isInteger(s.answer),'story answer');}
// a pretend kid: skill rises with each time a fact is seen, and fades between days
function kid(name,start,learn,days){
  const f={},skill={};F.ALL.forEach(k=>{const [a]=F.parts(k);skill[k]=start(a,F.parts(k)[1]);});let now=new Date(2026,0,5,16).getTime(),hit=0,all=0,log=[],maxRun=0;
  for(let d=0;d<days;d++){for(let sh=0;sh<2;sh++){const s=F.newShift();const seq=[];
      for(let i=0;i<F.SHIFT;i++){const k=F.pick(f,s,now,rnd);ok(F.ALL.includes(k),`${name}: picked ${k}`);const isNew=F.box(f,k)===0,p=skill[k],right=rnd()<p,quick=rnd()<p*p;
        const n=seq.lastIndexOf(k);if(n>=0)maxRun=Math.max(maxRun,F.GAP-(seq.length-n));seq.push(k);
        F.mark(f,k,{right,quick,helped:false},now);F.took(s,k,right,isNew);skill[k]=Math.min(.98,p+(1-p)*learn);if(!isNew){all++;hit+=right;}now+=9000;}
      ok(new Set(seq).size>=4,`${name}: only ${new Set(seq).size} different facts in a shift`);}
    now+=F.DAY-216000;Object.keys(skill).forEach(k=>{skill[k]=Math.max(start(...F.parts(k)),skill[k]*.985);});if([0,6,13,29,59].includes(d))log.push(`day ${d+1}: `+F.counts(f).join('/'));}
  const c=F.counts(f);console.log(`${name}\n  new/learning/knows/memorized  ${log.join('   ')}\n  right on facts seen before: ${Math.round(100*hit/all)}%   closest repeat short by ${Math.max(0,maxRun)}`);return c;}
ok(kid('Knows 1s, 2s, 5s and 10s',(a,b)=>[1,2,5,10].some(x=>x===a||x===b)?.93:.15,.28,60)[3]>=48,'average kid memorizes most facts in 60 days');
ok(kid('Starting from zero',()=>.1,.24,60)[3]>=35,'beginner makes real progress in 60 days');
const c=kid('Knows them all',()=>.98,.3,14);ok(c[0]===0,'expert meets every fact within 2 weeks');
{const f={},t=new Date(2026,0,5,9).getTime();F.mark(f,'6x7',{right:true,quick:true},t);ok(F.box(f,'6x7')===3,'quick first answer counts as known');F.mark(f,'6x7',{right:true,quick:true},t+6e4);ok(F.box(f,'6x7')===3,'same day never counts as memorized');F.mark(f,'6x7',{right:true,quick:true},t+F.DAY);ok(F.box(f,'6x7')===4,'next day does');F.mark(f,'6x7',{right:false},t+2*F.DAY);ok(F.box(f,'6x7')===2,'a miss goes back to learning');}
ok(F.pay(5,false,0)===0&&F.pay(12,true,0)===3,'tokens');console.log(bad?`${bad} problems`:'All good');process.exit(bad?1:0);
