import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {tile,cross} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const stored=!!a,handled=!!b,held=!!d,ok=stored&&handled&&held;
 return {ok,summary:ok?'Per-key effects stay ordered':'Later effect can overtake',steps:[{name:'Log',text:stored?'same partition':'different lists',bad:!stored},{name:'Handlers',text:handled?'one key in turn':'out of order',bad:!handled},{name:'First fails',text:held?'later waits':'later passes',bad:!held}]};
}
export const spec={
 "controls": [
  {
   "name": "Partition key",
   "values": [
    "random per event",
    "account/order ID"
   ]
  },
  {
   "name": "Reader",
   "values": [
    "parallel jobs",
    "serial per key"
   ]
  },
  {
   "name": "Failed event",
   "values": [
    "skip to retry",
    "hold following"
   ]
  }
 ],
 "context": [
  "Debit then close account",
  "Reserve then ship order"
 ],
 "fixQ": [
  "Keep one account’s effects in order, including when its first event fails.",
  "Keep one order’s effects in order, including when its first event fails."
 ],
 "breakQ": [
  "Use one partition per account, but reverse effects by running handlers in parallel. Hold following after failures.",
  "Keep stable keys and serial handlers, but let a later effect pass a failed earlier event."
 ],
 "fixWhy": "Use a stable entity key, finish effects serially for that key, and hold later events behind a failure. Stored order does not guarantee completion order.",
 "breakWhy": "One partition orders storage, not parallel completion or a retry side queue. Either parallel handlers or skipping a failed event lets a later effect finish first.",
 "real": "Use one key for each account or order, serial per-key handling, and block followers behind failures."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===1&&c.v1===0&&c.v2===1:c.v0===1&&c.v1===1&&c.v2===0;
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// Two lines at the back, workers in the middle, the account book in front. The dots give the order in which things happened.
const L=[-4,-2.1],HEAD=.9,GAP=1.25,WX=2.6,BOOK=2.4,SX=[-1.6,.2,2];
function draw(k,c){
 L.forEach(z=>k.slab(-1.6,z,6.6,1.25,C.pale));
 const at=(line,place)=>[HEAD-place*GAP,.4,L[line]];
 // one key: one line, in order. Random: spread out, and the first one is behind other people's events
 const places=c.v0?[at(1,0),at(1,1),at(1,2)]:[at(0,2),at(1,0),at(1,1)];
 const events=places.map((p,i)=>tile(k,...p,i+1,C.purple));
 (c.v0?[at(0,0),at(0,1)]:[at(0,0),at(0,1),at(1,2)]).forEach(p=>k.box(k.group(...p),.95,.3,.8,.05,k.mat(C.grey),0,0,0));
 const crew=(c.v1?[[0,L[0]],[0,L[1]]]:[[0,L[0]],[1,(L[0]+L[1])/2],[0,L[1]]]).map(([x,z])=>k.person(WX+x,z,C.mute));
 k.slab(.2,BOOK,6,1.5,C.white,.3);SX.forEach(x=>k.slab(x,BOOK,1.3,1.05,C.mist,.36));
 const side=k.slab(4.4,.5,1.4,1.2,c.v2?C.floor:C.blue,.14);
 k.label(c.v2?'hold':'retry later',4.4,0,1.7,'');k.label('account book',.2,0,BOOK+1.2,'');
 return {events,crew,side};
}
async function act(k,c,{events,crew}){
 const spot=[WX+.2,1.2,L[1]+.9];let place=0;
 const file=async i=>{const n=place++,o=events[i];await k.move(o,[SX[n],.55,BOOK],480,1);const ok=n===i;await k.tint(o.m,ok?C.green:C.red,130);if(!ok)await k.shake(o)};
 const fail=async()=>{const o=events[0];await k.move(o,spot,350,.6);const x=cross(k,spot[0],2,spot[2]);await k.shake(o);k.remove(x);
  await k.move(o,[4.4,.5,.5],300,.4)};
 if(!c.v0){await file(1);await file(2);await fail();await file(0)}                       // the other line was faster
 else if(!c.v1){const f=fail();f.catch(()=>{});await k.wait(250);await file(1);await f;                     // three workers at once
  if(c.v2){await file(0);await file(2)}else{await file(2);await file(0)}}
 else{await fail();if(c.v2){events.slice(1).forEach(e=>k.hop(e));await k.wait(400);await file(0);await file(1);await file(2)}
  else{await file(1);await file(2);await file(0)}}
 const good=c.v0&&c.v1&&c.v2;crew.forEach(p=>k.tint(p.m,good?C.green:C.mute));
 await k.wait(400);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const one=c.variant?'order':'account';
  if(!c.v0)return !c.v1&&!c.v2?'Events of one '+one+' land in different lists, run side by side, and a failed one is passed. Later steps can happen first.'
   :!c.v1?'A failed event now holds back the next, but events of one '+one+' still sit in different lists and run side by side. Later steps can finish first.'
   :!c.v2?'Workers take turns per key, but events of one '+one+' sit in different lists and a failed one is passed. Later steps can happen first.'
   :'Turns and holding back are right, but events of one '+one+' are put in random lists. Their stored order is already lost.';
  if(!c.v1)return c.v2?'The events share one list, but handlers run side by side. A later one can finish before an earlier one.'
   :'The events share one list, but handlers run side by side and a failed event is passed. Later steps can finish first.';
  return 'The events run one at a time, but the failed first one is set aside to retry. The next one goes ahead and takes effect before it.';
 },
 break:(s,c)=>{
  if(!c.v0)return 'The events were put in random lists. The question asks to keep them together in one list and still break the order another way.';
  if(c.variant===0){
   if(c.v1)return c.v2?'Handlers ran one at a time and a failure held the rest, so the order stayed right.'
    :'The order broke because a failed event was passed, not because handlers ran side by side.';
   return 'Effects can run out of order, but you also let later events pass a failed one. The question asks to hold them back.';
  }
  if(!c.v1)return c.v2?'Handlers ran side by side and failures were held back. The question asks for one at a time, with a later event passing a failed one.'
   :'The order broke, but handlers also ran side by side. Keep them one at a time, so that only the failure causes it.';
  return 'The failed event held back the ones behind it, so every effect stayed in order. Nothing passed it.';
 },
};
