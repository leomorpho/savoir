// The question side of every scene: text, choices, a reason for each choice, the general principle and where it shows up.
// ask(s) -> {q, read?, opts:[{t, a, e}], shuffle?}. `a` is an answer logic.js can judge; the scene can act it out.
import {rules} from './logic.js';
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const shop=['Checkout','Search','Reviews'],page=['Home','Sale','Profile','News'];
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
 bulkFix:{
  idea:'A bulkhead limits how many workers one failure can hold. With one risky dependency, isolate the risk. With several, isolate the feature that must survive.',
  real:'This is a separate thread pool, connection pool or concurrency limit per dependency. The price is idle capacity in quiet pools. Timeouts are still needed, because they are what frees the stuck workers.',
  ask(s){const down=i=>s.vital.filter(v=>v!==i),risk=and(s.risky.map(i=>shop[i])),vit=and(s.vital.map(i=>shop[i]));
   return {q:vit+' must stay up. '+risk+(s.risky.length>1?' call partners':' calls a partner')+' that may hang. You can give one service its own pool of workers. Which one?',
    opts:[0,1,2].map(i=>{const r=rules.bulkFix.judge(s,i);return {t:shop[i],a:i,e:r.win?(s.risky.includes(i)?'If its partner hangs, it can only use up its own two workers. The shared pool stays free for '+vit+'.':'One extra pool cannot contain two risks. With its own workers, '+shop[i]+' keeps running even when the shared pool is full.')
     :shop[r.hang]+' still draws from the shared pool. When its partner hangs it takes every worker there, and '+shop[r.down]+' has none left.'}})}}},
 bulkFind:{
  idea:'A slow dependency does its damage by holding workers. The feature that fails is often healthy itself. It is only next in line for a worker that never comes back.',
  real:'In a thread dump, look at what the blocked threads are waiting for. A chart of in-flight calls per dependency shows it as well: a stuck dependency climbs and stays there. Set a timeout first, then a separate pool.',
  ask(s){const n=['Payments','Search','Reviews'];
   return {q:'Customers cannot check out because all five workers are taken. What is the cause?',read:'A worker takes the colour of the partner it is waiting for.',
    opts:[...n.map((x,i)=>({t:x+' has stopped answering',a:i,e:i===s.culprit?'Its calls go out and never return, so three of the five workers are stuck.':i===s.busy?'It is busy, but every call returns and frees its worker.':s.culprit==='none'?'Its calls return and free their workers.':'No worker is stuck waiting for it.'})),
     {t:'Nothing is stuck: there are too few workers',a:'none',e:s.culprit==='none'?'Every call returns. The work is healthy, and there is more of it than five workers can handle.':'Some calls never return. More workers would only get stuck as well, a little later.'}]}}},
 stampPredict:{
  idea:'When a popular entry expires, every request misses until someone refills it. Let one request rebuild it while the others wait, or keep serving the old copy during the refresh.',
  real:'Letting one request rebuild is called request coalescing, or single flight. Serving the old copy is stale-while-revalidate, which HTTP caches and CDNs support. Give a rebuild lock a timeout, in case the request that holds it crashes.',
  ask(s){const t=rules.stampPredict.truth(s);
   const e={cache:t==='cache'?(s.stale?'The old copy may be served, so everyone gets an answer at once. One request refreshes it.':'The copy is still valid, so no request needs the database.'):'The copy has expired and may not be served, so there is nothing to give them.',
    wait:t==='wait'?'The first request rebuilds the copy. The other nine wait and share the result, so the database runs one query.':t==='cache'?'Nobody has to wait, because the cache has a copy it may serve.':'Nothing holds the others back. Each request misses on its own and does not know about the rest.',
    db:t==='db'?'All ten miss together and run the same query. The database slows down, the refill takes longer, and still more requests miss.':t==='cache'?'The cache answers them, so they never reach the database.':'Only one rebuild is allowed at a time, so nine of the ten are held back.'};
   return {q:'Ten requests ask for the same page at once. Its cached copy '+(s.expired?'has expired':'is still fresh')+(s.stale?', but the cache may serve the old one while it refreshes':'')+'. '+(s.gate?'Only one request at a time may rebuild it.':'Any request may rebuild it.')+' What happens?',
    opts:[{t:'The cache answers all ten',a:'cache',e:e.cache},{t:'One rebuilds the page, nine wait',a:'wait',e:e.wait},{t:'All ten hit the database',a:'db',e:e.db}]}}},
 stampFix:{shuffle:true,
  idea:'The size of a stampede is roughly the request rate times the time a rebuild takes. An entry is dangerous when it is popular and can expire. Popularity alone is not enough.',
  real:'Rank keys by reads per second times rebuild time and protect the top of that list. Adding a little randomness to expiry times helps when many keys were loaded together, but it does nothing for a single hot key.',
  ask(s){const f=g=>s.items.map((e,i)=>g(e)?i:-1).filter(i=>i>=0),hot=f(e=>e.pop>3&&!e.pin),[pin]=f(e=>e.pin),[quiet]=f(e=>e.pop<3),P=(x,y)=>[x,y].sort(),name=a=>page[a[0]]+' and '+page[a[1]];
   const miss=a=>{const b=rules.stampFix.judge(s,a).bad,o=a.find(i=>!hot.includes(i));return page[b]+' is left open, and its whole line misses at once. '+page[o]+(o===pin?' never expires, so it needed no protection.':' gets so few requests that a miss there costs almost nothing.')};
   const mk=a=>({t:name(a),a,e:miss(a)});
   return {q:'Every cached page that can expire is about to. You can protect two of them, so that only one request rebuilds each. Which two?',read:'The red line shows how many requests want each page.',
    opts:[{t:name(P(...hot)),a:P(...hot),e:'Both have many requests waiting and a copy that expires. With one rebuild each, the database gets only a handful of queries.'},mk(P(hot[0],pin)),mk(P(hot[1],pin)),mk(P(hot[0],quiet))]}}},
 skewOrder:{
  idea:'A check is only worth something if the facts cannot change before you act on it. When both check first, each relies on something the other is about to change. Checking in the same step as the change closes that gap, and so does a spare person.',
  real:'Snapshot isolation allows this, including PostgreSQL’s Repeatable Read. Use Serializable and retry the transaction that gets aborted, or lock the rows you read with SELECT ... FOR UPDATE.',
  ask(s){const w=['doctor','guard','operator'][s.story],safe=s.on===3||s.recheck;
   return {q:'At least one '+w+' must stay on duty. Blue and Red are on duty'+(s.on===3?', and so is a third '+w+' who is staying':'')+'. Each one looks at the list and leaves only if someone else is on it.'+(s.recheck?' The list is checked again at the moment of leaving.':'')+' Which order leaves nobody on duty?',
    opts:[{t:'Blue looks and leaves, then Red looks and leaves',a:[0,0,1,1],e:s.on===3?'Red still sees the third person and leaves too, but that third person remains.':'Red looks after Blue has gone, sees only one person left, and stays.'},
     {t:'Both look, then both leave',a:[0,1,0,1],e:s.on===3?'Both leave, but the third person is still on duty.':s.recheck?'Blue leaves. When Red tries, the second check finds only one person left and stops it.':'Both see two people on duty, so both decide it is safe. The second to leave is acting on an old answer.'},
     {t:'No order does',a:'safe',e:safe?(s.on===3?'Two people can leave at most, and three are on duty.':'Checking and leaving happen in one step, so the decision never uses an old answer.'):'If both look before either leaves, both see two people and both go.'}]}}},
 skewSpot:{
  idea:'Write skew needs crossed reads: each side relies on a row the other side changes, and they change different rows. A check that only compares written rows never sees it.',
  real:'Typical cases are double-booked rooms, two withdrawals from linked accounts, and removing the last admin. If you cannot use Serializable, make both transactions write one shared row, so that they do conflict.',
  ask(s){const why={skew:'Each one sees the other row on and turns off a different row. No row is written twice, so both commit and both rows end up off.',same:'Both write the same row, so the database rejects one of them. The other row was never touched.',raise:'Blue sees the other row off, so it leaves its own on. The other change only turns a row on.',look:'Only one of them writes, so at most one row goes off.'};
   return {q:'One of two rows must stay on. Two transactions read both rows, then write at the same moment. Each turns a row off only if it saw the other one on. The database rejects two writes to the same row. Which pair can leave both rows off?',read:'The labels show what each transaction tries to write.',
    opts:s.pairs.map((p,i)=>({t:'Pair '+'ABC'[i],a:i,e:why[p]}))}}},
};
