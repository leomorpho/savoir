import {render,outcome,event} from '../python-board.js';
export function physics(c){const done=c.policy===1&&c.mode!==0,overlap=done&&c.mode===2;
const events=c.mode===0?[event(2,0,1,'return')]:c.policy===1?[event(0,0,2,'wait','wait'),event(0,2,2.7,'done'),event(1,c.mode===2?0:2.7,c.mode===2?2:4.7,'wait','wait'),event(1,c.mode===2?2:4.7,c.mode===2?2.7:5.4,'done'),event(2,0,c.mode===2?2.7:5.4,'await','wait')]:[event(2,0,1,c.policy===0?'return':'yield'),...(c.mode===2?[event(0,1,5,'unfinished','wait'),event(1,1,5,'unfinished','wait')]:[])];
return {done,overlap,events,summary:done?(overlap?'Both complete with overlapping waits':'Both complete in sequence'):'Caller has not collected both results'};}
export const tasks={overlap:{make:r=>({mode:0,policy:0,target:'overlap',variant:r()<.5?0:1}),q:s=>["Both downloads must finish with overlapping waits.", "Downloads must finish in sequence; the API forbids scheduling tasks."][s.variant],solved:(s,c)=>{const r=physics(c);return r.done&&(c.variant?r.overlap===false:r.overlap)},answer:s=>[{"mode": 2, "policy": 1}, {"mode": 1, "policy": 1}][s.variant],why:s=>"Scheduling both lets both waits overlap. Holding coroutines and awaiting in turn runs them sequentially.",real:"Before waiting for the first independent request, schedule every request that should overlap. Keep task handles so you can collect failures."},serial:{make:r=>({mode:0,policy:0,target:'serial',variant:r()<.5?0:1}),q:s=>["The two coroutines have not been started. Finish them without scheduling tasks.", "Both coroutines were scheduled as tasks. Finish them while preserving overlap."][s.variant],solved:(s,c)=>{const r=physics(c);return r.done&&(c.variant?r.overlap:!r.overlap)},answer:s=>[{"mode": 1, "policy": 1}, {"mode": 2, "policy": 1}][s.variant],why:s=>"Awaiting collects results. Whether the waits overlap depends on whether both jobs were scheduled before the caller waited.",real:"When B needs A\u2019s result, await A before creating B. A stored coroutine is not a background job."}};
export function simulate(c){const r=physics(c);return {...r,ok:c.target?tasks[c.target].solved(c,c):(r.done)}};
export const figures={trace:{mode:0,policy:0,variant:0}};
export const button='Run';
export const result=outcome;
export const board=render({controls:[["Start", "mode", ["Discard calls", "Keep coroutines", "Schedule tasks"]], ["Finish caller", "policy", ["Return", "Await both", "Yield only"]]],lanes:["Job A", "Job B", "Caller"]},simulate);

// What went wrong with one wrong setup, for the box on the back.
function wrong(c){
 if(c.mode===0)return c.policy===1?'The calls were thrown away, so there was nothing left to wait for. Neither download ran a single line.'
  :'The calls were thrown away, so neither download ever ran a single line. The caller went on with no results.';
 if(c.mode===1){
  if(c.policy===0)return 'The coroutines were kept but never awaited, so neither download even started. The caller left with no results.';
  if(c.policy===2)return 'Pausing once does not start a stored coroutine, because nothing scheduled it. Neither download ran.';
  return 'Both finished, but each one started only when awaited. The second wait began after the first ended, so nothing overlapped.';
 }
 if(c.policy===0)return 'Both were scheduled, but the caller returned without waiting. Neither download was seen to finish and no result was collected.';
 if(c.policy===2)return 'The caller paused only once, which lets the downloads begin but not end. It went on without their results.';
 return 'Both finished, but you made them into tasks, which this case rules out. Their waits overlapped as a result.';
}
export const miss={
 overlap:(s,c)=>wrong(c),
 serial:(s,c)=>wrong(c),
};
