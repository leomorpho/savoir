import {C} from '../../../../cards/stage.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const policy=variant?2:1,ok=a===policy&&!!b&&!!d;
 const summary=ok?(variant?'Others kept, nothing sent twice':'Sibling stopped, nothing booked twice'):a===0?'Sibling still running after raise':a!==policy?(variant?'Useful letters were cancelled':'Useless sibling booking went through'):!b?'Finished work was done twice':'Unknown result repeated blindly';
 return {ok,summary,steps:[{name:'First branch',text:'failed',bad:true},{name:'Sibling',text:a===0?'still running':a===1?'cancel asked':'outcome saved',bad:a!==policy},{name:'Recovery',text:b&&d?'reuse / check':'blind repeats',bad:!b||!d}]};
}
export const spec={
 "controls": [
  {
   "name": "Policy",
   "values": [
    "raise only",
    "cancel siblings",
    "collect all"
   ]
  },
  {
   "name": "Completed",
   "values": [
    "retry all",
    "reuse saved"
   ]
  },
  {
   "name": "Uncertain",
   "values": [
    "assume failed",
    "reconcile"
   ]
  }
 ],
 "context": [
  "Trip needs both bookings",
  "Letters each have value"
 ],
 "fixQ": [
  "One trip booking fails. Stop siblings and avoid repeating successful or uncertain effects.",
  "One letter fails. Preserve other outcomes and avoid repeating successful or uncertain effects."
 ],
 "breakQ": [
  "Let a sibling keep changing data after the waiter has raised, while completed work is safely reused.",
  "Lose useful letter outcomes by cancelling every sibling, even though completed work is reused."
 ],
 "fixWhy": "Choose cancellation when the combined result is useless, collection when each result matters. Reuse successes and reconcile uncertain outcomes.",
 "breakWhy": "Raising stops the waiter, not the siblings. Conversely, fail-fast cancellation discards useful independent work. Neither policy justifies blindly retrying a success or an unknown outcome.",
 "real": "Cancel siblings for a useless joint result; collect independent outcomes. Reuse successes and reconcile unknown effects."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===(c.variant?1:0)&&c.v1===1&&c.v2===1;
const model=traceModel(spec);
export const {tasks,figures,button,settings:states}=model;
import {steps,options,place} from '../../../../cards/steps.js';
export const settings=()=>[
 options('v0','When one fails',['Only raise','Cancel others','Collect all']),options('v1','Finished work',['Do again','Reuse']),options('v2','No reply',['Do again','Look it up'])
];
// Each branch sends one thing. The first fails, the second is still busy, the third is done, the fourth never heard back.
export function timeline(g,c){
 const r=simulate(c),letters=!!c.variant,X=[-4.2,-1.4,1.4,4.2],PZ=-2.6,OZ=1.9,thing=letters?'letter':'booking';
 const people=X.map((x,i)=>g.person(x,PZ,i?C.blue:C.mute)),state=['Working','Working','Done','No reply'].map((t,i)=>g.label(t,X[i],0,-1.2));
 X.forEach(x=>g.slab(x,OZ,2.3,1.9,C.mist));g.label(letters?'Letters sent':'Bookings made',0,0,3.8);
 const item=(i,col,k,a)=>{const o=g.slab(X[i],PZ+1,.85,1.2,col,.3);place(g,o,X[i]-.5+k,.22,OZ,a);return o};
 item(2,C.green,0);const unsure=item(3,C.gold,0),policy=letters?2:1;
 return steps(r,r.ok,letters?'Four letters, and each is useful by itself. One is about to fail.':'A trip needs all four bookings. One is about to fail.',[
  a=>{people[0].m.color.set(C.red);state[0].set('Failed','bad');if(a)g.shake(people[0]);return 'The first branch fails. The second is still busy.'},
  a=>{
   if(c.v0===1){people[1].m.color.set(letters?C.red:C.mute);state[1].set('Stopped');return letters?'The second is cancelled too. Its letter was useful, and now it is not sent.':'The second is cancelled, since the trip is off anyway.'}
   item(1,c.v0===policy?C.green:C.red,0,a);state[1].set('Done');
   return c.v0===2?letters?'The others may finish, and every result is collected.':'The others may finish, so a useless booking is made.':letters?'The caller gets the error and stops listening. The second letter still goes out, unseen.':'The caller gets the error, but the second goes on and makes a useless booking.';
  },
  a=>{if(c.v1)return 'The third was finished. Its result is saved and used again.';item(2,C.red,1,a);return 'The third was finished, but it is done again. Now there are two.'},
  a=>{if(c.v2){unsure.m.color.set(C.green);state[3].set('Found');return 'The fourth never got a reply. A look-up shows that its '+thing+' went through.'}item(3,C.red,1,a);unsure.m.color.set(C.green);return 'The fourth never got a reply, so it is done again. The first try had worked.'},
  ()=>r.ok?letters?'Every useful letter went out exactly once.':'The rest was stopped, and nothing was booked twice.':!c.v1||!c.v2?'Repeating without checking made a second '+thing+'.':c.v0===0?'An error stops the caller, not the other branches.':letters?'One failure threw away a useful letter.':'A booking was made for a trip that is off.'
 ],1350);
}
