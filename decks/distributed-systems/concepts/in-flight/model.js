import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const need=a?12:3,capacity=b?8:4,active=d?Math.min(need,3):Math.min(need,capacity),full=!d&&need>=capacity,ok=!!a&&!b&&!!d;
 return {ok,summary:full?'Pool full at unchanged traffic':d?'Active work bounded':'Pool has room',steps:[{name:'Arrivals',text:'same rate',bad:false},{name:'In progress',text:active+' / '+capacity+' slots',bad:full},{name:'New requests',text:d?'limited':full?'waiting':'can enter',bad:full}]};
}
export const spec={
 "controls": [
  {
   "name": "Dependency",
   "values": [
    "fast",
    "slow"
   ]
  },
  {
   "name": "Pool",
   "values": [
    "normal",
    "larger"
   ]
  },
  {
   "name": "Admission",
   "values": [
    "unbounded",
    "limit active"
   ]
  }
 ],
 "context": [
  "Same incoming traffic",
  "Same request arrival rate"
 ],
 "fixQ": [
  "Demonstrate slowdown at constant traffic, but bound active work without merely enlarging the pool.",
  "Demonstrate slowdown at constant traffic, but bound active work without merely enlarging the pool."
 ],
 "breakQ": [
  "Make the larger pool fill at unchanged traffic when the dependency slows.",
  "Keep the normal pool size, but make it fill solely by slowing the dependency."
 ],
 "fixWhy": "At unchanged arrival rate, slower completion keeps work in progress longer. Bound active work or fix the slow dependency; a larger pool only delays filling.",
 "breakWhy": "Arrivals need not increase. Each slow request holds a slot longer, so a larger pool also fills if enough slow work is admitted.",
 "real": "Slower requests keep slots longer. Limit active admissions or restore dependency speed; enlarging the pool only delays saturation."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===1&&c.v2===0&&c.v1===(c.variant===0?1:0);
spec.views=(c,r)=>{const {v0:a,v1:b,v2:d,variant=0}=c;const cap=b?8:4,need=a?12:3;return [{kind:'timeline',bars:[[0,.6,0],[2,2.6,0],[4,4.6,0],[6,6.6,0]]},{kind:'slots',n:d?3:Math.min(need,cap),slots:cap,bad:!d&&need>=cap},{kind:'timeline',bars:[[0,a?9:2,0],[2,a?10:4,0],[4,a?11:6,0]],limit:5,bad:!!a&&!d}];};
const model=traceModel(spec);
export const {tasks,figures,button,result,board,settings}=model;
