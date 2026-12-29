import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const rebuild=c.a===1,next=c.v?c.b===1:c.b===0;
 const note=c.a===0?(next||c.mode!==1?'Payment charged again':'Charged again, next step wrong'):c.a===2?'Payment result is missing'
  :next?'Resumed from durable history':c.v?(c.b===0?'Unfinished step was skipped':'Unfinished step only assumed done'):c.b===1?'Finished step ran again':'Right only by luck';
 return {rebuild,next,note}}
const spec={controls:[["Recorded steps", ["call again", "read history", "skip all"]], ["Unrecorded step", ["skip it", "execute it", "assume done"]]],sim:simulate,rounds:[{q:s=>`The payment is recorded. The next step is ${s.v?'unrecorded and unfinished':'already recorded as finished'}. Rebuild state without repeating a finished outside step; execute only unfinished work.`,ok:(c,r)=>r.rebuild&&r.next,why:"Replay executes the code using recorded results for finished outside steps. It calls the outside world for an unrecorded step."},{q:s=>`The history records payment. Reproduce a recovery bug that charges it again, while handling the next step according to whether it is ${s.v?'unfinished':'already recorded'}.`,ok:(c,r)=>c.a===0&&r.next,why:"Calling a recorded outside step again repeats its effect. Correct replay substitutes the recorded result while still running the code that rebuilds variables."}],real:"An unrecorded external result may still require idempotency or reconciliation; replay alone cannot erase that crash window."};
export const {tasks,figures,button,result}=network(spec);
// A new worker walks the steps of the dead one. The history at the back holds a card for each finished step; the bank shows what really happened.
const X=[-1.7,.9],HZ=-3.2,SZ=-.5,WZ=-.2,BX=3.7,GREY='#8a94a6';
const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values,at:[i?2.6:-2.6,0,4.9]}));
const done=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
const thing=(k,i,x,y,z,col)=>{if(i)return k.ball(x,y+.3,z,col,.3);const o=k.group(x,y+.27,z);o.m=k.mat(col);k.box(o,.54,.54,.54,.09,o.m,0,0,0);return o};
function draw(k,c){
 k.slab(-.4,HZ,4.6,1.6);
 const cards=X.map((x,i)=>{
  if(i&&c.v){k.slab(x,HZ,1.3,1.2,GREY,.25);return null}     // nothing was ever recorded here
  const o=k.group(x,.34,HZ);k.box(o,1.15,.16,1.05,.05,k.mat(C.white),0,0,0);o.m=k.mat(C.green);
  if(i)o.add(k.ball(0,.3,0,C.green,.24));else k.box(o,.36,.36,.36,.06,o.m,0,.26,0);
  return o});
 const pads=X.map(x=>k.slab(x,SZ,1.7,1.3,'#aebfe8'));
 const you=k.person(-4,WZ,GREY),bank=k.rack(BX,-2.4);
 k.slab(BX,.5,2,2.4);
 const first=[thing(k,0,BX-.45,.22,0,C.green),c.v?null:thing(k,1,BX-.45,.22,1.1,C.green)];
 k.label('history',-3.55,.9,HZ,'');k.label('payment',X[0],0,SZ+1,'');k.label('next step',X[1],0,SZ+1,'');k.label('bank',BX,0,2.3,'');
 return {cards,pads,you,first,bank};
}
async function act(k,c,{cards,pads,you,first,bank}){
 const walk=x=>k.move(you,[x-1.15,0,WZ],450,.25),paint=(i,col)=>k.tint(pads[i].m,col);
 const read=async i=>{await k.move(cards[i],[X[i],.32,SZ],450,1.2);paint(i,C.green)};   // the recorded result fills the step
 const call=async(i,again)=>{                                  // really goes out to the bank
  const o=thing(k,i,X[i],.3,SZ,C.white);
  await k.move(o,[BX+(again?.45:-.45),again||!i?.22+(i?.3:.27):.52,i*1.1],550,1.2);
  const col=again?C.red:C.green;await Promise.all([k.tint(o.m,col),paint(i,col),...(again?[k.tint(first[i].m,C.red),k.shake(o),k.shake(bank)]:[])]);
 };
 const miss=async i=>{await paint(i,C.red);await k.shake(cards[i]||pads[i])};
 await walk(X[0]);
 if(c.a===1)await read(0);else if(c.a===0)await call(0,true);else await miss(0);
 await walk(X[1]);
 if(!c.v){if(c.b===0)await read(1);else if(c.b===1)await call(1,true);else await miss(1)}
 else if(c.b===1)await call(1,false);
 else if(c.b===0)await miss(1);
 else{const flag=k.group(X[1],.22,SZ);k.box(flag,.09,1.3,.09,.03,k.mat(C.dark),0,.65,0);k.box(flag,.7,.45,.06,.02,k.mat(C.red),.38,1.08,0);await miss(1)}
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
