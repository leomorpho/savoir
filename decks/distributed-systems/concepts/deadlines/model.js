import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';

const START=[0,2,4],FAIL=8,RETRY=4;
export function simulate({v0,v1,v2,seconds=10,target,variant}){
 const shared=!!v0||!!target&&variant===0;
 const cancel=!!v1||target==='fix'&&variant===1,check=!!v2||target==='break'&&variant===1;
 const limits=START.map(t=>shared?seconds:t+seconds);
 const retry=!check||limits[2]-FAIL>=RETRY;
 // Orders and Payment still have work to do after the Bank call fails.
 const ends=[13,13,FAIL+RETRY].map((t,i)=>cancel?Math.min(t,limits[i]):t);
 const late=ends.some((t,i)=>t>seconds&&(i!==2||retry));
 return {shared,cancel,check,limits,retry,ends,late,ok:!late&&!retry};
}
export const tasks={
 fix:{
  make(r){
   const variant=r()<.5?0:1;
   return variant?{target:'fix',variant,seconds:10,v0:0,v1:1,v2:0,show:['v0','v2']}
    :{target:'fix',variant,seconds:9,v0:1,v1:0,v2:0,show:['v1','v2']};
  },
  q:s=>(s.variant?'Each service stops at its own limit.':'All three calls share a '+s.seconds+' s deadline.')+' Keep work within the time the user waits and avoid starting a retry that cannot finish.',
  solved:(s,c)=>simulate({...s,v0:c.v0,v1:c.v1,v2:c.v2}).ok,
  answer:s=>s.variant?{v0:1,v2:1}:{v1:1,v2:1},
  why:s=>(s.variant?'Set <kbd>Time limit</kbd> to <kbd>Shared</kbd> so the calls below cannot get fresh time.':'Choose <kbd>Cancel</kbd> under <kbd>At the limit</kbd>.')+
   ' With only '+(s.seconds-FAIL)+' s left when the bank call fails, <kbd>Retry</kbd> should be <kbd>If in time</kbd>.',
  real:'Pass down the deadline, check the time left before each retry, and make each service stop when time runs out.'},
 break:{
  make(r){
   const variant=r()<.5?0:1;
   return {target:'break',variant,v0:1,v1:1,v2:1,show:variant?['v0','v1']:['v1','v2']};
  },
  q:s=>s.variant?'The bank checks its own time before retrying. Make work go past 10 s even though each service cancels at its own limit.'
   :'All calls share a 10 s deadline. Skip the retry and show how work already under way can still run past the limit.',
  solved:(s,c)=>{
   const r=simulate({...s,...c});
   return r.late&&(s.variant?!r.shared&&r.cancel:!r.cancel&&!r.retry);
  },
  answer:s=>s.variant?{v0:0,v1:1}:{v1:0,v2:1},
  why:s=>s.variant?'<kbd>Per call</kbd> gives Payment and Bank fresh limits. <kbd>Cancel</kbd> stops each at its own limit, so the work can still outlast the user.'
   :'<kbd>If in time</kbd> skips the retry. <kbd>Go on</kbd> leaves Orders and Payment doing work after the user leaves.',
  real:'A deadline tells a service when to stop. The service still has to stop its own work and pass the stop along.'},
};
export const figures={
 trace:{v0:0,v1:1,v2:1,show:['v0']},
 stop:{v0:1,v1:0,v2:1,show:['v1']},
};
export const button='Run';
export const settings=s=>shown([
 options('v0','Time limit',['Per call','Shared']),
 options('v1','At the limit',['Go on','Cancel']),
 options('v2','Retry',['Always','If in time'])
],s);

// The pale bar is the time a call may use. The bar on it is work.
export function timeline(g,c){
 const r=simulate(c),{shared,cancel,check,retry,limits,ends}=r,seconds=c.seconds??10;
 const x=t=>-2.6+t*.57,Z=[-2.9,-.7,1.5];
 ['Orders','Payment','Bank'].forEach((t,i)=>g.label(t,-4.3,0,Z[i]));
 for(const t of [0,5,10])g.label(t+' s',x(t),0,3.1);
 flag(g,x(seconds),-4.3,C.red);g.label('User leaves',x(seconds)-2,0,-5);
 const bar=(i,a,b,col,d,h)=>b>a&&g.slab((x(a)+x(b))/2,Z[i],x(b)-x(a)-.05,d,col,h);
 const limit=i=>bar(i,START[i],limits[i],C.pale,1.3,.12),work=(i,a,b,col=C.blue)=>bar(i,a,b,col,.75,.34);
 const first=c.target&&!c.variant?
  'The calls share a '+seconds+' s deadline. Watch what happens when the bank call fails.'
  :c.target==='fix'?'Each service stops at its own limit. Watch what happens when the bank call fails.'
  :c.target?'The user waits 10 s, and Bank checks its own time before retrying. Can work still run late?'
  :c.show.includes('v0')?'The user waits 10 s. Each service cancels at its limit and checks the time before a retry.'
  :'The calls share a 10 s deadline, and the bank skips any retry that cannot finish. Does work stop when the user leaves?';
 const task=tasks[c.target],ok=task?task.solved(c,c):r.ok;
 return steps(r,ok,first,[
  ()=>{limit(0);work(0,0,2);return 'Orders starts with '+seconds+' s for the request.'},
  ()=>{limit(1);work(0,2,4);work(1,2,4);return shared?'Payment gets only the '+(seconds-2)+' s that are left.':'Payment gets a fresh '+seconds+' s, past the time the user leaves.'},
  ()=>{limit(2);work(0,4,8);work(1,4,8);work(2,4,7.5);work(2,7.5,8,C.red);return 'The bank call fails at 8 s. A retry would take 4 s.'},
  ()=>{work(0,8,seconds);work(1,8,seconds);if(retry)work(2,8,seconds,C.gold);
   return !retry?'Only '+(seconds-8)+' s are left, so no retry starts.':check?'Bank has time left on its own limit, so it tries again.':'Bank tries again without checking the time.'},
  ()=>{
   if(!r.late)return 'The user leaves at '+seconds+' s and all work stops.';
   work(0,seconds,ends[0],C.red);work(1,seconds,ends[1],C.red);if(retry)work(2,seconds,ends[2],C.red);
   return retry?'The user leaves, but work below is still running.':'The user leaves while Orders and Payment are still working.';
  },
  ()=>{
   if(c.target==='break'&&c.variant&&!cancel)return 'Work ran late with At the limit set to Go on. Can it still run late with Cancel?';
   if(c.target==='break'&&!c.variant&&retry)return 'Bank started a retry. Show work going past the limit without one.';
   if(r.late)return shared?'Orders and Payment kept working after the shared deadline.':'The lower calls had fresh limits and kept working after the user left.';
   if(retry)return 'Work stopped in time, but the retry never had time to finish.';
   return 'All work stopped at the deadline and no retry was wasted.';
  }
 ],1100);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 break:(s,c)=>s.variant?!c.v1?'Work ran late, but only because no service stopped at its limit. The task asks for late work while each service cancels at its limit.'
   :c.v0?'The calls below got only the time left from one shared deadline and cancelled there, so no work ran past 10 s.':''
  :!c.v1?''
  :c.v2?'No retry started, but every service cancelled at the shared deadline. All work stopped at 10 s, so nothing ran late.'
   :'Every service cancelled at 10 s, so nothing ran late. Bank also started a retry, which you had to skip.',
};
