import {render,outcome,event} from '../python-board.js';
export function physics(c){const active=c.policy!==2,cancel=c.mode===2&&active,joined=c.mode!==0||!active,early=c.mode===0&&active;
const end=!active?1:cancel&&c.policy===0?3:5,callerEnd=Math.max(2,end);
return {joined,cancel,early,events:[event(0,0,2,'work'),event(0,2,3,'error','fail'),event(1,0,!active?1:2,!active?'done':'work'),...(active?[event(1,2,end,cancel?(c.policy===0?'cleanup':'ignores stop'):'continues',c.policy===1&&cancel?'fail':'wait'),event(1,end,end+.7,'ended')]:[]),event(2,0,early?2:callerEnd,'await','wait'),event(2,early?2:callerEnd,early?3:callerEnd+.7,c.mode===1?'outcomes':'raises',c.mode===1?'done':'fail')],summary:early?'Caller raises while sibling runs':c.mode===1?'All outcomes collected':'Failure raised after children end'};}
export const tasks={stop:{make:r=>({mode:0,policy:0,target:'stop',variant:r()<.5?0:1}),q:s=>["One child fails; its cooperative sibling must be cancelled and joined before the failure reaches the caller.", "Jobs are independent. Wait for their outcomes without cancelling the active sibling."][s.variant],solved:(s,c)=>{const r=physics(c);return c.variant?c.mode===1&&c.policy!==2:c.mode===2&&c.policy===0},answer:s=>[{"mode": 2, "policy": 0}, {"mode": 1, "policy": 0}][s.variant],why:s=>"TaskGroup cancels and joins siblings. Collecting gather outcomes lets independent siblings finish without cancellation.",real:"Put mutually dependent child work in one task scope. Delete shared temporary resources only after that scope has finished joining its children."},collect:{make:r=>({mode:0,policy:0,target:'collect',variant:r()<.5?0:1}),q:s=>["The active sibling must keep running; collect every outcome before the caller resumes.", "The cooperative sibling is useless after failure; stop and join it before resuming."][s.variant],solved:(s,c)=>{const r=physics(c);return c.variant?c.mode===2&&c.policy===0:c.mode===1&&c.policy!==2},answer:s=>[{"mode": 1, "policy": 0}, {"mode": 2, "policy": 0}][s.variant],why:s=>"The first error and the end of sibling work are different moments. Choose the scope according to whether remaining results still matter.",real:"For independent batch work, collect every outcome and inspect failures explicitly. Do not treat the first reported exception as proof that the batch stopped."}};
export function simulate(c){const r=physics(c);return {...r,ok:c.target?tasks[c.target].solved(c,c):(r.joined)}};
export const figures={trace:{mode:0,policy:0,variant:0}};
export const button='Run';
export const result=outcome;
export const board=render({controls:[["Child scope", "mode", ["gather default", "Collect errors", "TaskGroup"]], ["Sibling behavior", "policy", ["Cooperative", "Swallows cancel", "Already done"]]],lanes:["Child A", "Child B", "Caller"]},simulate);

// What went wrong with one wrong setup, for the box on the back.
// The sibling is useless and must be stopped and waited for.
const stopIt=c=>{
 if(c.policy===2)return c.mode===2?'The sibling had already finished, so the group had nothing to cancel. The case is about a sibling that is still at work.'
  :'The sibling had already finished, so nothing was there to stop. This way of grouping would not cancel a working one either.';
 if(c.mode===0)return 'The error reached the caller at once while the sibling kept running. Nobody told it to stop and nobody waited for it.';
 if(c.mode===1)return 'The caller got every outcome, but nothing cancelled the sibling. It did its useless work to the very end.';
 return 'The group asked the sibling to stop, but it swallowed the request and ran to the end. The caller had to wait for all that work.';
};
// The sibling matters and must be left to finish.
const keepIt=c=>{
 if(c.policy===2)return 'The sibling had already finished, so there was no running work to wait for or leave alone. The case needs one still at work.';
 if(c.mode===0)return 'The error reached the caller at once while the sibling was still running. Its outcome was never collected.';
 return c.policy===1?'The group told the sibling to cancel. It only went on because it ignored that request, and this job must not be cancelled at all.'
  :'The group cancelled the sibling as soon as the other child failed. Its result was lost, but this job had to be left to finish.';
};
export const miss={
 stop:(s,c)=>s.variant?keepIt(c):stopIt(c),
 collect:(s,c)=>s.variant?stopIt(c):keepIt(c),
};
