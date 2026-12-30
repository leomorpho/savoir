import {C} from '../../../../cards/stage.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const bounded=!!a,stopped=bounded&&!!b,retrySafe=bounded&&!!d,ok=bounded&&stopped&&retrySafe;
 return {ok,summary:ok?'Work stays inside user budget':'Work outlives useful request',steps:[{name:'Nested call',text:bounded?'remaining time':'new full limit',bad:!bounded},{name:'Next retry',text:retrySafe?'too late: skip':'starts anyway',bad:!retrySafe},{name:'Caller leaves',text:stopped?'children stop':'children run',bad:!stopped}]};
}
export const spec={
 "controls": [
  {
   "name": "Budget",
   "values": [
    "per-call only",
    "shared deadline"
   ]
  },
  {
   "name": "At expiry",
   "values": [
    "keep work",
    "cancel below"
   ]
  },
  {
   "name": "Retry",
   "values": [
    "always start",
    "check remaining"
   ]
  }
 ],
 "context": [
  "Page has a whole-job limit",
  "Checkout has a whole-job limit"
 ],
 "fixQ": [
  "Stop nested work when the user’s budget ends, and avoid retries that cannot finish.",
  "Stop nested work when checkout’s budget ends, and avoid retries that cannot finish."
 ],
 "breakQ": [
  "Use a shared deadline and check retries, but let child work continue after the caller leaves.",
  "Cancel at expiry, but show why independent per-call limits still extend the whole request."
 ],
 "fixWhy": "Pass one deadline down, check remaining time before starting a retry, and propagate cancellation at expiry. Per-try limits remain useful but do not bound the whole request.",
 "breakWhy": "A deadline is a budget, not automatic cancellation. Independent call limits restart the budget at each step, while unpropagated expiry leaves work running for nobody.",
 "real": "Share a deadline, check the remaining budget before each retry, and cancel work below when it expires."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===1&&c.v1===0&&c.v2===1:c.v0===0&&c.v1===1&&c.v2===1;
export const {tasks,figures,button,settings:states}=traceModel(spec);
import {steps,options} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';
export const settings=()=>[
 options('v0','Time limit',['Per call','Shared']),
 options('v1','At the limit',['Go on','Cancel']),
 options('v2','Retry',['Always','If in time'])
];
// Three nested calls on a time axis. The pale bar is the time a call may use, the bar on it is work.
export function timeline(g,c){
 const r=simulate(c),x=t=>-2.6+t*.57,Z=[-2.9,-.7,1.5],START=[0,2,4],shared=!!c.v0,stopped=shared&&!!c.v1,retry=!(shared&&c.v2);
 ['Orders','Payment','Bank'].forEach((t,i)=>g.label(t,-4.3,0,Z[i]));
 for(const t of [0,5,10])g.label(t+' s',x(t),0,3.1);
 flag(g,x(10),-4.3,C.red);g.label('User leaves',x(10)-2,0,-5);
 const bar=(i,a,b,col,d,h)=>b>a&&g.slab((x(a)+x(b))/2,Z[i],x(b)-x(a)-.05,d,col,h);
 const limit=i=>bar(i,START[i],shared?10:START[i]+10,C.pale,1.3,.12),work=(i,a,b,col=C.blue)=>bar(i,a,b,col,.75,.34);
 return steps(r,r.ok,'The user waits 10 s at most. How long will the calls below run?',[
  ()=>{limit(0);work(0,0,2);return 'Orders may use 10 s, as long as the user waits.'},
  ()=>{limit(1);work(0,2,4);work(1,2,4);return shared?'Payment gets only the 8 s that are left.':'Payment starts a fresh limit of 10 s. It ends after the user has left.'},
  ()=>{limit(2);work(0,4,8);work(1,4,8);work(2,4,7.5);work(2,7.5,8,C.red);return 'The bank call fails at 8 s. Trying again would take 4 s.'},
  ()=>{work(0,8,10);work(1,8,10);if(retry)work(2,8,10,C.gold);return !retry?'Only 2 s are left, so no retry starts.':c.v2?'The bank call has its own limit with time left, so it starts again.':'The bank call starts again without looking at the time.'},
  ()=>{
   if(stopped)return 'The user leaves at 10 s. Everything below is cancelled.';
   work(0,10,c.v1?10:13,C.red);work(1,10,c.v1?12:13,C.red);if(retry)work(2,10,12,C.red);
   return 'The user leaves at 10 s. The calls below go on.';
  },
  ()=>r.ok?'No work outlives the user, and no retry was wasted.':stopped?'The retry never had enough time. That work was wasted.':'The red work is for a user who has already left.'
 ],1100);
}
