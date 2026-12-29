// Pure rules. make(rnd) -> round, answers(round) -> every possible answer, judge(round, answer) -> {win, why}.
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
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
};
export function solve(id,s,rnd=()=>0){const w=rules[id].answers(s).filter(a=>rules[id].judge(s,a).win);return w[Math.floor(rnd()*w.length)]}
