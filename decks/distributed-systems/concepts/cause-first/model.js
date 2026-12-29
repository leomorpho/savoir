import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const early=!a,held=early&&b&&d,orphan=early&&!held,ok=early&&!!b&&!!d;
 return {ok,summary:orphan?'Effect visible before cause':held?'Effect held until cause':'Arrival order happens to be safe',steps:[{name:'First arrival',text:early?'effect arrives':'cause arrives',bad:false},{name:'Reader now',text:held?'effect waiting':orphan?'orphan effect':'cause visible',bad:orphan},{name:'Cause arrives',text:'copies agree',bad:false}]};
}
export const spec={
 "controls": [
  {
   "name": "Reply arrives",
   "values": [
    "before question",
    "after question"
   ]
  },
  {
   "name": "Dependencies",
   "values": [
    "ignore",
    "carry context"
   ]
  },
  {
   "name": "Display",
   "values": [
    "on arrival",
    "hold effects"
   ]
  }
 ],
 "context": [
  "Reader sees a question and reply",
  "Reader sees a post and reaction"
 ],
 "fixQ": [
  "Deliver the reply first, but keep the reader from seeing an effect without its cause.",
  "Deliver the reaction first, but keep the reader from seeing an effect without its cause."
 ],
 "breakQ": [
  "Keep dependency context, yet show an orphan effect by displaying immediately.",
  "Keep the hold-back policy, yet show why missing dependency context defeats it."
 ],
 "fixWhy": "Carry dependency context and hold an early effect until its cause arrives. Eventual agreement alone does not protect intermediate views.",
 "breakWhy": "The copy needs both knowledge of the cause and a display rule that waits. Merely carrying context or merely having a hold-back switch is insufficient.",
 "real": "Send dependency context and hold the reply until its cause is available."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===0&&(c.variant===0?c.v1===1&&c.v2===0:c.v1===0&&c.v2===1);
spec.views=(c,r)=>{const {v0:a,v1:b,v2:d,variant=0}=c;return [{kind:'sequence',items:a?[1,2]:[2,1]},{kind:'sequence',items:a?[1,2]:b&&d?[0,0]:[2,0],bad:!a&&!(b&&d)},{kind:'sequence',items:[1,2]}];};
const model=traceModel(spec);
export const {tasks,figures,button,result,board,settings}=model;
