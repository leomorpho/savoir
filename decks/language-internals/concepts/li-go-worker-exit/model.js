import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {} from '../../../../cards/parts.js';

export function run(mode){
 const stops=mode==='cancel',exits=mode!=='bare';
 const result=stops?'The worker saw the cancellation, stopped computing and returned.'
  :exits?'The send went into the buffer, so the worker returned. All the work was still done.'
  :'The send waits for a receiver that has left. This goroutine never ends.';
 return {stops,exits,result,ok:exits};
}
const modes={"bare": "Unbuffered", "buffer": "Buffer of one", "cancel": "Unbuffered + cancel"};
const fixCases=[
 {q:"Stop the useless computation as well as letting the worker exit.",ok:r=>r.stops,why:"Only a worker that checks for cancellation can stop before the work is complete."},
 {q:"Let the worker finish all its computation and then exit, with no cancellation.",ok:r=>r.exits&&!r.stops,why:"A buffer of one accepts the single result, even with nobody receiving."},
];
const breakCases=[
 {q:"Leave the worker stuck after the caller has gone.",ok:r=>!r.exits,why:"An unbuffered send blocks until somebody receives."},
 {q:"Let the worker exit, but waste the whole computation on a result nobody reads.",ok:r=>r.exits&&!r.stops,why:"The buffer frees the send and does nothing about the work."},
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
 fix:task('fix',fixCases,"A buffer only frees the send. Stopping the work takes a signal the worker listens to."),
 break:task('break',breakCases,"An unbuffered send needs a partner, and the caller has left.")
};
export const figures={run:{mode:"bare",show:['mode']}};
export const button="Caller times out";
export const settings=s=>shown([choices('mode',"Worker sends on",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // Two goroutine stacks, the newest frame on top, with the channel between them.
 const frame=(x,z,col,text)=>{const o=g.slab(x,z,2.5,1.25,col,.3),t=g.label(text,x,.35,z,'pill');o.gone=()=>{o.visible=false;t.set('','none')};o.say=s=>t.set(s);return o};
 g.label('Caller stack',-2.8,0,4.7);g.label('Worker stack',2.8,0,4.7);
 g.slab(0,-.4,1.5,1.7,r.exits&&!r.stops?C.sky:C.steel,.08);g.label(r.exits&&!r.stops?'Buffer':'Channel',0,0,1.3);
 const main=frame(-2.8,2.9,C.sky,'serve()'),wait=frame(-2.8,1.4,C.purple,'receive');
 const work=frame(2.8,2.9,C.sky,'worker()'),top=frame(2.8,1.4,C.cyan,'compute()');
 const done=[0,1,2,3].map(i=>{g.slab(1.55+i*.83,-1.5,.7,.9,C.grey,.1);const o=g.slab(1.55+i*.83,-1.5,.65,.8,C.cyan,.3);o.visible=false;return o});
 g.label('Work done',2.8,0,-3);
 const fill=n=>done.forEach((o,i)=>o.visible=i<n);
 return steps(r,ok,'The caller waits for one result. The worker is computing it.',[
  a=>{
   fill(2);
   return 'The work is half done. The caller has a time limit.';
  },
  a=>{
   wait.gone();main.gone();
   if(r.stops){g.link([-1.4,2.9],[1.4,2.9],C.red,.3);top.m.color.set(C.red)}
   return r.stops?'The caller times out and cancels. The worker checks and sees it.':'The caller times out and returns. Nothing tells the worker.';
  },
  a=>{
   if(r.stops){top.gone();work.gone()}
   else{
    fill(4);
    if(r.exits){const v=g.slab(2.8,1.4,.8,.8,C.green,.45);place(g,v,0,.1,-.4,a);top.gone();work.gone()}
    else{top.say('send, blocked');top.m.color.set(C.red);work.m.color.set(C.red);const v=g.slab(1.2,.2,.8,.8,C.gold,.45);if(a)g.shake(top)}
   }
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
