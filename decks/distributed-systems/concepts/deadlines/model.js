import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {meter,badge} from '../../../../cards/parts.js';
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
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// A customer and three services in a row. The bar beside each is the time it may still use; one step of the run takes STEP off every bar.
const ME=-4.4,X=[-1.2,1.6,4.4],RZ=-1.6,Z=.9,FULL=2.4,STEP=.2,BEGIN=[1,3,5];
function draw(k,c){
 const mine=meter(k,ME+.95,Z,FULL);
 const me=k.person(ME,Z,C.mute);
 k.link([ME+1.4,RZ+1.2],[X[2],RZ+1.2],C.grey,.2);
 const racks=X.map(x=>k.rack(x,RZ,C.blue,{w:1.5,n:1}));
 // a fresh limit starts full; a shared one starts with what the customer has left by then
 const bars=X.map((x,i)=>meter(k,x-1.15,RZ+.5,c.v0?FULL-STEP*BEGIN[i]:FULL,C.blue,FULL));
 badge(k,'person',ME,2.7,Z);
 return {me,mine,racks,bars};
}
async function act(k,c,{me,mine,racks,bars}){
 let at=[ME+.4,1,Z-1.2];
 const send=async(i,col=C.white)=>{const b=k.ball(...at,col,.24);await k.move(b,[X[i],1,RZ+1.1],190,.5);k.remove(b);at=[X[i],1,RZ+1.1]};
 for(let t=0;t<12;t++){
  const i=BEGIN.indexOf(t);if(i>=0){send(i).catch(()=>{});k.tint(racks[i].face,C.gold)}
  mine.to(FULL-STEP*(t+1),200);bars.forEach((b,j)=>{if(t>=BEGIN[j])b.to(Math.max(0,b.value-STEP),200)});
  await k.wait(210);
 }
 k.tint(me.m,C.grey);k.label('gave up',ME,2.7,Z,'pill off');k.move(me,[ME-.4,0,Z+1.6],450);
 await k.wait(350);
 const stopped=c.v0&&c.v1,retried=!(c.v0&&c.v2);
 if(stopped){for(const r of [...racks]){k.tint(r.face,C.mute);await k.hop(r)}}
 else racks.forEach(r=>{k.tint(r.face,C.red);k.shake(r)});
 at=[X[1],1,RZ+1.1];
 if(retried){await send(2,C.red);k.tint(racks[2].face,C.red);badge(k,'repeat',X[2],2.4,RZ,'bad');await k.shake(racks[2])}
 else badge(k,'ban',X[2],2.4,RZ,'green');
 if(!stopped)k.label('working for nobody',X[0]+.4,2.4,RZ,'pill bad');else if(!retried)k.label('all stopped',X[0]+.4,2.4,RZ,'pill green');
 await k.wait(450);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
