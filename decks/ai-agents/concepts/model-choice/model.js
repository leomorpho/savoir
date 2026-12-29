import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Escalation trigger", "values": ["Call error", "Record check", "Task routing"]}, {"label": "Request route", "values": ["Small first", "Strong first"]}], "cases": [{"q": "A plausible answer names a nonexistent order. Detect it and escalate only after the check.", "answer": [1, 0], "why": "A record check catches a wrong answer that returned successfully."}, {"q": "An open-ended legal summary has no reliable automatic quality check. Tested task routing sends this class directly to the stronger model.", "answer": [2, 1], "why": "When bad output cannot be detected, tested advance routing is needed; fallback alone cannot help."}, {"q": "Make a wrong record answer bypass fallback even though its model call completed successfully.", "answer": [0, 0], "why": "The request returned successfully, so outage-only fallback never notices the wrong record.", "shown": "Wrong order slipped past unchecked"}, {"q": "Show why a record-validity trigger cannot judge an open-ended interpretation sent to the smaller model first.", "answer": [1, 0], "why": "A record check cannot judge an open-ended interpretation; small-first has no reliable escalation signal here.", "shown": "Open answer passed the record check"}], "real": "Measure which failures a trigger actually detects; adding a backup does not add a quality signal.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const opaque=caseId%2===1,direct=y===1,detected=!opaque&&x===1,backup=!direct&&detected,ok=opaque?x===2&&direct:!direct&&detected;return {ok,steps:[direct?'Request starts at stronger model':'Small model returns plausible answer',direct?'No fallback needed':detected?'Record check rejects answer':x===0?'No service error; no escalation':'No dependable quality signal',direct||backup?'Stronger model receives task':'Wrong answer remains unexamined'],end:ok?'Escalation matches detectable risk':opaque?'No reliable trigger for this task':'Use a check before paying for backup'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result}=interactive(spec,simulate);
// A short and a tall model, a coin stack for what each call costs, and the trigger standing on the small model's way out.
const SX=-1.4,TX=2.9,BZ=-2.6,GZ=.1,USER=[2.6,.22,2.4];
const controls=['x','y'].map((key,i)=>({key,name:spec.controls[i].label,values:spec.controls[i].values,at:[i?2.6:-2.6,0,4.9]}));
function draw(k,{x,caseId}){
 const open=caseId%2===1;
 k.rack(SX,BZ,'#8a94a6',{n:1,w:1.5});k.label('small model',SX,2.3,BZ,'');
 k.rack(TX,BZ,'#8a94a6',{n:3,w:1.6});k.label('strong model',TX,3.5,BZ,'');
 k.person(3.9,2.4,'#8a94a6');
 // two sizes of request: a record lookup, or an open-ended summary
 const ask=k.group(-4,.22,1.6),am=k.mat('#d9b98c');if(open)k.box(ask,1.1,.9,.9,.12,am,0,.45,0);else k.box(ask,.8,.28,.6,.07,am,0,.14,0);
 const gate=k.group(SX,0,GZ),m=k.mat('#8a94a6');gate.m=m;
 for(const d of [-1,1])k.box(gate,.18,1.2,.3,.06,m,d*.8,.6,0);k.box(gate,1.8,.2,.3,.07,m,0,1.25,0);
 let lamp,records;
 if(x===0){lamp=k.ball(SX,1.6,GZ,'#8a94a6',.27);k.label('error alarm',SX-2.35,.6,GZ,'')}
 if(x===1){records=k.group(SX+1.55,0,GZ);for(let i=0;i<3;i++)records.add(k.disc(0,i*.3,0,.55,.25,C.blue));k.label('record check',SX+1.7,0,GZ+1.05,'')}
 if(x===2){const r=k.group(-2.7,0,1.3),rm=k.mat(C.blue);k.box(r,.16,1.3,.16,.05,rm,0,.65,0);const arm=k.box(r,1.1,.28,.14,.05,rm,.3,1.25,0);arm.rotation.z=.25;k.label('task router',-2.7,0,2.45,'')}
 return {open,ask,gate,lamp,records};
}
async function act(k,c,{open,ask,gate,lamp,records}){
 const r=simulate(c),direct=c.y===1,detected=!open&&c.x===1,good=open?c.x===2&&direct:!direct&&detected;
 const coins=async(x,n)=>{const all=[];for(let i=0;i<n;i++){const d=k.disc(x-1.25,2.2,BZ+1,.42,.2,'#8a94a6');await k.move(d,[x-1.25,i*.25,BZ+1],130);all.push(d)}return all};
 const answer=(x,flaw)=>{const o=k.group(x,.6,BZ+1.1);o.m=k.mat(C.white);k.box(o,.9,.5,.6,.1,o.m,0,0,0);if(flaw)k.box(o,.32,.3,.32,.07,k.mat(C.red),.22,.35,0);return o};
 const strong=async()=>{const paid=await coins(TX,4);await k.wait(150);return {paid,out:answer(TX,false)}};
 const deliver=o=>k.move(o,[USER[0],.6,USER[2]],550,1.1);
 if(c.x===2)await k.move(ask,[-2.7,1.7,1.3],300,.4);
 await k.move(ask,[direct?TX:SX,.3,BZ+1.1],500,1);k.remove(ask);
 if(direct){
  const {paid,out}=await strong();await deliver(out);
  if(good)await k.tint(out.m,C.green);
  else{await Promise.all(paid.map(d=>k.tint(d.m,C.gold)));await Promise.all(paid.map(d=>k.shake(d)))}
 }else{
  await coins(SX,1);const out=answer(SX,true);
  await k.move(out,[SX,.6,GZ],350);
  if(detected){
   await k.tint(gate.m,C.gold,150);await Promise.all([k.hop(records),k.shake(out)]);
   await k.move(out,[TX,1,BZ+1.1],450,1);k.remove(out);
   const better=(await strong()).out;await deliver(better);await k.tint(better.m,C.green);
  }else{
   if(lamp)await k.tint(lamp.m,C.green,150);
   if(records)await k.hop(records);
   await deliver(out);await k.tint(out.m,C.red);await k.shake(out);
  }
 }
 await k.wait(200);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
