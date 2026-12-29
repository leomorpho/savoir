import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const error=a?1:5,gap=b?6:1,overlap=gap<=2*error,ok=!overlap&&!!d;
 return {ok,summary:overlap?'Ranges overlap: order unknown':d?'Certain order before confirmation':'Order known; confirmation too early',steps:[{name:'Clock A',text:'['+(10-error)+', '+(10+error)+']',bad:false},{name:'Clock B',text:'['+(10+gap-error)+', '+(10+gap+error)+']',bad:overlap},{name:'Confirm',text:d?'uncertainty passed':'may still be future',bad:!d}]};
}
export const spec={
 "controls": [
  {
   "name": "Clock error",
   "values": [
    "wide",
    "narrow"
   ]
  },
  {
   "name": "Event gap",
   "values": [
    "close",
    "far apart"
   ]
  },
  {
   "name": "Confirm",
   "values": [
    "immediate",
    "wait out error"
   ]
  }
 ],
 "context": [
  "Write A, then write B",
  "Commit A, then start B"
 ],
 "fixQ": [
  "Make the clock ranges separate and confirm only after uncertainty has passed.",
  "Make the clock ranges separate and confirm only after uncertainty has passed."
 ],
 "breakQ": [
  "Show that narrower clocks can still leave close events unordered. Confirm immediately.",
  "Show that far-apart events can still be unordered when uncertainty is wide. Confirm immediately."
 ],
 "fixWhy": "Only disjoint ranges establish real-time order. Waiting until the assigned timestamp is certainly past makes confirmation safe for later starts.",
 "breakWhy": "Clock precision is a range, not exact truth. A gap smaller than the combined uncertainty does not prove order, even if the displayed timestamps differ.",
 "real": "Overlapping ranges cannot establish order. Confirm only after the assigned timestamp is certainly in the past."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v2===0&&(c.variant===0?c.v0===1&&c.v1===0:c.v0===0&&c.v1===1);
spec.views=(c,r)=>{const {v0:a,v1:b,v2:d,variant=0}=c;const e=a?1:5,gap=b?6:1;return [{kind:'range',lo:5-e,hi:5+e,overlap:gap<2*e?[5+gap-e,5+e]:null},{kind:'range',lo:5+gap-e,hi:5+gap+e,bad:gap<=2*e,overlap:gap<2*e?[5+gap-e,5+e]:null},{kind:'timeline',bars:[[0,d?e*2:0.2,!d]],limit:e*2,bad:!d}];};
spec.grid='clock';
const model=traceModel(spec);
export const {tasks,figures,button,result,board,settings}=model;
