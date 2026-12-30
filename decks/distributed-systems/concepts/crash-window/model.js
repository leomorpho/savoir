import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const gap=!b,effects=gap?(a?0:d?1:2):1,ok=gap&&!a&&!!d;
 const summary=gap?(a?(variant?'Shipment recorded but never sent':'Charge recorded but never sent'):d?(variant?'Repeat recognised: shipped once':'Repeat recognised: charged once'):variant?'Shipped twice':'Charged twice'):'Crash missed the gap entirely';
 return {ok,summary,steps:[{name:'First action',text:a?'record saved':'effect applied',bad:false},{name:'Crash',text:gap?'before second':'both complete',bad:false},{name:'Recovery',text:effects+(effects===1?' effect':' effects'),bad:effects!==1}]};
}
export const spec={
 "controls": [
  {
   "name": "Order",
   "values": [
    "effect first",
    "record first"
   ]
  },
  {
   "name": "Crash",
   "values": [
    "between",
    "after both"
   ]
  },
  {
   "name": "Deduplicate",
   "values": [
    "no",
    "stable ID"
   ]
  }
 ],
 "context": [
  "Charge and local completion record",
  "Ship and local completion record"
 ],
 "fixQ": [
  "Survive a crash in the gap with exactly one outside effect after recovery.",
  "Survive a crash in the gap with exactly one outside effect after recovery."
 ],
 "breakQ": [
  "Show a lost effect even with a stable ID by recording before doing the work.",
  "Show duplicate effects when work happens before the record and the service cannot deduplicate."
 ],
 "fixWhy": "Do then record, and repeat using one stable ID. Recording first can lose work; reversing the order merely chooses which crash failure is possible.",
 "breakWhy": "Record first can skip an effect that never happened. Effect first can repeat an unrecorded success. Idempotency makes the latter safe; it cannot rescue falsely recorded completion.",
 "real": "Perform the effect first and retry with the same stable ID, so a repeated attempt changes nothing."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v1===0&&(c.variant===0?c.v0===1&&c.v2===1:c.v0===0&&c.v2===0);
const model=traceModel(spec);
export const {tasks,figures,button,result,settings,controls}=model;
// The worker hands a parcel to the outside and writes a receipt in its book. The crash falls between the two, or after both.
const WX=-1,WZ=.3,BX=-3.4,BZ=1.1,SX=2.9,GREY=C.mute,PALE=C.pale;
// what flow.js handed to ui.out: the run, and whether it did what the round asked
const done=c=>{const r=simulate(c);r.achieved=tasks.fix.solved(c,c);return r};
function parcel(k,x,y,z,id){const o=k.group(x,y,z);o.m=k.mat(C.white);k.box(o,.75,.6,.75,.08,o.m,0,0,0);if(id)k.box(o,.16,.64,.79,.02,k.mat(C.dark),0,0,0);return o}
function draw(k,c){
 const you=k.person(WX,WZ,GREY);
 k.slab(BX,BZ,1.8,1.5,PALE);
 k.rack(SX+.4,-2.3);k.slab(SX,1,2.6,1.7,PALE);
 // a guard at the door that knows the IDs it has seen
 if(c.v2){const post=k.group(1.25,0,1.6);k.box(post,.22,1.1,.22,.06,k.mat(C.dark),0,.55,0);k.box(post,.5,.4,.12,.04,k.mat(C.white),0,1.25,0);k.box(post,.14,.3,.14,.02,k.mat(C.dark),0,1.25,0);k.label('checks ID',1.25,0,2.6,'')}
 k.label('record book',BX,0,BZ+1.45,'');k.label(c.variant?'shipping':'payment service',SX+.4,2.55,-2.3,'');
 const state=k.label(c.v0?'record, then send':'send, then record',-1.4,2.9,WZ,'pill');
 return {you,state};
}
async function act(k,c,{you,state}){
 const {v0:a,v1:b,v2:d}=c,gap=!b;let sent=null,card=null;
 const send=async(x)=>{const o=parcel(k,WX,1.3,WZ,d);await k.move(o,[x,.52,1],550,1.2);return o};
 const record=async()=>{card=k.group(WX,1.3,WZ);card.m=k.mat(C.white);k.box(card,1.1,.14,.85,.04,card.m,0,0,0);k.box(card,.6,.04,.1,.01,k.mat(GREY),0,.09,0);await k.move(card,[BX,.34,BZ],500,1)};
 const first=async()=>{sent=await send(SX-.5)};
 await (a?record():first());
 if(!gap){await (a?first():record())}
 // the crash
 const bolt=k.group(WX,3.6,WZ),red=k.mat(C.red);for(const [x,y,r] of [[.12,.35,-.6],[-.12,-.25,-.6],[0,.05,.9]]){const m=k.box(bolt,.16,.6,.14,.03,red,x,y,0);m.rotation.z=r}
 await k.move(bolt,[WX,1.6,WZ+.3],250);
 await k.tween(300,q=>you.rotation.z=q*1.45);you.m.color.set(C.red);state.set('crashed','pill bad');await k.wait(250);
 k.remove(bolt);you.rotation.z=0;you.m.color.set(GREY);state.set('restart: reads the book','pill');
 await k.wait(150);
 if(card){
  await k.hop(card);
  if(!sent){state.set('book says done','pill bad');await Promise.all([k.tint(card.m,C.red),k.tint(you.m,C.red),k.shake(card),k.shake(you)])}
  else if(gap)await k.tint(sent.m,C.red);
  else state.set('nothing left to do','pill');
 }else{                                          // nothing in the book: send again
  state.set('send again','pill');const again=await send(SX+.5);
  if(d){await k.move(again,[.3,.4,1.7],350,.8);again.m.color.set(GREY);await Promise.all([k.tint(sent.m,C.green),k.tint(you.m,C.green)]);await record();await k.tint(card.m,C.green)}
  else{await Promise.all([k.tint(again.m,C.red),k.tint(sent.m,C.red),k.tint(you.m,C.red),k.shake(again),k.shake(sent)])}
 }
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const sent=c.variant?'shipped':'charged';
  if(c.v1)return 'The crash came after both actions were finished, so nothing was at risk. This does not show the setup survives a crash between them.';
  if(c.v0)return 'The record said done before anything was '+sent+', then the crash hit. The restart trusts the record, so the work never happens.'+(c.v2?' No ID can help.':'');
  return 'The crash hit before the record was written, so the restart sent the request again. With a new ID each time, the '+(c.variant?'parcel':'card')+' is '+sent+' twice.';
 },
 break:(s,c)=>{
  if(c.v1)return 'The crash came after both actions, so the restart found everything done. Nothing was lost or repeated.';
  if(c.variant===0){
   if(!c.v0)return c.v2?'The work came first, so the restart sent it again and the same ID stopped a second charge. Nothing was lost.'
    :'The work came first, so the restart sent it again and the card was charged twice. That is a repeated effect, not a lost one.';
   return 'The charge was lost, but without a stable ID. The question asks you to show that even a stable ID cannot save it.';
  }
  return c.v0?'The record came first, so the restart skipped the work and nothing was shipped. That is a lost effect, not a duplicate.'
   :'The restart did send the parcel again, but the same ID let the service spot the repeat. It shipped only once.';
 },
};
