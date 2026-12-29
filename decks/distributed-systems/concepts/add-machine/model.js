import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const moved=a?2:9,ready=!!b,room=!!d,ok=!!a&&ready&&room;
 return {ok,summary:ok?'Only the newcomer’s share moves':'Migration disrupts requests',steps:[{name:'Key mapping',text:moved+' keys move',bad:!a},{name:'New owner',text:ready?'data present':'empty reads',bad:!ready},{name:'Copy load',text:room?'fits capacity':'overloaded',bad:!room}]};
}
export const spec={
 "controls": [
  {
   "name": "Mapping",
   "values": [
    "remainder",
    "partitions"
   ]
  },
  {
   "name": "New owner",
   "values": [
    "no copy",
    "copy first"
   ]
  },
  {
   "name": "Capacity",
   "values": [
    "nearly full",
    "headroom"
   ]
  }
 ],
 "context": [
  "Add server D",
  "Replace server C"
 ],
 "fixQ": [
  "Add a machine without remapping every key or serving missing data. Leave copying headroom.",
  "Replace a machine without changing key partitions or serving missing data. Leave copying headroom."
 ],
 "breakQ": [
  "Make reads fail even though key partitions stay fixed and copying has headroom.",
  "Make reads fail after replacement even with stable partitions and copying headroom."
 ],
 "fixWhy": "Keep key-to-partition mapping stable, copy the reassigned partitions before routing to their new owner, and leave capacity for copying.",
 "breakWhy": "Stable partition IDs do not copy data. Routing to the new owner before the copy finishes sends reads to an empty machine.",
 "real": "Use stable partitions, copy before routing, and keep capacity for migration work."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===1&&c.v1===0&&c.v2===1;
spec.views=(c,r)=>{const {v0:a,v1:b,v2:d,variant=0}=c;const old=[0,0,0,1,1,1,2,2,2],now=a?[0,0,3,1,1,1,2,2,3]:[0,1,2,3,0,1,2,3,0];return [{kind:'ownership',items:old},{kind:'ownership',items:now,bad:!a},{kind:'slots',n:b?2:0,slots:2,bad:!b||!d}];};
const model=traceModel(spec);
export const {tasks,figures,button,result,board,settings}=model;
