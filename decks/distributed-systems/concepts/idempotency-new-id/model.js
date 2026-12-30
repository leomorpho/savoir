import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick,badge,cross} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const repeatStable=a===2||(a===1&&!d),scope=!!b,dup=scope&&!repeatStable,dropped=!scope,ok=a===2&&scope&&!!d;
 return {ok,fine:!dup&&!dropped,summary:dup?'Retry charged twice':dropped?'Second purchase discarded':(a===2?'One charge per purchase':'Works until the caller crashes'),steps:[{name:'Retry ID',text:repeatStable?'same ID':'new ID',bad:!repeatStable},{name:'Retry effect',text:dup?'second charge':'deduplicated',bad:dup},{name:'New purchase',text:dropped?'new dropped':'accepted',bad:dropped}]};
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
spec.breaks=(r,c)=>c.variant===0?c.v0===1&&c.v1===1&&c.v2===1:c.v0===2&&c.v1===0;
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// The answer shown includes the crash, which is what tells a saved ID from one in memory.
tasks.break.answer=s=>s.variant?{v0:2,v1:0,v2:1}:{v0:1,v1:1,v2:1};
// Tags are discs. The shop keeps one charge per tag, so everything hangs on which tag a parcel carries.
const YOU=[-4,-.4],SHOP=[3.6,-2.8],BOOK=1.9,SX=[1.7,3.1,4.5],TAG=[C.purple,C.brown,C.cyan];
const parcel=(k,round,tag)=>{const o=k.group(YOU[0]+1.3,.5,YOU[1]);o.m=k.mat(C.white);
 k.box(o,round?.7:.9,.7,.7,round?.33:.05,o.m,0,0,0);o.tag=k.disc(0,.38,0,.26,.12,tag);o.add(o.tag);return o};
function draw(k,c){
 const you=k.person(...YOU,C.mute),shop=k.rack(...SHOP);
 // the parcel that will be sent, and the later one, each with the tag it is going to get
 const wide=!c.v1,ready=[parcel(k,false,TAG[0]),parcel(k,true,wide?TAG[0]:TAG[2])];ready[1].position.set(YOU[0]+1.3,.5,YOU[1]+1.7);
 k.label('1st order',YOU[0]+2.7,.5,YOU[1],'');k.label('2nd order',YOU[0]+2.7,.5,YOU[1]+1.7,'');
 k.slab(3.1,BOOK,4.4,1.5,C.pale);k.label('charges',3.1,0,BOOK+1.2,'');
 // where the tag lives: nowhere, in the head, or written down
 if(c.v0===1)k.disc(YOU[0],2.2,YOU[1],.3,.12,TAG[0]);
 if(c.v0===2){const n=brick(k,YOU[0],.15,YOU[1]+1.8,1.3,.24,1,C.white);n.add(k.disc(0,.12,0,.3,.1,TAG[0]));k.label('saved',YOU[0]-.1,0,YOU[1]+2.8,'')}
 return {you,shop,ready};
}
async function act(k,c,{you,shop,ready}){
 const same=c.v0===2||(c.v0===1&&!c.v2),wide=!c.v1,known=new Set();let charges=0;
 const buy=async(tag,round,bad)=>{
  const old=ready[round?1:0],o=known.size&&!round?parcel(k,round,TAG[tag]):old;await k.move(o,[SHOP[0]-1.5,.7,SHOP[1]+1.2],520,.9);
  if(known.has(tag)){await k.hop(shop);
   if(bad){cross(k,o.position.x,1.6,o.position.z);k.tint(o.m,C.red);await k.shake(o)}
   else{badge(k,'check',YOU[0]+2.4,.8,YOU[1]-1.8,'green');k.tint(o.m,C.green);await k.move(o,[YOU[0]+1.4,.5,YOU[1]-1.8],450,.8)}
   return}
  known.add(tag);await k.move(o,[SX[charges++],.6,BOOK],380,.8);await k.tint(o.m,bad?C.red:C.green);if(bad)await k.shake(o);
 };
 await buy(0,false,false);
 // the answer never comes back
 const a=k.ball(SHOP[0]-1,1,SHOP[1]+.6,C.white,.22);await k.move(a,[0,1,-1.4],300,.3);a.m.color.set(C.red);await k.move(a,[0,.2,-.6],200);k.remove(a);
 if(c.v2){badge(k,'bolt',YOU[0]+.9,2.3,YOU[1],'off');await k.tween(260,q=>you.rotation.z=1.4*q);await k.wait(250);await k.tween(260,q=>you.rotation.z=1.4*(1-q))}
 await buy(wide||same?0:1,false,!(wide||same));
 await k.wait(200);
 await buy(wide?0:2,true,wide);
 await k.wait(400);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>!c.v1?(c.v0===2?'The ID was saved, but it only names the customer. The retry was ignored, and so was the next real order from the same person.'
    :'The ID only names the customer, so the retry was ignored. The next real order from that person looked the same and was dropped too.')
  :c.v0===0?'Each try got a new ID, so the shop saw the retry as a new order and charged the buyer twice for one purchase.'
  :c.v0===1?(c.v2?'The crash erased the ID held in memory. The restarted program made a new one, and the shop charged the same order again.'
    :'Nothing crashed, so the ID in memory was enough this time. The task is to survive a crash, which would erase that ID.')
  :'The ID is right, but the buyer\'s program never crashed. You have not shown that the retry stays safe after a restart.',
 break:(s,c)=>{const dup=c.v1&&(c.v0===0||(c.v0===1&&c.v2));
  if(c.variant===0)return !c.v1?'The ID names only the customer, so the retry was ignored. Instead of a double charge, the next real order was dropped.'
   :c.v0===0?'The buyer was charged twice, but because every try gets a new ID. The task is to lose an ID kept in memory through a restart.'
   :c.v0===1?'Nothing crashed, so the ID stayed in memory and the retry reused it. Only one charge was made for the order.'
   :'The saved ID was there for the retry, so the shop saw a repeat and charged once. The task needs an ID that a restart can lose.';
  return c.v1?(dup?'The buyer was charged twice instead. An ID for each order and step never drops a real second order, which is the failure asked for.'
     :'One charge per order and the second order went through. An ID built from order and step cannot mistake a new order for a repeat.')
   :'The second order was dropped, but the task asks for an ID that is saved and kept, to show that saving it does not prevent this loss.';},
};
