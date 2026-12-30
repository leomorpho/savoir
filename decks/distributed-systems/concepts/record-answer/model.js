import {C} from '../../../../cards/stage.js';
import {network} from "../../network.js";
export function simulate(c){const recorded=c.a===1,stable=c.b===1||(c.mode===0&&!c.v),exec=c.b!==2;
 const note=!exec?'Unfinished actions were skipped':!recorded?'Recovery got a different plan'
  :!stable?(c.mode===1?'Duplicate effects reproduced':'Fresh IDs repeated an action'):c.mode===1?'Stable IDs stopped the duplicates':!c.v&&c.b===1?'Works, but IDs were not needed':'Plan and effects survive retry';
 return {recorded,stable,exec,note}}
const spec={controls:[["Model answer", ["ask again", "record answer", "record prompt"]], ["Action identity", ["fresh IDs", "stable IDs", "skip actions"]]],sim:simulate,rounds:[{q:s=>`A generated plan crashed halfway. Its actions are ${s.v?'non-idempotent unless stable IDs are supplied':'naturally idempotent and need no IDs'}. Recover the saved plan and use only the identity mechanism needed.`,ok:(c,r)=>r.recorded&&r.exec&&(c.v?r.stable:c.b===0),why:"Record the actual answer. Non-idempotent effects need stable identities; naturally idempotent effects do not need extra deduplication. Saving only the prompt cannot reproduce the plan."},{q:s=>`The original generated plan is saved. Its non-idempotent actions may have completed before ${s.v?'a lost reply':'a crash'}. Reproduce duplicate effects without changing the saved plan.`,ok:(c,r)=>r.recorded&&r.exec&&!r.stable&&c.b===0,why:"Saving the plan preserves decisions, but does not deduplicate its actions. A fresh action ID can repeat an effect that happened before the result was recorded."}],real:"Reproducible decisions and duplicate-safe effects solve different recovery problems."};
export const {tasks,figures,button}=network(spec);
import {steps,options,place} from '../../../../cards/steps.js';
export const settings=()=>[
 options('a','What is saved',['Nothing','Model’s answer','Only the prompt']),options('b','Action IDs',['New each time','Same on retry','Skip the actions'])
];
// An action's shape says what it is. A different plan asks for different things.
export function timeline(g,c){
 const r=simulate(c),harmless=(c.mode||0)===0&&!c.v,same=r.recorded,MX=-3.8,WX=0,Z=-2.6,OZ=2,OX=[-2.6,-.4,1.8,4];
 const shape=(kind,x,y,z,col)=>{let o;if(kind==='ball')o=g.ball(x,y,z,col,.36);else if(kind==='disc')o=g.disc(x,y-.3,z,.42,.5,col);else{o=g.group(x,y,z);o.m=g.mat(col);g.box(o,.66,.66,.66,.09,o.m,0,0,0)}return o};
 g.rack(MX,Z,C.blue);g.label('Model',MX,0,-1.1);const worker=g.person(WX,Z,C.purple),who=g.label('Worker',WX,0,-1.1);
 g.slab(3.8,Z,2.6,1.7,C.mist);g.label(['Nothing saved','Saved plan','Saved prompt'][c.a],3.8,0,-1.1);
 g.slab(.7,OZ,9.2,1.6,C.mist,.12);g.label('Actions done',.7,0,3.6);
 const plan=(x,kinds,col)=>kinds.map((k,i)=>shape(k,x-.5+i,.6,Z,col));
 let n=0;const act=(kind,col,a)=>{const o=shape(kind,WX,1,Z+1,col);place(g,o,OX[n++],.5,OZ,a);return o};
 const events=[
  ()=>{if(c.a===1)plan(3.8,['box','ball'],C.sky);if(c.a===2)for(const z of [-.4,0,.4])g.slab(3.8,Z+z,1.6,.14,C.mute,.3);return 'The model plans two actions: a box and a ball.'+(c.a===1?' The plan is saved.':c.a===2?' Only the prompt is saved.':'')},
  a=>{act('box',C.green,a);return 'The worker does the first action.'},
  ()=>{worker.m.color.set(C.red);who.set('Crashed','bad');return 'Then it crashes, before the action is noted as done.'},
  a=>{worker.m.color.set(C.purple);who.set('New worker');if(a)g.hop(worker);return same?'A new worker takes up the saved plan.':'The model is asked again, and now it plans two other things.'}];
 if(!r.exec)events.push(()=>'The new worker skips the actions, so the ball never comes.');
 else if(same){
  events.push(a=>{
   if(c.b===1)return harmless?'It repeats the first action under the same ID. Here a repeat would do no harm anyway.':'It repeats the first action under the same ID, so the repeat is recognised.';
   if(harmless)return 'It repeats the first action. Doing this one twice changes nothing.';
   act('box',C.red,a);return 'It repeats the first action under a new ID, so it counts as a second one.'});
  events.push(a=>{act('ball',C.green,a);return 'The second action follows.'});
 }else events.push(a=>{act('disc',C.red,a);act('disc',C.red,a);return 'It does the new plan, on top of what was already done.'});
 events.push(()=>!r.exec?'The plan was never finished.':!same?'Half of one plan and all of another.':!r.stable?'The plan survived, but one action happened twice.':'The plan was finished, and nothing happened twice.');
 return steps(r,r.recorded&&r.stable&&r.exec,'A worker follows a plan from a model and crashes halfway. Can another finish it?',events,1250);
}
