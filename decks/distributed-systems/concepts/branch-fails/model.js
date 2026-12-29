import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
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
export const {tasks,figures,button,result,settings}=model;
// Four branches at their desks: one fails, one is still writing, one is done, one has sent without hearing back.
const X=[-3.5,-1.15,1.15,3.5],DZ=-1.6,OZ=1.4,GREY='#8a94a6',PALE='#aebfe8';
const controls=spec.controls.map((c,i)=>({key:'v'+i,name:c.name,values:c.values,at:[[-3.7,0,3.7][i],0,4.9],size:[3.4,2]}));
// what flow.js handed to ui.out: the run, and whether it did what the round asked
const done=c=>{const r=simulate(c);r.achieved=tasks.fix.solved(c,c);return r};
function letter(k,x,y,z,col,w=1){const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,.14,.8,.04,o.m,0,0,0);k.box(o,w*.6,.04,.1,.01,k.mat(GREY),0,.09,-.1);return o}
function draw(k,c){
 const people=X.map(x=>k.person(x,DZ-1.3,GREY));
 X.forEach(x=>k.slab(x,DZ,1.7,1.1,'#d8dde6',.7));
 X.forEach(x=>k.slab(x,OZ,1.7,1.3,PALE));
 const bad=letter(k,X[0],.8,DZ,C.white),half=letter(k,X[1]-.25,.8,DZ,C.white,.5);
 const sent=letter(k,X[2],.34,OZ,C.green),unsure=letter(k,X[3],.34,OZ,C.gold);
 ['fails','writing','done','no reply'].forEach((t,i)=>k.label(t,X[i],3.15,DZ-1.3,''));
 k.label(c.variant?'letters sent':'bookings made',0,0,OZ+1.35,'');
 return {people,bad,half,sent,unsure};
}
async function act(k,c,{people,bad,half,sent,unsure}){
 const {v0:a,v1:b,v2:d,variant=0}=c,policy=variant?2:1;
 // the first branch fails: its letter tears
 await Promise.all([k.tint(bad.m,C.red),k.tint(people[0].m,C.red),k.move(bad,[X[0]-.4,.8,DZ],300,.3)]);
 const torn=letter(k,X[0]+.45,.8,DZ+.15,C.red,.45);k.shake(torn);
 if(a===1){                                     // pulled away mid-letter
  await Promise.all([k.move(people[1],[X[1],0,DZ-2.1],400),k.tint(half.m,variant?C.red:GREY)]);
  await k.tint(people[1].m,variant?C.red:C.green);
 }else{                                         // finishes and sends
  k.remove(half);const full=letter(k,X[1],.8,DZ,C.white);await k.wait(150);await k.move(full,[X[1],.34,OZ],550,1);
  await Promise.all([k.tint(full.m,a===policy?C.green:C.red),k.tint(people[1].m,a===policy?C.green:C.red)]);
  if(a!==policy)await k.shake(full);
 }
 // recovery: send the finished one again, or keep it; look up the silent one, or assume it failed
 const again=async i=>{const o=letter(k,X[i],.8,DZ,C.white);await k.move(o,[X[i]+.15,.52,OZ+.1],500,1.2);await Promise.all([k.tint(o.m,C.red),k.tint(i===2?sent.m:unsure.m,C.red),k.shake(o)])};
 if(b)await k.tint(people[2].m,C.green);else await again(2);
 if(d){const look=k.ball(X[3],2,DZ-1.3,C.white,.24);await k.move(look,[X[3],.7,OZ],500,.8);await Promise.all([k.tint(unsure.m,C.green),k.tint(people[3].m,C.green)]);k.remove(look)}
 else await again(3);
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
