import {event} from '../python-board.js';
export function physics(c){
 const cpu=c.mode===0,tiny=c.mode===2,copy=c.policy===2,overlap=copy||c.mode===1&&c.policy===1;
 const transfer=copy?(tiny?3:1):0,start=transfer,duration=tiny?.4:2,end=overlap?start+duration:start+duration*2;
 return {cpu,copy,overlap,tiny,events:[
  ...(copy?[event(2,0,transfer,tiny?'huge copy':'copy','wait')]:[]),
  event(0,start,start+duration,tiny?'len':'work',c.mode===1?'wait':'done'),
  event(1,overlap?start:start+duration,overlap?start+duration:start+duration*2,tiny?'len':'work',c.mode===1?'wait':'done'),
  event(2,Math.min(5.2,end),Math.min(6,end+.7),'done')
 ],summary:tiny?(copy?'Copy costs more than the tiny work':(c.policy===1?'Threads take turns on tiny work':'Tiny work stays beside its data'))
  :cpu?(overlap?'Separate processes use several cores':'Python work runs one job at a time')
   :overlap?'Independent I/O waits overlap':'I/O waits run sequentially'};
}
const heavy={
 mode:0,policy:2,q:'Two heavy jobs run Python loops on a build with the interpreter lock. Use two cores. The inputs are small.',
 why:'Use <kbd>Processes</kbd>. Each process has its own lock, so the jobs can use two cores. Here the time saved makes up for the copy.'
};
const waiting={
 mode:1,policy:1,q:'Two jobs wait for network replies. Make the waits overlap while keeping the data in one process.',
 why:'Use <kbd>Threads</kbd>. A thread releases the lock while waiting for a reply, so both waits can run together in one process.'
};
const tiny={
 mode:2,policy:0,q:'Two tiny jobs read the lengths of huge lists already in memory. Avoid pool setup and copying the lists.',
 why:'Use <kbd>One worker</kbd>. Each job does so little that it can run beside its data faster than setting up a pool or copying a list.'
};
const worth={
 ...heavy,q:'Two jobs each run a Python loop for a long time. Copying their small inputs is quick. Finish both as soon as you can.',
 why:'Use <kbd>Processes</kbd>. The copy takes a moment, and then both loops run at once on two cores. That saves more time than it costs.'
};
const rounds={compute:[heavy,waiting],copy:[tiny,worth]};
function task(target,real){
 const round=s=>rounds[target][s.variant];
 return {
  make(r){
   const variant=r()<.5?0:1,{mode,policy}=round({variant}),starts=[0,1,2].filter(p=>p!==policy);
   return {mode,policy:starts[Math.floor(r()*starts.length)],target,variant,show:['policy']};
  },
  q:s=>round(s).q,
  solved:(s,c)=>c.policy===round(s).policy,
  answer:s=>({policy:round(s).policy}),
  why:s=>round(s).why,
  real
 };
}
export const tasks={
 compute:task('compute','Time jobs like the ones you run. Some libraries release the lock while they compute, so threads can help there too.'),
 copy:task('copy','Send small inputs to process workers when you can. Measure the time spent copying as well as the time spent computing.')
};
export const simulate=physics;
export const figures={
 trace:{mode:0,policy:1,variant:0,show:['policy']},
 waiting:{mode:1,policy:0,variant:0,show:['policy']}
};
export const button='Run';
import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';
export const settings=s=>shown([
 options('mode','Work',['Python loops','Waiting for replies','Tiny job, huge data']),
 options('policy','Run with',['One worker','Threads','Processes'])
],s);
export function timeline(g,c){
 const task=tasks[c.target];
 if(task)c={...c,mode:rounds[c.target][c.variant].mode};
 const r=physics(c),Z=[-2.8,-.4,2],x=t=>-2.5+t*1.42,kind=c.mode===0?'work':c.mode===1?'wait':'tiny',good=task?task.solved(c,c):r.cpu?r.overlap:r.overlap&&!r.copy;
 ['Job 1','Job 2','Copying'].forEach((t,i)=>{g.label(t,-4.3,0,Z[i]);g.slab(1.2,Z[i],7.4,1.3,C.mist,.12)});
 g.label('Time →',1.2,0,3.7);
 const bar=e=>g.slab((x(e.start)+x(e.end))/2,Z[e.lane],(e.end-e.start)*1.42-.06,.95,e.lane===2?C.gold:e.lane?C.purple:C.blue,.38);
 const parts=r.events.filter(e=>e.label!=='done'),starts=[...new Set(parts.map(e=>e.start))].sort((a,b)=>a-b),end=Math.max(...parts.map(e=>e.end));
 const events=starts.map(t=>a=>{
  const now=parts.filter(e=>e.start===t);now.forEach(e=>{const o=bar(e);if(a)g.hop(o)});
  if(now[0].lane===2)return r.tiny?'First the huge data is copied to the other processes.':'First the input is copied to the other processes.';
  if(now.length>1)return kind==='work'?'Each process has its own lock, so both jobs compute at once.':kind==='wait'?'Both jobs wait for their replies at the same time.':'Both tiny jobs run at the same time.';
  return now[0].lane?'Only now can job 2 start.':kind==='work'?c.policy===1?'Job 1 holds the one lock, so job 2 cannot compute.':'Job 1 computes. Job 2 has to wait.':kind==='wait'?'Job 1 waits for its reply, and the only worker waits with it.':'Job 1 reads a length. It finishes quickly.';
 });
 events.push(()=>{g.link([x(end),-3.6],[x(end),2.8],good?C.green:C.red,.1);
  return kind==='work'?['One worker did the jobs one after the other.','Threads share one lock for Python code, so nothing got faster.','Two cores worked at once. The jobs finished sooner even with the copy.'][c.policy]
   :kind==='wait'?['The waits ran one after the other.','The waits overlapped in one process. There was no copy.','The waits overlapped after a copy. The jobs ran in separate processes.'][c.policy]
   :['One worker did both tiny jobs beside the data.','The threads still took turns. These tiny jobs gain nothing from a pool.','The copy took far longer than the job itself.'][c.policy]});
 const first=r.tiny?'Two jobs read the lengths of huge lists. Watch how much time goes to copying.'
  :r.cpu?'Two jobs run Python loops with the interpreter lock. Can both jobs compute at once?'
   :'Two jobs wait for network replies. Can their waits overlap in one process?';
 return steps(r,good,first,events,1300);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 compute:(s,c)=>s.variant!==1?'':c.policy===0?'The one worker sat through the first wait before starting the second, so the waits did not overlap.'
  :'The waits did overlap, but separate processes got copies of the data. It had to stay in one process.',
 copy:(s,c)=>s.variant===0&&c.policy===1?'Threads need a pool to be set up, and these tiny jobs still ran one at a time, so the setup bought nothing.':'',
};
