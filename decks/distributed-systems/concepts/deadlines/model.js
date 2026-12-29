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
spec.views=(c,r)=>{const {v0:a,v1:b,v2:d,variant=0}=c;return [{kind:'timeline',bars:[[0,a?5:9,!a],[2,a?5:10,!a]],limit:5,bad:!a},{kind:'timeline',bars:[[4,a&&d?4:8,!(a&&d)]],limit:5,bad:!(a&&d)},{kind:'timeline',bars:[[0,a&&b?5:10,!(a&&b)]],limit:5,bad:!(a&&b)}];};
const model=traceModel(spec);
export const {tasks,figures,button,result,board,settings}=model;
