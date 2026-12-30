import {C} from '../../../../cards/stage.js';
import {steps,options,place,shown} from '../../../../cards/steps.js';
export function simulate(c){const recorded=c.a===1,stable=c.b===1||(c.mode===0&&!c.v),exec=c.b!==2;
 const note=!exec?'Unfinished actions were skipped':!recorded?'Recovery got a different plan'
  :!stable?(c.mode===1?'Duplicate effects reproduced':'Fresh IDs repeated an action'):c.mode===1?'Stable IDs stopped the duplicates':!c.v&&c.b===1?'Works, but IDs were not needed':'Plan and effects survive retry';
 return {recorded,stable,exec,note}}
export const tasks={
 repair:{
  make:r=>({task:'repair',mode:0,v:Math.floor(r()*2),a:0,b:0,show:['a','b']}),
  q:s=>'A worker crashes after the first action. '+(s.v?'Doing it twice changes things twice.':'Doing it twice has the same effect as doing it once.')+' Finish the original plan without extra effects or unneeded IDs.',
  solved(s,c){const r=simulate({...c,mode:s.mode,v:s.v});return r.recorded&&r.exec&&(s.v?r.stable:c.b===0)},
  answer:s=>({a:1,b:s.v?1:0}),
  why:s=>'Save the model’s answer so the next worker gets the same plan. '+(s.v?'Use the same action ID on retry so the receiver can spot the repeat.':'The first action is safe to repeat, so it needs no matching ID.'),
  real:'Save the finished plan before acting. If a repeat can do harm, give the receiver an ID it can use to recognise the same action.'
 },
 adapt:{
  make:r=>({task:'adapt',mode:1,v:Math.floor(r()*2),a:1,b:1,show:['b']}),
  q:s=>'The plan is saved. The first action went through before '+(s.v?'its reply got lost':'the worker crashed')+'. Make it take effect twice when the worker tries again.',
  solved(s,c){const r=simulate({...c,a:s.a,mode:s.mode,v:s.v});return r.recorded&&r.exec&&!r.stable},
  answer:()=>({b:0}),
  why:()=>'The saved plan gives the new worker the same actions. A new ID makes the first action look like new work, so the receiver does it again.',
  real:'A saved plan keeps decisions the same. Receivers still need a way to spot repeats that would have a second effect.'
 }
};
export const figures={flow:{a:0,b:0,v:0,mode:0,show:['a']}};
export const button='Run';
export const settings=s=>shown([
 options('a','What is saved',['Nothing','Model’s answer','Only the prompt']),options('b','Action IDs',['New each time','Same on retry','Skip the actions'])
],s);
// An action's shape says what it is. A different plan asks for different things.
export function timeline(g,c){
 if(c.task==='adapt')c={...c,a:1};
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
  ()=>{const lost=c.task==='adapt'&&c.v;worker.m.color.set(C.red);who.set(lost?'No reply':'Crashed','bad');return lost?'The reply gets lost. The worker does not know the action worked.':'The worker crashes before it marks the action done.'},
  a=>{const retry=c.task==='adapt'&&c.v;worker.m.color.set(C.purple);who.set(retry?'Worker':'New worker');if(a)g.hop(worker);return same?(retry?'The worker reads the saved plan and tries again.':'A new worker takes up the saved plan.'):'The model is asked again and plans two other actions.'}];
 if(!r.exec)events.push(()=>'The new worker skips the actions, so the ball never comes.');
 else if(same){
  events.push(a=>{
   if(c.b===1)return harmless?'It sends the same ID. This action was safe to repeat anyway.':'The receiver sees the same ID and skips the repeat.';
   if(harmless)return 'It repeats the first action. Doing this one twice changes nothing.';
   act('box',C.red,a);return 'It repeats the first action under a new ID, so it counts as a second one.'});
  events.push(a=>{act('ball',C.green,a);return 'The second action follows.'});
 }else events.push(a=>{act('disc',C.red,a);act('disc',C.red,a);return 'It does the new plan, on top of what was already done.'});
 events.push(()=>{
  if(!r.exec)return 'The plan was never finished.';
  if(!same)return 'Half of one plan and all of another ran.';
  if(!r.stable)return 'The same plan ran, but the first action took effect twice.';
  if(c.task==='adapt')return 'The same ID blocked the repeat. Each action took effect once.';
  if(c.task==='repair'&&harmless&&c.b===1)return 'The plan finished safely. Here the same ID was unneeded.';
  return 'The original plan finished. Each action took effect once.';
 });
 const first=c.task==='adapt'?'The plan is already saved. Watch what the receiver does when the first action comes again.'
  :c.task==='repair'?(harmless?'The first action is safe to repeat.':'The first action can take effect twice.')+' Can the worker finish the original plan safely?'
   :'A repeat with a new ID is harmless here. After a crash, can the next worker get the same plan?';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.recorded&&r.stable&&r.exec,first,events,1250);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 repair:(s,c)=>{
  const r=simulate({...c,mode:s.mode,v:s.v});
  if(!r.exec)return 'The new worker skipped the actions, so the second one never ran and the plan was left half done.';
  if(!r.recorded)return (c.a===2?'Only the prompt was saved':'Nothing was saved')+', so the model was asked again. It chose other actions, which ran on top of the first one.';
  if(!r.stable)return 'The plan was saved, but the retry used a new ID. The receiver could not spot the repeat and did the first action twice.';
  return !s.v&&c.b===1?'The plan finished, but this action is safe to repeat, so matching IDs add nothing. The question asks for no unneeded IDs.':'';
 },
 adapt:(s,c)=>c.b===2?'The new worker skipped the actions, so nothing was sent again and nothing happened twice.':'',
};
