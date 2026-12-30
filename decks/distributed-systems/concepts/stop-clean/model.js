import {C} from '../../../../cards/stage.js';
import {steps,options,place,shown} from '../../../../cards/steps.js';
import {padlock,flag} from '../../../../cards/parts.js';
export function simulate(c){const noticed=c.a===0&&c.b>0,clean=noticed&&c.b===1,killed=c.a===1,owns=c.mode===1||!!c.v,resources=owns&&!clean?2:0;
 const note=killed?(owns?'Killed, lock left behind':'Killed with nothing to clean'):!noticed?(owns?'Kept running, lock still held':'Kept running')
  :!owns?(c.b===1?'Cleanup was not needed':'Stopped with nothing to clean'):!clean?'Stopped, but lock left behind':c.mode===1?'Cleaned up: no failure reproduced':'Stopped and cleaned up';
 return {noticed,clean,killed,owns,resources,note}}
export const tasks={
 repair:{
  make:r=>({task:'repair',mode:0,v:Math.floor(r()*2),a:0,b:0,show:['a','b']}),
  q:s=>'An outside call is already on its way. Have the worker notice a stop request and skip later steps. '+(s.v?'It holds a lock. Free it before stopping.':'It holds no lock, so use a check without cleanup.'),
  solved(s,c){const r=simulate({...c,mode:s.mode,v:s.v});return r.noticed&&(r.owns?r.clean:c.b===2)},
  answer:s=>({a:0,b:s.v?1:2}),
  why:s=>'<kbd>Ask to stop</kbd> lets the worker see the request between steps. '+(s.v?'It needs <kbd>Check, clean up</kbd> to free the lock before it stops.':'<kbd>Only check</kbd> is enough because there is no lock to free.'),
  real:'Check for stop requests between steps and free anything the worker still holds. An outside call already sent may finish.'
 },
 adapt:{
  make:r=>{const v=Math.floor(r()*2);return {task:'adapt',mode:1,v,a:v?2:0,b:1,show:['a']}},
  q:()=>'The worker holds a lock and has cleanup ready. Stop it before that code can run. What happens to the lock and the call it already sent?',
  solved(s,c){const r=simulate({...c,b:s.b,mode:s.mode,v:s.v});return r.killed&&!r.clean&&r.resources>0},
  answer:()=>({a:1}),
  why:()=>'<kbd>Kill it</kbd> ends the worker even though it was set up to clean up. The lock stays held, and the other service can still finish the call.',
  real:'A worker can only clean up while it is running. Plan how to recover locks or work it leaves behind if it dies.'
 }
};
export const figures={
 flow:{a:0,b:0,v:1,mode:0,show:['b']},
 stop:{a:0,b:1,v:1,mode:0,show:['a']}
};
export const button='Run';
export const settings=s=>shown([
 options('a','How you stop it',['Ask to stop','Kill it','Ignore request']),options('b','Between steps',['No check','Check, clean up','Only check'])
],s);
export function timeline(g,c){
 if(c.task==='adapt')c={...c,b:1};
 const r=simulate(c),{owns}=r,X=[-3.2,-.8,1.6,4],LZ=.4,OZ=-3.2;
 const tiles=X.map((x,i)=>{g.label('Step '+(i+1),x,0,LZ+1.6);return g.slab(x,LZ,2.1,1.5,C.mist)}),you=g.person(X[0]-.35,LZ,C.blue);
 g.link([-1.8,OZ],[3,OZ],C.steel,.24);g.rack(3.8,OZ,C.purple,{n:1});g.label('Outside service',3.4,0,-1.7);
 const call=g.ball(-1.8,.6,OZ,C.sky,.34);let lock=null;const held=g.label(owns?'Lock is held':'',-3.4,0,-5.3);if(owns)lock=padlock(g,-3.4,.1,OZ,C.gold);
 if(c.b)for(let i=1;i<4;i++)g.slab((X[i-1]+X[i])/2,LZ,.12,1.9,C.blue,.5);
 const events=[
  a=>{tiles[0].m.color.set(C.green);place(g,call,.6,.6,OZ,a);return 'The worker does step 1 and sends a call to an outside service.'},
  ()=>{flag(g,X[0]+.55,LZ,C.red,.2);return c.a!==1?'A request to stop arrives.':c.task==='adapt'&&!c.v?'The host crashes, killing the worker.':'The process is killed.'}];
 if(r.killed)events.push(()=>{you.rotation.z=1.4;you.position.y=.5;you.m.color.set(C.mute);tiles.slice(1).forEach(t=>t.m.color.set(C.off));return c.b===1?'The worker ends at once. Its cleanup code never runs.':'The worker ends at once and skips the later steps.'});
 else if(r.noticed)events.push(()=>{tiles.slice(1).forEach(t=>t.m.color.set(C.off));return 'Before step 2 it checks, sees the request and stops.'});
 else events.push(a=>{place(g,you,X[3]-.35,.1,LZ,a);tiles.slice(1).forEach(t=>t.m.color.set(C.red));return c.a===2?'It pays no attention and does every step.':'It never checks, so it does every step.'});
 if(r.clean&&owns)events.push(()=>{lock.m.color.set(C.green);held.set('Lock is free');return 'Then it cleans up and gives the lock back.'});
 events.push(a=>{place(g,call,2,.6,OZ,a);call.m.color.set(C.green);return 'The outside call finishes all the same. Stopping cannot take it back.'});
 const stopped=r.noticed||r.killed,good=stopped&&!r.resources;
 events.push(()=>{
  if(r.resources)lock.m.color.set(C.red);
  if(!stopped)return 'The worker kept going after the stop request.';
  if(r.resources)return 'It stopped, but the lock stayed held and blocks others.';
  if(owns)return 'It stopped and freed the lock.';
  if(r.killed)return 'The worker was killed. It never acted on a stop request.';
  if(c.task==='repair'&&c.b===1)return 'It stopped. There was no lock to clean up.';
  return 'It stopped at the check, with no lock to free.';
 });
 const first=c.task==='repair'?(owns?'The worker holds a lock.':'The worker has no lock to free.')+' Can it stop after the first step?'
  :c.task==='adapt'?'The worker has cleanup ready. Can it stop before that code runs?'
  :c.show.includes('b')?'The worker holds a lock and is asked to stop after step 1. Will it check and free the lock?'
   :'The worker holds a lock and has cleanup set up. Which ways of stopping give it time to run that code?';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):good,first,events,1250);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 repair:(s,c)=>{
  const r=simulate({...c,mode:s.mode,v:s.v});
  if(c.a===1)return r.owns?'Killing it ended the worker at once. It never saw the request and never freed its lock, which now blocks others.':'';
  if(c.a===2)return 'The worker ignored the stop request, so it went on and did every later step.';
  if(!r.noticed)return 'The worker was asked to stop but never looked between steps, so it did every later step.';
  return !r.owns&&c.b===1?'It stopped, but you added cleanup for a lock it does not hold. A check alone is all this job needs.':'';
 },
 adapt:(s,c)=>c.a===0?'Asked to stop, the worker checked, ran its cleanup and freed the lock. It had to be ended before that code could run.'
  :'The request was ignored, so the worker ran on and was never stopped. The question asks to end it before cleanup runs.',
};
