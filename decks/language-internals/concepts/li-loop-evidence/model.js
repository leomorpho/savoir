import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {} from '../../../../cards/parts.js';

export function run(mode){
 const blocked=mode==='block',sent=mode!=='queue';
 const result=blocked?'The call holds the loop. The timer and the reply are both late.'
  :sent?'The server has the request. The timer ran on time while the reply was pending.'
  :'The request still needs a connection. The timer ran on time because the wait freed the loop.';
 return {blocked,sent,result,ok:!blocked};
}
const modes={"block": "Blocking call", "queue": "Pool queue", "remote": "Remote reply"};
const fixCases=[
 {q:"The timer fires on time. No connection has been assigned yet. Reproduce the delay.",ok:r=>!r.sent&&!r.blocked,why:"The request waits for a pool slot before it can send. The loop is free to run the timer."},
 {q:"The server received the request. The timer fires on time but the reply is late. Reproduce this.",ok:r=>r.sent&&!r.blocked,why:"An asynchronous wait for the server leaves the loop free after sending."},
];
const breakCases=[
 {q:"Make a slow request stop an unrelated timer from running on schedule.",ok:r=>r.blocked,why:"A blocking call on the loop prevents the timer from getting a turn."},
 {q:"Make the request miss its deadline before the server even sees it. Keep the timer on time.",ok:r=>!r.sent&&!r.blocked,why:"The queue for a connection can consume the whole budget before anything is sent."},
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
 fix:task('fix',fixCases,"A task that suspends while waiting for a slot leaves the loop free for other work."),
 break:task('break',breakCases,"A timer needs the same thread. It cannot run until the blocking call returns.")
};
export const figures={run:{mode:"block",show:['mode']}};
export const button="Start request";
export const settings=s=>shown([choices('mode',"Source of delay",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // Time runs to the right. Above: when the timer is due. Middle: what the loop thread runs. Below: where the request is.
 const due=[-2.6,-.9,.8,2.5],bar=(x0,x1,z,col,h=.3)=>{const o=g.slab((x0+x1)/2,z,x1-x0-.06,1.3,col,h);o.visible=false;return o};
 g.slab(0,0,7.6,1.5,C.grey,.08);g.slab(0,3.4,7.6,1.5,C.mist,.08);
 const marks=due.map(x=>g.disc(x,0,-3.4,.42,.2,C.white));
 g.label('Timer due',0,0,-4.7);g.label('Loop thread',0,0,1.5);
 const where=g.label(r.blocked?'Request: blocking call':r.sent?'Request: at the server':'Request: waiting for a connection',0,0,5);
 const cuts=[-3.6,-1.3,1.2,3.4];
 const part=[0,1,2].map(i=>bar(cuts[i],cuts[i+1],3.4,r.blocked?C.red:r.sent?C.blue:C.gold));
 const hold=[0,1,2].map(i=>bar(cuts[i],cuts[i+1],0,C.red,.35));
 const run_=(i,a)=>{const d=g.disc(due[i],0,-3.4,.34,.3,C.green);marks[i].m.color.set(C.green);place(g,d,due[i],0,0,a)};
 const tick=(n,list,a)=>{part[n].visible=true;if(r.blocked){hold[n].visible=true;list.forEach(i=>marks[i].m.color.set(C.red))}else list.forEach(i=>run_(i,a))};
 return steps(r,ok,'A request starts. A timer is due four times while it is pending.',[
  a=>{
   tick(0,[0],a);
   return r.blocked?'The blocking call takes the loop thread. The first timer cannot run.':r.sent?'The request is sent, then waits. The thread is free for the timer.':'No connection yet. The waiting task leaves the thread free.';
  },
  a=>{
   tick(1,[1,2],a);
   return r.blocked?'Due times pile up with nothing recorded. That is a gap in the samples.':'Each timer runs when due, while the request is still pending.';
  },
  a=>{
   tick(2,[3],a);
   if(r.blocked){const d=g.disc(3.95,0,-3.4,.34,.3,C.gold);place(g,d,3.95,0,0,a)}
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
