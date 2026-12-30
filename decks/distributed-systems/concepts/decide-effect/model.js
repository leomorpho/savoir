import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick,tile,badge} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const changed=!!d,inputStable=!!a||!changed,orderStable=!!b,ok=!!a&&!!b&&changed;
 return {ok,fine:inputStable&&orderStable,summary:inputStable&&orderStable?(a?'Replay matches the record':'Matches, but only by luck'):'Replay diverges',steps:[{name:'Input',text:a?'recorded value':changed?'new live value':'same by chance',bad:!inputStable},{name:'Iteration',text:b?'same order':'order differs',bad:!orderStable},{name:'Commands',text:inputStable&&orderStable?'match record':'different branch',bad:!inputStable||!orderStable}]};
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
  "The outside value has changed before the replay, and set order might differ. Keep the recorded decisions identical.",
  "A setting has changed before the replay, and set order might differ. Keep the recorded decisions identical."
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
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===1&&c.v2===1:c.v0===1&&c.v1===0;
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// Behind: the record of the first run. In front: the replay, filled piece by piece. A place that differs from the record is red.
const X=[-2.5,-.6,1.3,3.2],OLD=-1.4,NEW=1.7,SIGN=[-4.4,-4.2];
const value=(k,x,y,z,changed)=>changed?k.ball(x,y+.2,z,C.cyan,.42):brick(k,x,y+.15,z,.72,.72,.72,C.purple);
function draw(k,c){
 k.slab(.4,OLD,7.6,1.5,C.pale);k.slab(.4,NEW,7.6,1.5);
 X.forEach(x=>k.slab(x,NEW,1.2,1.05,C.white,.28));
 const saved=value(k,X[0],.5,OLD,false),steps=[1,2,3].map(n=>tile(k,X[n],.4,OLD,n,C.mute));
 // the world outside, which may have moved on
 k.slab(SIGN[0],SIGN[1],1.5,1.2,C.mute,.5);const world=value(k,SIGN[0],.85,SIGN[1],!!c.v2);
 if(c.v0)k.link([X[0],OLD+.8],[X[0],NEW-.8],C.blue,.22);else{k.link([SIGN[0],SIGN[1]+.7],[SIGN[0],NEW],C.blue,.22);k.link([SIGN[0],NEW],[X[0]-.7,NEW],C.blue,.22)}
 k.label('outside now',SIGN[0]+.5,2.2,SIGN[1],'');k.label('first run',3.5,1.3,OLD-.6,'');k.label('replay',3.5,0,NEW+1.2,'');
 // a set gives its members in any order: a loose heap. A sorted list: a row
 const heap=[1,2,3].map((n,i)=>c.v1?tile(k,X[i+1],.2,NEW+2.2,n,C.white):tile(k,X[2]+[-.5,.45,0][i],.2+[0,.05,.32][i],NEW+2.2+[.1,.2,-.1][i],n,C.white));
 return {saved,steps,world,heap};
}
async function act(k,c,{saved,steps,world,heap}){
 const changed=!c.v0&&!!c.v2,col=ok=>ok?C.green:C.red;
 const from=c.v0?[X[0],.5,OLD]:[SIGN[0],.85,SIGN[1]],v=value(k,...from,changed);
 await k.hop(c.v0?saved:world);await k.move(v,[X[0],changed?.7:.65,NEW],650,1.4);await k.tint(v.m,col(!changed));if(changed)await k.shake(v);
 const order=c.v1?[0,1,2]:[2,0,1];
 for(const [place,i] of order.entries()){
  const o=heap[i];await k.move(o,[X[place+1],.45,NEW],420,.9);
  // another input sends the program into another branch: its command is not the recorded one
  let ok=i===place;if(changed&&place===1){ok=false;badge(k,'branch',X[2],1.3,NEW,'bad')}
  await k.tint(o.m,col(ok),120);if(!ok)k.shake(steps[place]);
 }
 await k.wait(400);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const what=c.variant?'setting':'time';
  if(c.v0&&c.v1)return 'The saved value and fixed order are both right, but this replay saw the same value as before. The question has it changed.';
  if(!c.v2)return !c.v1?'The loose set can give another order on replay, so commands differ from the record. The outside value also never changed.'
   :'Replay matched only because the live '+what+' happened to be the same. Once it changes, replay takes another path.';
  if(c.v0)return 'The saved value kept the same branch, but the loose set gave the items in another order. The commands no longer match the record.';
  return c.v1?'The order stayed the same, but replay read the new '+what+' instead of the saved one. It chose another branch than the first run.'
   :'Replay read the new '+what+' and also took the items in another order. Both the branch and the commands differ from the record.';
 },
 break:(s,c)=>{
  if(c.variant===0){
   if(c.v0)return c.v1?'Replay used the saved value and kept the order, so it matched the record. A live read is needed to see the new value.'
    :'Replay used the saved value, so no new branch was chosen. Only the order of commands could differ, which is another failure.';
   if(!c.v2)return c.v1?'The live read returned the same value as the first run, so replay matched by luck. No new branch was chosen.'
    :'The commands differed only because the order was loose. The live value was the same, so no new branch was chosen.';
   return 'The new value did change the branch, but the order was also loose. The question asks to keep the order fixed, so only one cause remains.';
  }
  if(!c.v0)return !c.v2?(c.v1?'Replay matched by luck: the live value was unchanged and the order was fixed. The input was not recorded either.'
     :'The order changed, but the outside input was read live instead of recorded. The question asks to show it fails even with a saved input.')
    :c.v1?'The commands changed because of a live read, not because of order. The question asks for a saved input and a loose set.'
    :'Replay diverged, but the input was read live. The question asks to show that a loose set breaks replay even when the input is saved.';
  return 'The fixed order gave the same commands as the first run. An unordered set is needed to make them come out differently.';
 },
};
