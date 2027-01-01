import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';

export function run(mode){
 const cached=mode!=='read',paused=mode!=='hit';
 const result=!paused?'The lookup kept the loop. The ready heartbeat still has to wait.'
  :cached?'The result was ready, but the extra yield let the heartbeat run.'
  :'The missing result made the task suspend, so the heartbeat ran.';
 return {cached,paused,result,ok:paused};
}
const modes={"hit": "Cached", "read": "Pending read", "yielded": "Cached + yield"};
const fixCases=[
 {q:"Keep the cache hit and let a waiting heartbeat run before the next lookup.",ok:r=>r.cached&&r.paused,why:"An explicit yield gives back the loop even when the answer is ready."},
 {q:"The heartbeat runs while the lookup still lacks its answer. Reproduce that order.",ok:r=>!r.cached,why:"The read has to wait for data. The heartbeat can use the loop during that wait."},
];
const breakCases=[
 {q:"Delay the heartbeat through another lookup despite an await.",ok:r=>!r.paused,why:"The lookup completes immediately and there is no extra yield."},
 {q:"Keep the heartbeat waiting until the first answer is ready, then let it run before the next lookup.",ok:r=>r.paused&&r.cached,why:"The cache gives an answer right away. The extra yield then makes room for the heartbeat."},
];
function task(name,cases,real){
 const match=(s,mode)=>cases[s.variant].ok(run(mode));
 const modesFor=(s,ok)=>Object.keys(modes).filter(mode=>match(s,mode)===ok);
 return {
  make(random){
   const variant=random()<.5?0:1,starts=modesFor({variant},false);
   return {task:name,variant,mode:starts[Math.floor(random()*starts.length)],show:['mode']};
  },
  q:s=>cases[s.variant].q,
  solved:(s,c)=>match(s,c.mode),
  answer:s=>({mode:modesFor(s,true)[0]}),
  why:s=>cases[s.variant].why,
  real
 };
}
export const tasks={
 fix:task('fix',fixCases,"A chain of immediate answers can run in a single turn."),
 break:task('break',breakCases,"An await can finish within the current task step.")
};
export const figures={run:{mode:"hit",show:['mode']}};
export const button="Run lookup";
export const settings=s=>shown([choices('mode',"Lookup",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // The three places a task can be: waiting for data, running on the one thread, or in the ready queue.
 const at=i=>-3.25+1.3*i;
 g.slab(2,-6,3.4,1.7,C.mist,.08);g.label('Waiting for data',-1.6,0,-6);
 const tape=[0,1,2,3,4,5].map(i=>{g.slab(at(i),0,1.2,1.5,C.grey,.1);const s=g.slab(at(i),0,1.1,1.4,C.purple,.3);s.visible=false;return s});
 g.label('Loop thread, time →',0,0,1.6);
 g.slab(-.6,4.4,5.6,1.7,C.pale,.08);g.label('Ready queue',-.6,0,6.2);
 const chip=(x,z,col,name)=>{const o=g.slab(x,z,1.15,1,col,.5),t=g.label(name,x,1.2,z-.3);o.to=(x,z,a)=>{place(g,o,x,0,z,a);t.at(x,1.2,z-.3)};o.gone=()=>{o.visible=false;t.set('')};return o};
 const beat=chip(-2.4,4.4,C.cyan,'Heartbeat'),look=chip(at(0),-2,C.purple,'Lookup');
 const run_=(i,col)=>{tape[i].visible=true;tape[i].m.color.set(col)};
 return steps(r,ok,'The lookup is running. The heartbeat is already in the ready queue.',[
  a=>{
   run_(0,C.purple);
   if(!r.cached)look.to(2,-6,a);
   return r.cached?'The answer is cached. The await returns at once, on the same turn.':'No data yet. The lookup leaves the thread and waits.';
  },
  a=>{
   if(!r.paused){run_(1,C.purple);run_(2,C.purple);run_(3,C.purple);look.to(at(3),-2,a);return 'The next cached lookups run straight on. The turn never ends.'}
   if(r.cached)look.to(.6,4.4,a);
   beat.to(at(1),-2,a);run_(1,C.cyan);
   return r.cached?'The yield puts the lookup behind the heartbeat, which runs next.':'The thread is free, so the heartbeat takes the next turn.';
  },
  a=>{
   if(r.paused){beat.gone();look.to(at(2),-2,a);run_(2,C.purple)}
   else{run_(4,C.purple);run_(5,C.purple);look.to(at(5),-2,a);beat.m.color.set(C.red);if(a)g.shake(beat)}
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
