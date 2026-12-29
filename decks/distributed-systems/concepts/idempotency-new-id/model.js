import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const repeatStable=a===2||(a===1&&!d),scope=!!b,dup=scope&&!repeatStable,dropped=!scope,ok=a===2&&scope&&!!d;
 return {ok,summary:dup?'Retry charged twice':dropped?'Second purchase discarded':'One charge per intention',steps:[{name:'Retry ID',text:repeatStable?'same ID':'new ID',bad:!repeatStable},{name:'Retry effect',text:dup?'second charge':'deduplicated',bad:dup},{name:'New purchase',text:dropped?'new dropped':'accepted',bad:dropped}]};
}
export const spec={
 "controls": [
  {
   "name": "ID source",
   "values": [
    "per attempt",
    "memory only",
    "saved order ID"
   ]
  },
  {
   "name": "Intent scope",
   "values": [
    "customer ID",
    "order + step"
   ]
  },
  {
   "name": "Restart",
   "values": [
    "no crash",
    "caller crashes"
   ]
  }
 ],
 "context": [
  "Retry order 77, then buy again",
  "Retry order 88, then buy again"
 ],
 "fixQ": [
  "After a caller crash, retry one purchase without duplication and accept a later distinct purchase.",
  "After a caller crash, retry one purchase without duplication and accept a later distinct purchase."
 ],
 "breakQ": [
  "Use the right intention scope, yet duplicate a charge after restart by keeping its random ID only in memory.",
  "Keep IDs persistent, yet drop a real second purchase by using the customer as the ID."
 ],
 "fixWhy": "Save one ID per order and step before the first attempt. The same intention reuses it after a crash; a new intention gets another.",
 "breakWhy": "A memory-only ID changes after restart. A customer-wide ID has the opposite bug: it treats two real purchases as repeats and suppresses the second.",
 "real": "Persist an order-and-step ID before trying; reuse it only for retries of that one intention."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===1&&c.v1===1&&c.v2===1:c.v0===2&&c.v1===0&&c.v2===1;
spec.views=(c,r)=>{const {v0:a,v1:b,v2:d,variant=0}=c;const stable=a===2||(a===1&&!d);return [{kind:'sequence',items:stable?[1,1,1]:[1,2,3],bad:!stable},{kind:'slots',n:b&&!stable?2:1,slots:2,bad:b&&!stable},{kind:'sequence',items:b?[1,2]:[1,1],bad:!b}];};
const model=traceModel(spec);
export const {tasks,figures,button,result,board,settings}=model;
