import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const gap=a===1,duplicate=gap&&!b,covered=gap&&!!d,ok=covered&&(variant?!!b:!b);
 const summary=duplicate?(covered?(variant?'Fresh ID repeated the effect':'Duplicate exposed, history replayed'):'Duplicate exposed, replay not tested'):!gap?'Passed, but the gap untested':!d?'Safe retry, replay not tested':variant?'Stable ID: one effect, replayed':'Stable ID: no duplicate shown';
 return {ok,summary,steps:[{name:'Injected crash',text:['before effect','effect done','record saved'][a],bad:false},{name:'Restart',text:duplicate?'2 effects':'1 effect',bad:duplicate},{name:'Coverage',text:covered?'gap + replay':'missing a test',bad:!covered}]};
}
export const spec={
 "controls": [
  {
   "name": "Crash point",
   "values": [
    "before effect",
    "effect / record",
    "after record"
   ]
  },
  {
   "name": "Repeat ID",
   "values": [
    "fresh each try",
    "stable ID"
   ]
  },
  {
   "name": "Replay test",
   "values": [
    "fresh run only",
    "saved history"
   ]
  }
 ],
 "context": [
  "Payment effect before recording",
  "Email effect before recording"
 ],
 "fixQ": [
  "Expose a duplicate in the effect-record gap, and include saved-history replay in coverage.",
  "Verify safe recovery in the effect-record gap with a stable ID and saved-history replay."
 ],
 "breakQ": [
  "Expose a duplicate effect by crashing after the effect and retrying with a fresh ID. Include saved-history replay.",
  "Make tests look clean by crashing only after recording with fresh IDs, missing the dangerous window."
 ],
 "fixWhy": "Crash between effect and record and replay saved histories. There a fresh ID exposes the duplicate and a stable ID makes recovery safe. Clean runs of new work show neither.",
 "breakWhy": "A crash outside the gap may pass despite a duplication bug. A crash after the effect exposes it; new runs alone also miss incompatibility with old recorded decisions.",
 "real": "Crash in the effect-record gap, test retries with stable IDs, and replay saved histories through new code."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===1&&c.v1===0&&c.v2===1:c.v0===2&&c.v1===0;
const model=traceModel(spec);
export const {tasks,figures,button,result,settings,controls}=model;
// One run as two stepping stones, the test's crash wedge at the chosen gap, and an old history held against the new code.
const SX=[-1.9,.9],WZ=1.5,CRASH=[-3.2,-.5,2.4],OX=2.9,OZ=-1.7,HX=-3.1,GREY=C.mute,PALE=C.pale;
// what flow.js handed to ui.out: the run, and whether it did what the round asked
const done=c=>{const r=simulate(c);r.achieved=tasks.fix.solved(c,c);return r};
function draw(k,c){
 const stones=SX.map(x=>k.slab(x,WZ,1.5,1.3,PALE));
 const wedge=k.group(CRASH[c.v0],0,WZ),gold=k.mat(C.gold);const w=k.box(wedge,.6,.6,1.5,.06,gold,0,.05,0);w.rotation.z=Math.PI/4;
 const you=k.person(-4.3,WZ,GREY);
 k.slab(OX,OZ,2.5,1.6,PALE);
 const code=k.group(HX,0,-3.1);k.box(code,1.5,1.2,.9,.1,k.mat(C.dark),0,.6,0);k.box(code,.7,.25,.95,.04,k.mat(C.white),0,.7,0);
 const hist=k.group(HX,.25,-1.2);hist.m=k.mat(c.v2?C.white:GREY);k.box(hist,.65,.22,.9,.04,hist.m,0,0,0);
 k.label('effect',SX[0],0,WZ+1.25,'');k.label('record',SX[1],0,WZ+1.25,'');k.label('outside',OX,0,OZ+1.35,'');
 k.label('new code',HX,2.05,-3.1,'');k.label(c.v2?'old history':'history unused',HX+2.25,.3,-1.2,'');
 return {stones,you,hist,wedge};
}
async function act(k,c,{stones,you,hist,wedge}){
 const {v0:a,v1:b,v2:d}=c,r=simulate(c);
 const walk=x=>k.move(you,[x,0,WZ],330,.3);
 const out=[];let card=null;
 const effect=async()=>{
  await walk(SX[0]);
  const o=k.group(SX[0],1.6,WZ);o.m=k.mat(C.white);k.box(o,.65,.55,.65,.08,o.m,0,0,0);if(b)k.box(o,.14,.59,.69,.02,k.mat(C.dark),0,0,0);
  await k.move(o,[OX-.55+out.length*1.1,.5,OZ],500,1.2);
  if(out.length&&b){await k.move(o,[OX+1.4,.3,OZ+1.6],300,.5);o.m.color.set(GREY)}else out.push(o);
  await k.tint(stones[0].m,C.green,100);
 };
 const record=async()=>{await walk(SX[1]);card=k.disc(SX[1],.22,WZ,.42,.16,C.white);await k.tint(stones[1].m,C.green,100)};
 const crash=async()=>{
  await walk(CRASH[a]);await k.hop(wedge);
  await k.tween(280,q=>you.rotation.z=q*1.45);you.m.color.set(C.red);await k.wait(250);
  you.rotation.z=0;you.m.color.set(GREY);you.position.set(-4.3,0,WZ);       // restart
 };
 if(a===0){await crash();await effect();await record()}
 else if(a===1){await effect();await crash();await effect();await record()}
 else{await effect();await record();await crash()}
 if(r.steps[1].bad)await Promise.all(out.flatMap(o=>[k.tint(o.m,C.red),k.shake(o)]));
 else await k.tint(out[0].m,C.green);
 if(d){await k.move(hist,[HX,1.35,-3.1],500,.8);await k.tint(hist.m,C.green)}
 else await k.tint(hist.m,C.gold);
 await k.tint(you.m,r.ok?C.green:GREY);
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(c.v0!==1)return c.v0?'The crash came after the record was saved, so the restart saw the work as done. The risky moment was never tested.'
   :'The crash came before anything happened, so the retry did the work once. The risky moment was never tested.';
  if(c.variant)return !c.v1?'The retry used a new ID, so the email was sent twice. That is not safe recovery.'+(c.v2?'':' Old saved histories were not replayed either.')
   :'The stable ID gave one email, but only new runs were tested. Code that breaks old saved histories would still pass.';
  if(c.v1)return 'The stable ID stopped the second charge, so no duplicate could show.'+(c.v2?' This question asks the test to expose one.':' Old saved histories were not replayed either.');
  return 'The test did show a double charge, but only new runs were tested. Code that breaks old saved histories would still pass.';
 },
 break:(s,c)=>{
  if(c.variant===0){
   if(c.v0!==1)return c.v0?'The crash came after the record was saved, so the restart did not charge again. No duplicate appeared.'
    :'The crash came before the charge, so the retry charged just once. No duplicate appeared.';
   return c.v1?'The retry used the same ID, so the second charge was stopped. No duplicate appeared.'
    :'The double charge appeared, but only new runs were tested. The question also asks to replay saved histories.';
  }
  if(c.v0===0)return 'The crash came before the email, so it never touched the finished record. The question asks to crash only after recording.';
  if(c.v0===1)return c.v1?'The crash fell between the email and the record, so the risky moment was tested. The question asks for tests that miss it.'
   :'The crash fell between the email and the record, and the email went out twice. The tests did not look clean.';
  return 'The tests looked clean, but with a stable ID there was no bug to miss. The question asks for new IDs on each try.';
 },
};
