import {event} from '../python-board.js';
export function physics(c){const cpu=c.mode===0,copy=c.policy===2,overlap=c.policy!==0&&(!cpu||copy),tiny=c.mode===2;
const transfer=copy?(tiny?3:1):0,start=transfer,duration=tiny?.4:2,end=overlap?start+duration:start+duration*2;
return {cpu,copy,overlap,tiny,events:[...(copy?[event(2,0,transfer,tiny?'huge copy':'copy','wait')]:[]),event(0,start,start+duration,tiny?'len':'work',c.mode===1?'wait':'done'),event(1,overlap?start:start+duration,overlap?start+duration:start+duration*2,tiny?'len':'work',c.mode===1?'wait':'done'),event(2,Math.min(5.2,end),Math.min(6,end+.7),'done')],summary:tiny?(copy?'Copy costs more than the tiny work':(c.policy===1?'Threads add nothing to tiny work':'Tiny work stays beside its data')):cpu?(overlap?'Separate processes use several cores':'Python work takes turns on one lock'):overlap?'Independent I/O waits overlap':'I/O waits run sequentially'};}
export const tasks={compute:{make:r=>({mode:0,policy:0,target:'compute',variant:r()<.5?0:1}),q:s=>["Heavy pure-Python work must use several cores on a build with the interpreter lock.", "Independent I/O waits must overlap while keeping data in one process."][s.variant],solved:(s,c)=>{const r=physics(c);return c.variant?c.mode===1&&c.policy===1:c.mode===0&&c.policy===2},answer:s=>[{"mode": 0, "policy": 2}, {"mode": 1, "policy": 1}][s.variant],why:s=>"Processes have separate interpreter locks. Threads overlap I/O waits without copying work into separate processes.",real:"Benchmark representative workloads before choosing a pool. Check whether a computing library releases the interpreter lock before assuming processes are necessary."},copy:{make:r=>({mode:0,policy:0,target:'copy',variant:r()<.5?0:1}),q:s=>["Huge lists are already local. Each job only reads its length. Avoid worker overhead and transfer.", "Heavy Python computations have small inputs. Use separate cores despite a small transfer cost."][s.variant],solved:(s,c)=>{const r=physics(c);return c.variant?c.mode===0&&c.policy===2:c.mode===2&&c.policy===0},answer:s=>[{"mode": 2, "policy": 0}, {"mode": 0, "policy": 2}][s.variant],why:s=>"Choose according to work saved versus data moved. Tiny local operations do not repay process transfer; heavy independent Python work can.",real:"Send compact inputs to process workers and keep reusable data near the work. Compare serialization time with useful computation time."}};
export const simulate=physics;
export const figures={trace:{mode:0,policy:0,variant:0}};
export const button='Run';
import {C} from '../../../../cards/stage.js';
import {steps,options} from '../../../../cards/steps.js';
export const settings=()=>[options('mode','Work',['Python loops','Waiting for replies','Tiny job, huge data']),options('policy','Run with',['One worker','Threads','Processes'])];
export function timeline(g,c){
 const r=physics(c),Z=[-2.8,-.4,2],x=t=>-2.5+t*1.42,kind=c.mode===0?'work':c.mode===1?'wait':'tiny',good=r.tiny?c.policy===0:r.cpu?c.policy===2:c.policy!==0;
 ['Job 1','Job 2','Copying'].forEach((t,i)=>{g.label(t,-4.3,0,Z[i]);g.slab(1.2,Z[i],7.4,1.3,C.mist,.12)});
 g.label('Time →',1.2,0,3.7);
 const bar=e=>g.slab((x(e.start)+x(e.end))/2,Z[e.lane],(e.end-e.start)*1.42-.06,.95,e.lane===2?C.gold:e.lane?C.purple:C.blue,.38);
 const parts=r.events.filter(e=>e.label!=='done'),starts=[...new Set(parts.map(e=>e.start))].sort((a,b)=>a-b),end=Math.max(...parts.map(e=>e.end));
 const events=starts.map(t=>a=>{
  const now=parts.filter(e=>e.start===t);now.forEach(e=>{const o=bar(e);if(a)g.hop(o)});
  if(now[0].lane===2)return r.tiny?'First the huge data is copied to the other processes.':'First the input is copied to the other processes.';
  if(now.length>1)return kind==='work'?'Each process has its own lock, so both jobs compute at once.':kind==='wait'?'Both jobs wait for their replies at the same time.':'Both tiny jobs run at the same time.';
  return now[0].lane?'Only now can job 2 start.':kind==='work'?c.policy===1?'Job 1 holds the one lock, so job 2 cannot compute.':'Job 1 computes. Job 2 has to wait.':kind==='wait'?'Job 1 waits for its reply, and the only worker waits with it.':'Job 1 reads a length. That takes no time at all.';
 });
 events.push(()=>{g.link([x(end),-3.6],[x(end),2.8],good?C.green:C.red,.1);
  return kind==='work'?['One worker did the jobs one after the other.','Threads share one lock for Python code, so nothing got faster.','Two cores worked at once. The copy was worth it.'][c.policy]
   :kind==='wait'?['The waits ran one after the other.','The waits overlap, and nothing had to be copied.','The waits overlap too, but only after a copy that threads do not need.'][c.policy]
   :['Done at once, right beside the data.','Threads add only overhead to such a tiny job.','The copy took far longer than the job itself.'][c.policy]});
 return steps(r,good,'Two jobs. Will they overlap, or run one after the other?',events,1300);
}
