import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const done=c.a===1,pending=c.a===2,query=c.b===1;
 const note=query?((c.mode||0)===0&&c.a!==(c.v?1:0)?'Safe, but not this failure':c.mode===1&&!pending?'Safe, but nothing was still running':'Outcome reconciled safely')
  :c.b===0?['One booking, but only by luck','Done twice under two IDs','Two operations now race'][c.a]:['Gave up: nothing was done','Gave up, but it was done','Gave up while still running'][c.a];
 return {states:['timeout',done?'already committed':pending?'still executing':'not started',query?(done?'existing receipt':pending?'wait on operation':'retry same identity'):c.b===0?(done?'duplicate effect possible':'new operation races'):'may drop real work'],done,pending,query,note}}
const spec={controls:[["Failure point", ["request lost", "reply lost", "still working"]], ["Recovery", ["retry new ID", "query stable ID", "assume failure"]]],sim:simulate,rounds:[{q:s=>`The caller timed out because ${s.v?'the reply was lost after commit':'the request was lost before arrival'}. Reconcile using the original identity, rather than assuming the timeout proves failure.`,ok:(c,r)=>c.a===(c.v?1:0)&&r.query,why:"Use a stable operation identity to query or safely retry the same operation. A timeout did not undo the first effect."},{q:s=>`A ${s.v?'booking':'payment'} is still running after the caller times out. Reconcile that operation instead of launching another.`,ok:(c,r)=>r.pending&&r.query,why:"A stable identity lets recovery discover ongoing work. Retrying with a fresh identity may race the original operation."}],real:"An operation identity connects recovery to the original uncertain outcome."};
export const {tasks,figures,button,result}=network(spec);
// The caller, a road there and a road back, and the service with the ledger of what it really did. A lost message drops into a hole.
const GO=-1.3,BACK=.5,LZ=1.9,HX=-.6,SX=3.1,TX=[2.45,3.75],GREY='#8a94a6';
const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values,at:[i?2.6:-2.6,0,4.9]}));
function draw(k,c){
 k.link([-3,GO],[2.3,GO],'#b9c2d0',.6);k.link([-3,BACK],[2.3,BACK],'#b9c2d0',.6);
 // arrowheads: requests go right, replies come back left
 for(const x of [-1.9,.8])for(const [z,way] of [[GO,1],[BACK,-1]])for(const side of [-1,1]){const a=k.group(x,.1,z+side*.11);a.rotation.y=side*way*.7;k.box(a,.36,.03,.09,.01,k.mat(GREY),0,0,0)}
 const you=k.person(-3.7,-.2,GREY),rack=k.rack(SX,-1.6);
 k.slab(SX,LZ,3,1.7,'#aebfe8');
 if(c.a<2)k.disc(HX,0,c.a?BACK:GO,.55,.16,C.dark);
 const gear=k.disc(SX,rack.top,-1.6,.5,.3,C.gold);k.box(gear,1.2,.14,.14,.05,k.mat(C.white),0,.37,0);gear.visible=c.a===2;
 const state=k.label('waiting',-3.7,2.6,-.2,'pill');
 k.label('ledger',SX,0,LZ+1.2,'');
 return {you,gear,state};
}
async function act(k,c,{you,gear,state}){
 const msg=(x,z,cube,col=C.white)=>{
  if(!cube)return k.ball(x,.6,z,col,.32);
  const o=k.group(x,.6,z);o.m=k.mat(col);k.box(o,.55,.55,.55,.1,o.m,0,0,0);return o};
 const to=(o,x,z,ms=420,arc=0,y=.6)=>k.move(o,[x,y,z],ms,arc);
 const lose=async(o,z)=>{await to(o,HX,z,300,.5,.25);k.tint(o.m,C.red)};
 // a line in the ledger: amber and thin while the work runs
 const line=(i,col,id)=>{const o=k.group(TX[i],.3,LZ);o.m=k.mat(col);k.box(o,1.05,.2,1.2,.06,o.m,0,0,0);o.tag=k.label(id,TX[i],.9,LZ,'pill');return o};
 const finish=(o,col)=>{gear.visible=false;k.hop(o);return k.tint(o.m,col)};
 let first;
 const a=msg(-3,GO);
 if(!c.a)await lose(a,GO);
 else{
  await to(a,SX-.6,GO,500);await to(a,TX[0],LZ,300,.8);k.remove(a);
  first=line(0,c.a===1?C.green:C.gold,'#82');
  if(c.a===1){const back=msg(SX-.9,BACK,false,C.green);await lose(back,BACK)}
 }
 state.set('no answer','pill gold');await k.shake(you);await k.wait(200);
 if(c.b===2){                                   // gives up and walks away
  state.set('"it failed"','pill bad');k.tint(you.m,C.red);
  await k.move(you,[-4.3,0,2.3],500);state.at(-4,2.6,2.3);
  if(first)await finish(first,C.red);else await k.shake(you);
 }else if(c.b===0){                             // sends it again as something new
  state.set('try again','pill');
  const b=msg(-3,GO,true);await to(b,SX-.6,GO,500,c.a?0:1);await to(b,TX[1],LZ,300,.8);k.remove(b);
  const second=line(1,C.gold,'#83');await k.wait(250);
  if(c.a){await Promise.all([finish(first,C.red),finish(second,C.red)]);k.tint(you.m,C.red);state.set('done twice','pill bad');await Promise.all([k.shake(first),k.shake(second)])}
  else{state.set('new number','pill gold');await k.hop(second)}
 }else{                                         // asks about the same number
  state.set('what about #82?','pill blue');
  const q=msg(-3,GO,false,C.blue);await to(q,SX-.6,GO,500,c.a?0:1);await to(q,TX[0],LZ,300,.8);
  if(c.a===2){await k.wait(350);await finish(first,C.green)}
  else if(c.a===1)await k.hop(first);
  else{                                          // nothing there: the same number is safe to send again
   await k.wait(250);state.set('send #82 again','pill blue');await to(q,-3,BACK,500,1);
   await to(q,SX-.6,GO,500,1);await to(q,TX[0],LZ,300,.8);first=line(0,C.green,'#82');
  }
  await to(q,SX-.9,BACK,300,.8);q.m.color.set(C.green);await to(q,-3,BACK,550,c.a===1?1.4:0);
  state.set('done once','pill green');await k.tint(you.m,C.green);
 }
 await k.wait(300);
 const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)};
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
