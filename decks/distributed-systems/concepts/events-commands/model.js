import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const owner=!!a,compatible=!!b,detect=owner&&!!d,ok=owner&&compatible&&detect;
 const summary=owner?(compatible?(detect?'Owner noticed and resent it':'Owner sets no deadline: silent'):detect?'Listener cannot read the event':'Unreadable event, and no alarm'):compatible?'Nobody noticed the missing step':'Broken listener, and nobody notices';
 return {ok,summary,steps:[{name:'Listener',text:compatible?'understands event':'field missing',bad:!compatible},{name:'Missing step',text:detect?'deadline fires':'no alarm',bad:!detect},{name:'Process',text:owner?'owner tracks it':'nobody owns it',bad:!owner}]};
}
export const spec={
 "controls": [
  {
   "name": "Owner",
   "values": [
    "reaction chain",
    "coordinator"
   ]
  },
  {
   "name": "Event change",
   "values": [
    "remove field",
    "compatible"
   ]
  },
  {
   "name": "Deadline",
   "values": [
    "none",
    "track missing"
   ]
  }
 ],
 "context": [
  "Payment notification gets lost",
  "Shipping notification gets lost"
 ],
 "fixQ": [
  "Make a required multi-step process notice a lost event and send it again. Keep listeners compatible.",
  "Make a required multi-step process notice a lost event and send it again. Keep listeners compatible."
 ],
 "breakQ": [
  "Keep the event schema compatible, but leave a lost process step unnoticed without an owner.",
  "Give the flow an owner and deadline, but break a listener by removing a required field."
 ],
 "fixWhy": "Give required steps an owner that tracks completion and deadlines, while keeping event contracts compatible. Publishing events alone does not own the whole process.",
 "breakWhy": "Events remove direct naming, not dependencies. A silent reaction chain may never notice a missing step; a coordinator also cannot make a broken listener contract valid.",
 "real": "Use one process owner with completion tracking and deadlines, and preserve event contracts for listeners."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===1:c.v0===1&&c.v1===0&&c.v2===1;
const model=traceModel(spec);
export const {tasks,figures,button,result,settings,controls}=model;
// A chain of desks. One message falls into a gap; only an owner with a checklist and a deadline is waiting for it.
const X=[-3.6,-1.2,1.2,3.6],DZ=-2,MZ=-.7,OZ=1.7,GREY=C.mute,PALE=C.pale;
// what flow.js handed to ui.out: the run, and whether it did what the round asked
const done=c=>{const r=simulate(c);r.achieved=tasks.fix.solved(c,c);return r};
// the event: a block with a second field on top; a listener has a slot for both
function message(k,x,z,full,col=C.white){const o=k.group(x,.55,z);o.m=k.mat(col);k.box(o,.62,.34,.62,.06,o.m,0,0,0);if(full)k.box(o,.26,.3,.26,.04,o.m,0,.3,0);return o}
function draw(k,c){
 const gap=c.variant?2:1;                       // which hand-over loses its message
 X.forEach(x=>k.slab(x,DZ,1.5,1.1,C.mist,.6));
 const people=X.map(x=>k.person(x,DZ-1.1,GREY));
 for(const x of X.slice(1))message(k,x,DZ,true,C.grey).position.y=.77;     // the shape each listener expects
 const hx=(X[gap]+X[gap+1])/2;
 k.disc(hx,0,MZ,.6,.14,C.dark);
 ['order','payment','shipping','customer'].forEach((t,i)=>k.label(t,X[i],2.55,DZ-1.1,''));
 let owner=null,boxes=[],timer=null;
 if(c.v0){
  owner=k.person(-3.4,OZ,C.purple);k.slab(-.9,OZ,3.6,1.2,PALE);
  boxes=[0,1,2].map(i=>{const o=k.group(-2+i*1.1,.32,OZ);o.m=k.mat(C.white);k.box(o,.8,.16,.8,.05,o.m,0,0,0);return o});
  k.label('owner',-3.4,0,OZ+1.1,'');
 }
 if(c.v2){timer=k.group(2.2,.02,OZ);const f=k.disc(0,0,0,.55,.25,C.white);timer.add(f);timer.m=f.m;k.box(timer,.08,.06,.44,.01,k.mat(C.dark),0,.28,-.16);k.label('deadline',2.2,0,OZ+1.1,'')}
 return {people,boxes,timer,owner,hx,gap};
}
async function act(k,c,{people,boxes,timer,owner,hx,gap}){
 const {v0:a,v1:b,v2:d}=c,tick=async(i,col)=>{if(a)await k.tint(boxes[i].m,col)};
 for(let i=0;i<3;i++){
  const m=message(k,X[i],MZ,b);
  if(i===gap){                                  // lost on the way
   await k.move(m,[hx,.35,MZ],350,.7);await k.tint(m.m,C.red,120);break;
  }
  await k.move(m,[X[i+1],.55,MZ],400,.7);
  const ok=b||i>0;
  await Promise.all([k.tint(m.m,ok?C.green:C.red),k.tint(people[i+1].m,ok?C.green:C.red),tick(i,ok?C.green:C.red)]);
  if(!ok)await k.shake(m);
 }
 await k.wait(300);
 const late=people.slice(gap+1);
 if(a&&d){                                      // the deadline rings, the owner looks and asks again
  await Promise.all([k.tint(timer.m,C.gold),k.shake(timer),tick(gap,C.gold)]);
  const ask=message(k,-3.4,OZ,b);await k.move(ask,[X[gap+1],.55,MZ],600,1.6);
  await Promise.all([tick(gap,C.green),...late.map(p=>k.tint(p.m,C.green)),k.tint(ask.m,C.green)]);
  await k.tint(owner.m,C.green);
 }else{
  if(timer)await k.tint(timer.m,GREY);          // a deadline nobody watches
  await Promise.all(late.map(async p=>{await k.tint(p.m,C.red);await k.shake(p)}));
 }
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const lost=c=>c.v0?(c.v1?'The process had an owner and listeners could read the events, but with no deadline the owner just kept waiting in silence.'
   :c.v2?'The owner noticed the missing step, but removing a field left a listener unable to read the event.'
   :'The owner set no deadline, so it never noticed the missing step. A listener also could not read the changed event.')
 :c.v1?(c.v2?'A deadline was set, but in a chain of reactions nobody owns it or acts on it. The lost message went unnoticed.'
   :'Listeners could read the events, but no one owned the whole process, so the lost message was never noticed.')
 :(c.v2?'A deadline with no owner raised no alarm for the lost message, and the removed field broke a listener too.'
   :'Nobody owned the process, so the lost message went unnoticed. The removed field also left a listener unable to read the event.');
export const miss={
 fix:(s,c)=>lost(c),
 break:(s,c)=>s.variant===0?(!c.v1?'A field was removed and a listener could not read the event. The question asks to keep the events compatible.'
   :c.v2?'The owner noticed the missing step at its deadline and sent it again. The question asks for a flow with no owner.'
   :'The step went unnoticed, but the flow had an owner who set no deadline. The question is about having no owner at all.')
  :c.v1?(c.v0&&c.v2?'The field stayed, so every listener could read the event, and the owner caught the missing step. Nothing broke.'
    :'The field stayed, so no listener broke. The process also lacks an owner with a deadline, which the question asks you to keep.')
  :c.v0?'A listener did break, but the owner set no deadline. The question asks for both, to show they cannot fix an unreadable event.'
  :c.v2?'A listener did break, but the deadline has nobody to act on it. The question asks to give the flow an owner too.'
  :'A listener did break, but there was no owner and no deadline. The question asks to keep both and still break a listener.',
};
