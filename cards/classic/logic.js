// Pure rules. make(rnd) -> round, answers(round) -> every possible answer, judge(round, answer) -> {win, why}.
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const three=[0,1,2];
export const rules={
 fenceBreak:{ // answer k = freeze worker A just before step k
  make(r){const steps=pick(r,[['lock','work','save'],['lock','work','check','save'],['lock','check','work','save']]);
   const x=r();return {steps,guard:x<.25,forever:x>=.25&&x<.42}},
  answers:s=>[...s.steps.map((_,i)=>i),'safe'],
  judge(s,a){const safe=s.guard||s.forever;
   if(a==='safe')return {win:safe,why:'breakable'};
   if(s.forever)return {win:false,why:'forever'};
   if(a===0)return {win:false,why:'early'};
   if(s.steps.indexOf('check')>=a)return {win:false,why:'checked'};
   return s.guard?{win:false,why:'guard'}:{win:true}}},
 fenceGate:{ // accept or refuse each write
  make(r){let top=2+Math.floor(r()*3);const seen=top,kinds=shuffle(r,['old','same','up','jump']);
   if(kinds[0]==='old')kinds.reverse();kinds.push(pick(r,['old','up']));
   const w=kinds.map(k=>{if(k==='old')return top-1-Math.floor(r()*Math.min(2,top-1));if(k==='same')return top;return top+=k==='up'?1:2});
   return {seen,writes:w}},
  truth(s){let top=s.seen;return s.writes.map(t=>t>=top?(top=t,true):false)},
  answers:s=>Array.from({length:32},(_,n)=>s.writes.map((_,i)=>!!(n>>i&1))),
  judge(s,a){const t=rules.fenceGate.truth(s),i=t.findIndex((v,i)=>v!==a[i]);return i<0?{win:true}:{win:false,at:i,why:t[i]?'refused':'stale'}}},
 bulkFix:{ // one private pool: who gets it?
  make(r){const [a,b,c]=shuffle(r,three);return r()<.5?{risky:[a],vital:[b,c]}:{risky:[a,b],vital:[c]}},
  answers:()=>three,
  judge(s,a){for(const h of s.risky)for(const v of s.vital)if(h!==a&&v!==a)return {win:false,why:'shared',hang:h,down:v};return {win:true}}},
 bulkFind:{
  make(r){const c=r()<.2?'none':Math.floor(r()*3);const busy=pick(r,three.filter(i=>i!==c));return {culprit:c,busy}},
  answers:()=>[0,1,2,'none'],judge:(s,a)=>({win:a===s.culprit,why:s.culprit==='none'?'real':a==='none'?'missed':'moving'})},
 stampPredict:{
  make:r=>pick(r,[{expired:false,gate:false,stale:false},{expired:false,gate:true,stale:false},{expired:true,gate:false,stale:false},{expired:true,gate:false,stale:false},{expired:true,gate:false,stale:false},{expired:true,gate:true,stale:false},{expired:true,gate:true,stale:false},{expired:true,gate:false,stale:true},{expired:true,gate:true,stale:false}]),
  truth:s=>!s.expired||s.stale?'cache':s.gate?'wait':'db',
  answers:()=>['cache','wait','db'],judge:(s,a)=>({win:a===rules.stampPredict.truth(s),why:rules.stampPredict.truth(s)})},
 stampFix:{ // two gates, four entries
  make:r=>({items:shuffle(r,[{pop:5,pin:false},{pop:4,pin:false},{pop:5,pin:true},{pop:1,pin:false}])}),
  answers:()=>[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],
  judge(s,a){const bad=s.items.findIndex((e,i)=>e.pop>3&&!e.pin&&!a.includes(i));return bad<0?{win:true}:{win:false,why:'flood',bad}}},
 skewOrder:{ // answer = order in which the two people act, e.g. 0,1,0,1; each does check then leave
  make(r){const x=r();return {on:x<.27?3:2,recheck:x>=.27&&x<.54,story:Math.floor(r()*3)}},
  answers:()=>[[0,0,1,1],[1,1,0,0],[0,1,0,1],[0,1,1,0],[1,0,0,1],[1,0,1,0],'safe'],
  run(s,o){let on=s.on;const saw=[0,0],step=[0,0],log=[];
   for(const p of o){if(step[p]++===0){saw[p]=on;log.push([p,'look',on])}
    else if(saw[p]<2)log.push([p,'stay']);else if(s.recheck&&on<2)log.push([p,'blocked']);else{on--;log.push([p,'leave'])}}
   return {on,log}},
  judge(s,a){const safe=s.recheck||s.on===3;if(a==='safe')return {win:safe,why:'breakable'};
   const {on,log}=rules.skewOrder.run(s,a);return on===0?{win:true}:{win:false,why:s.on===3?'spare':log.some(l=>l[1]==='blocked')?'blocked':'saw'}}},
 skewSpot:{
  make:r=>({pairs:shuffle(r,['skew',...shuffle(r,['same','raise','look']).slice(0,2)])}),
  answers:()=>three,judge:(s,a)=>({win:s.pairs[a]==='skew',why:s.pairs[a]})},
};
// Brute force for skewSpot: both people look at the same starting state, then their changes land.
export const pairs={skew:{start:[1,1],acts:[[0,0],[1,0]]},same:{start:[1,1],acts:[[0,0],[0,0]]},raise:{start:[1,0],acts:[[0,0],[1,1]]},look:{start:[1,1],acts:[[0,0],null]}};
export function outcome(k){const {start,acts}=pairs[k],b=[...start],used=new Set();
 for(const a of acts){if(!a||used.has(a[0]))continue;const [i,v]=a;if(!v&&!start[1-i])continue;b[i]=v;used.add(i)}return b}
export function solve(id,s,rnd=()=>0){const w=rules[id].answers(s).filter(a=>rules[id].judge(s,a).win);return w[Math.floor(rnd()*w.length)]}
export function rng(n){return()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
