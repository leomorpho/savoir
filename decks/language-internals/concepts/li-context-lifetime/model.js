import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {} from '../../../../cards/parts.js';

export function run(mode){
 const tied=mode==='request',bounded=mode!=='open';
 const result=tied?'The job took the request lifetime too. The disconnect cancelled it unfinished.'
  :!bounded?'The job outlived the request, but the silent server holds it with no end.'
  :'The job outlived the request. Its own deadline ended the wait and it reported the failure.';
 return {tied,bounded,result,ok:!tied&&bounded};
}
const modes={"request": "Request context", "open": "No deadline", "own": "Own deadline"};
const fixCases=[
 {q:"Let the job survive the disconnect and still end if the server stays silent.",ok:r=>!r.tied&&r.bounded,why:"An independent context with its own deadline gives the job a lifetime that fits it."},
 {q:"Keep the job alive after the client leaves, without letting it wait forever.",ok:r=>!r.tied&&r.bounded,why:"The job needs its own bound once it no longer follows the request."},
];
const breakCases=[
 {q:"Make the disconnect cancel the job before it finishes.",ok:r=>r.tied,why:"The request context passes its cancellation to the job."},
 {q:"Make the job wait with nothing that will ever stop it.",ok:r=>!r.tied&&!r.bounded,why:"Without the request and without a deadline, a silent server holds the job."},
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
 fix:task('fix',fixCases,"The deadline belongs to the job, so the disconnect does not end it and a silent server cannot hold it forever."),
 break:task('break',breakCases,"The request context carries values and lifetime together.")
};
export const figures={run:{mode:"request",show:['mode']}};
export const button="Client leaves";
export const settings=s=>shown([choices('mode',"Job context",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // Two lifetimes on one time axis. The blue square is the trace ID, the link between lanes is inherited cancellation.
 const bar=(x0,x1,z,col)=>g.slab((x0+x1)/2,z,x1-x0,1.2,col,.3);
 g.slab(0,-2,7.8,1.4,C.grey,.08);g.slab(0,2.4,7.8,1.4,C.grey,.08);
 const tag=(x,z)=>g.slab(x,z,.5,.6,C.sky,.55);
 g.label('Request',-2.8,0,-4.1);g.label('Background job',-2,0,4.5);
 const req=bar(-3.8,-1.8,-2,C.purple);tag(-3.4,-2);g.label('Trace ID',-3.4,0,.2);
 let job,link,copy;
 return steps(r,ok,'A request starts a job that calls a server. The server will never answer.',[
  a=>{
   job=bar(-1.8,-.5,2.4,C.cyan);copy=tag(-3.4,-2);place(g,copy,-1.4,0,2.4,a);
   if(r.tied){link=g.slab(-1.5,.2,.22,3.2,C.purple,.14)}
   return r.tied?'The job copies the trace ID and hangs off the request context.':'The job copies the trace ID into a context of its own.';
  },
  a=>{
   bar(-1.8,.2,-2,C.purple);g.slab(.35,.2,.22,7,C.off,.6);g.label('Disconnect',1.35,0,-4.1);
   bar(-.5,.2,2.4,r.tied?C.red:C.cyan);
   if(r.tied){link.m.color.set(C.red);bar(.45,.9,2.4,C.red);job.m.color.set(C.red)}
   else bar(.45,1.6,2.4,C.cyan);
   return r.tied?'The request ends. Its cancellation travels down to the job.':'The request ends. The job has no link to it and goes on.';
  },
  a=>{
   if(!r.tied){
    if(r.bounded){bar(1.6,2.7,2.4,C.green);g.slab(2.9,2.4,.28,2,C.green,.9);g.label('Own deadline',2.7,0,4.5)}
    else{bar(1.6,3.1,2.4,C.gold);for(const x of [3.45,3.95,4.45])bar(x-.17,x+.17,2.4,C.gold)}
   }
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
