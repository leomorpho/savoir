import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const changed=!!d,inputStable=!!a||!changed,orderStable=!!b,ok=!!a&&!!b&&changed;
 return {ok,summary:inputStable&&orderStable?'Replay commands match':'Replay diverges',steps:[{name:'Input',text:a?'recorded value':changed?'new live value':'same by chance',bad:!inputStable},{name:'Iteration',text:b?'same order':'order differs',bad:!orderStable},{name:'Commands',text:inputStable&&orderStable?'match record':'different branch',bad:!inputStable||!orderStable}]};
}
export const spec={
 "controls": [
  {
   "name": "Input source",
   "values": [
    "live read",
    "saved result"
   ]
  },
  {
   "name": "Branch order",
   "values": [
    "unordered set",
    "stable order"
   ]
  },
  {
   "name": "Replay day",
   "values": [
    "same value",
    "value changed"
   ]
  }
 ],
 "context": [
  "Replay a clock-based decision",
  "Replay a setting-based decision"
 ],
 "fixQ": [
  "Keep the recorded decisions identical even when the outside value changes and set order might differ.",
  "Keep the recorded decisions identical even when a setting changes and set order might differ."
 ],
 "breakQ": [
  "Stabilize collection order, yet make replay choose a new branch after a live input changes.",
  "Record outside input, yet make replay emit commands in another order from an unordered set."
 ],
 "fixWhy": "Read changing inputs in recorded steps, then decide from those saved results in stable order. Replay must reproduce decisions, not re-observe the world.",
 "breakWhy": "Either a live outside value or unstable iteration can change the commands during replay. Recording only one source of nondeterminism does not fix the other.",
 "real": "Record outside inputs and use stable decision order, so replay emits the same commands."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===1&&c.v2===1:c.v0===1&&c.v1===0&&c.v2===1;
spec.views=(c,r)=>{const {v0:a,v1:b,v2:d,variant=0}=c;return [{kind:'sequence',items:a?[1,1]:[1,d?2:1],bad:!a&&!!d},{kind:'sequence',items:b?[1,2,3]:[3,1,2],bad:!b},{kind:'sequence',items:a&&b?[1,2,3]:[1,-2,3],bad:!a||!b}];};
const model=traceModel(spec);
export const {tasks,figures,button,result,board,settings}=model;
