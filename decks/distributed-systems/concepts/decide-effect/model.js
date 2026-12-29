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
