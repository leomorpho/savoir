import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,brick} from '../../../../cards/parts.js';

export function run(mode){
 const shield=mode!=='plain',direct=mode==='direct',stopped=direct||!shield;
 const result=direct?'The owner cancelled the writer directly. The shield could not protect the receipt.'
  :stopped?'The plain wait forwarded cancellation. The writer stopped before saving the receipt.'
  :'The caller stopped waiting, but the shield kept the write alive. The receipt was saved.';
 return {shield,direct,stopped,result,ok:!stopped};
}
const modes={"plain": "Caller, plain wait", "shield": "Caller, shielded wait", "direct": "Writer task directly"};
const fixCases=[
 {q:"Cancel the waiting caller but let the writer finish its receipt.",ok:r=>!r.stopped,why:"A shield stops the caller’s cancellation from reaching the writer."},
 {q:"Stop both tasks with one cancellation sent to the caller. Both tasks honor cancellation.",ok:r=>r.stopped&&!r.direct,why:"An ordinary wait passes cancellation from the caller to the writer."},
];
const breakCases=[
 {q:"A shield is already in place. Make the writer stop before saving the receipt.",ok:r=>r.direct,why:"The shield covers only cancellation passed through the wait. A direct request still reaches the writer."},
 {q:"Lose the receipt by forwarding cancellation from the caller, without targeting the writer directly.",ok:r=>!r.direct&&r.stopped,why:"Without a shield, the waiting caller passes cancellation on to the writer."},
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
 fix:task('fix',fixCases,"A shield blocks cancellation forwarded through that wait. The caller still receives cancellation."),
 break:task('break',breakCases,"A shield does not block requests sent directly to the inner task.")
};
export const figures={run:{mode:"plain",show:['mode']}};
export const button="Send cancellation";
export const settings=s=>shown([choices('mode',"Cancellation route",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // Two task blocks and the edge between them. A red edge is a cancellation travelling.
 const task=(x,col)=>g.slab(x,.3,2.2,2.2,col,.6);
 const caller=task(-2.7,C.purple),writer=task(2.7,C.cyan);
 g.label('Caller task',-2.7,0,2.3);g.label('Writer task',2.7,0,2.3);
 const edge=g.link([-1.6,.3],[1.6,.3],C.steel,.25);
 if(r.shield)brick(g,0,.9,.3,.35,1.8,2.3,C.blue);
 const receipt=page(g,2.7,1.2,.3,C.white,{w:.8,h:1});
 const from=r.direct?2.7:-2.7;
 const signal=g.ball(from,.5,-4.3,C.red,.45);
 g.label('Cancel',0,0,-4.3);
 g.slab(2.7,5,2.8,1.8,C.pale);g.label('Storage',-.2,0,5);
 return steps(r,ok,'Both tasks honor cancellation. Follow the red signal.',[
  a=>{
   g.link([from,-3.7],[from,-.9],C.red,.25);
   place(g,signal,from,1.1,r.direct?-1.2:.3,a);
   (r.direct?writer:caller).m.color.set(C.red);
   return r.direct?'The owner cancels the writer itself.':'The owner cancels the caller while it waits for the writer.';
  },
  a=>{
   if(r.direct){edge.m.color.set(C.red);caller.m.color.set(C.red)}
   else if(r.shield){g.link([-1.6,.3],[-.2,.3],C.red,.3);place(g,signal,-.7,.55,.3,a)}
   else{edge.m.color.set(C.red);writer.m.color.set(C.red);place(g,signal,1.2,.55,.3,a)}
   if(r.stopped&&a)g.shake(writer);
   return r.direct?'The writer stops, and the caller waiting on it sees that too.':r.shield?'The shield blocks the signal on its way to the writer.':'The wait forwards the cancellation to the writer.';
  },
  a=>{
   receipt.m.color.set(r.stopped?C.red:C.green);
   if(!r.stopped)place(g,receipt,2.7,.85,5,a);
   else if(a)g.shake(receipt);
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
