// The question side of every scene: text, choices, a reason for each choice, the general principle and where it shows up.
// ask(s) -> {q, read?, opts:[{t, a, e}], shuffle?}. `a` is an answer logic.js can judge; the scene can act it out.
import {rules} from './logic.js';
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const uniq=o=>o.filter((x,i)=>x&&o.findIndex(y=>y&&y.t===x.t)===i);
export const questions={
 fenceBreak:{
  idea:'A worker cannot tell that it has been paused. Any check it makes itself can go stale before it saves. Only the storage sees every save, so the storage has to reject the old one.',
  real:'Long garbage collection pauses, a frozen virtual machine or a slow network all cause this. Redis locks with an expiry have the problem too. The fix is a fencing token: a number that goes up with every lock grant and that storage checks on every write.',
  ask(s){const say={lock:'taking the lock',work:'doing its work',check:'checking the lock'},c=s.steps.indexOf('check'),n=s.steps.length,gaps=uniq([{t:0},c>0&&{t:c},{t:n-1}]).map(x=>x.t);
   const e=k=>k===0?'Blue has no lock yet. When it resumes it takes a new one, so its save is current.':s.forever?'Red cannot get the lock while Blue is paused, so there is no newer work to overwrite.':c>=k?'Blue checks the lock after it resumes, sees that it is gone, and stops.':s.guard?'Red’s save carried a newer token. Storage remembers it and rejects Blue’s older one.':'The lock expires and Red saves newer work. Blue resumes, still believes it holds the lock'+(c>0?' because it already checked':'')+', and saves over Red.';
   return {q:'Blue holds a lock while it works. The lock '+(s.forever?'never expires':'expires if Blue stalls')+', and storage '+(s.guard?'rejects any token older than the newest it has seen':'accepts every save')+'. When could a long pause make Blue overwrite Red’s newer work?',
    opts:[...gaps.map(k=>({t:k===0?'Just before taking the lock':'After '+say[s.steps[k-1]]+', before '+(s.steps[k]==='save'?'saving':say[s.steps[k]]),a:k,e:e(k)})),
     {t:'Never: this setup is safe',a:'safe',e:s.guard?'A late save still arrives, but storage rejects it because its token is old.':s.forever?'Nobody else can get in. The price: if Blue crashes, everyone waits forever.':'Nothing here stops a late save. The lock can expire during a pause, and storage accepts whatever arrives.'}]}}},
 fenceGate:{shuffle:true,
  idea:'Storage needs to remember one number: the highest token it has accepted. A lower token means that worker has already lost the lock. An equal token is the same holder saving again. A gap only means some holder never saved.',
  real:'The check and the save must happen in one atomic step, for example UPDATE ... WHERE token <= :mine. Otherwise two saves can pass the check together. ZooKeeper and etcd both hand out increasing numbers you can use as tokens.',
  ask(s){const t=rules.fenceGate.truth(s),run=f=>{let top=s.seen;return s.writes.map(w=>{const ok=f(w,top);if(ok)top=Math.max(top,w);return ok})},text=a=>{const r=a.map((v,i)=>v?0:i+1).filter(Boolean);return r.length?(r.length>1?'Saves ':'Save ')+and(r):'None of them'};
   const mk=(a,e)=>({t:text(a),a,e});
   return {q:'Storage has already accepted token '+s.seen+'. Five more saves arrive, in this order, with tokens '+and(s.writes)+'. Which should it reject?',
    opts:uniq([mk(t,s.writes.map((w,i)=>t[i]?'':'Save '+(i+1)+' carries token '+w+', but storage had already seen '+Math.max(s.seen,...s.writes.slice(0,i))+'.').filter(Boolean).join(' ')+' The rest are equal to or higher than the newest token so far.'),
     mk(run((w,top)=>w>top),'This also rejects a repeated token. The same holder may save more than once, and it still holds the lock.'),
     mk(run((w,top)=>w===top||w===top+1),'This rejects a token for skipping a number. A gap is normal: some holder took the lock and never saved.'),
     mk(run(()=>true),'A worker that lost the lock long ago would overwrite newer work.'),
     mk(run(w=>w>=s.seen),'This compares with token '+s.seen+' only. Storage must raise its number each time it accepts a newer one.')]).slice(0,4)}}},
};
