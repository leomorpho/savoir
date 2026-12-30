import {render,outcome,event} from '../python-board.js';
export function physics(c){const stopped=c.mode!==0,released=c.policy===1||c.policy===2&&c.mode!==2;
return {stopped,released,events:[event(0,0,2,'await','wait'),event(0,2,3,'cancel','fail'),event(0,3,5,stopped?'stopped':'next item',stopped?'done':'fail'),event(1,0,3,'held','wait'),event(1,3,5,released?'released':'leaked',released?'done':'fail'),event(2,0,2,'runs'),event(2,2,3,'cancel'),event(2,3,6,stopped?'cancel seen':'normal flow',stopped?'done':'fail')],summary:stopped&&released?'Cancelled; lock released':!stopped?'Cancel swallowed; worker continues':'Cancelled; lock leaked'};}
export const tasks={cleanup:{make:r=>({mode:0,policy:0,target:'cleanup',variant:r()<.5?0:1}),q:s=>["Stop and release the lock. This code catches CancelledError explicitly.", "Stop and release the lock. This code must not catch cancellation."][s.variant],solved:(s,c)=>{const r=physics(c);return r.stopped&&r.released&&c.mode===(c.variant?2:1)},answer:s=>[{"mode": 1, "policy": 2}, {"mode": 2, "policy": 1}][s.variant],why:s=>"A cancellation handler must raise again. Without a handler, finally still releases the lock before the exception propagates.",real:"Audit broad exception handlers around awaits. After cancellation cleanup, raise the cancellation again rather than returning an empty or default result."},finally:{make:r=>({mode:0,policy:0,target:'finally',variant:r()<.5?0:1}),q:s=>["Release during cancellation without catching its exception.", "Release inside the explicit cancellation handler, then preserve cancellation."][s.variant],solved:(s,c)=>{const r=physics(c);return r.stopped&&r.released&&(c.variant?c.mode===1&&c.policy===2:c.mode===2&&c.policy===1)},answer:s=>[{"mode": 2, "policy": 1}, {"mode": 1, "policy": 2}][s.variant],why:s=>"Code after the interrupted await is skipped. Cleanup belongs in finally or in a cancellation handler that raises again.",real:"Use finally or an async context manager for resource release. The caller should await the cancelled task before assuming cleanup has completed."}};
export function simulate(c){const r=physics(c);return {...r,ok:c.target?tasks[c.target].solved(c,c):(r.stopped&&r.released)}};
export const figures={trace:{mode:0,policy:0,variant:0}};
export const button='Run';
export const result=outcome;
export const board=render({controls:[["Cancel handling", "mode", ["Swallow", "Re-raise", "Do not catch"]], ["Release lock", "policy", ["After await", "Finally", "Cancel handler"]]],lanes:["Worker", "Lock", "Caller"]},simulate);

// What went wrong with one wrong setup, for the box on the back.
// want: 1 the code catches the cancel and raises it again, 2 it must not catch it.
function wrong(want,c){const free=physics(c).released;
 if(c.mode===0)return free?'The lock was freed, but the worker swallowed the cancel and went on with the next item. It never stopped.'
  :'The worker swallowed the cancel and went on, and the release after the await was skipped. It kept running with the lock held.';
 if(want===1){
  if(c.mode===1)return free?'It freed the lock and stopped, but the release sat in a finally block. This case asks for it inside the cancel handler.'
   :'The cancel was raised again, but the release after the await was skipped. The worker stopped with the lock still held.';
  return free?'It stopped and freed the lock, but without catching anything. This case is about code that catches the cancel and raises it again.'
   :c.policy===2?'Nothing catches the cancel here, so there is no cancel handler to run. The worker stopped with the lock still held.'
   :'Nothing caught the cancel, and it jumped over the release after the await. The worker stopped with the lock still held.';
 }
 if(c.mode===1)return free?'It stopped and freed the lock, but it caught the cancel and raised it again. This case says the code must not catch it.'
  :'The code caught the cancel, which this case rules out, and the release after the await was skipped. The lock stayed held.';
 return c.policy===0?'The cancel passed through as it should, but it also jumped over the release after the await. The lock stayed held.'
  :'Nothing is caught here, so a release inside a cancel handler never runs. The worker stopped with the lock still held.';
}
export const miss={
 cleanup:(s,c)=>wrong(s.variant?2:1,c),
 finally:(s,c)=>wrong(s.variant?1:2,c),
};
