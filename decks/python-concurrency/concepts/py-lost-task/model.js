import {render,outcome,event} from '../python-board.js';
export function physics(c){const held=c.mode!==0,observed=c.mode===2||held&&c.policy!==0,joined=c.mode===2||held&&c.policy===2;
return {held,observed,joined,events:[event(0,0,3,held?'work':'may vanish',held?'wait':'fail'),event(0,3,4,'error','fail'),...(held?[event(1,0,4,'holds task'),event(1,4,5,observed?'reads error':'unread',observed?'done':'fail')]:[]),event(2,0,joined?5:1,joined?'await jobs':'request','wait'),event(2,joined?5:1,joined?6:2,'return')],summary:!held?'No strong owner; completion not guaranteed':joined?'Main waits; failure observed':observed?'Tracked and observed; main does not join':'Strong owner, unobserved failure'};}
export const tasks={server:{make:r=>({mode:0,policy:0,target:'server',variant:r()<.5?0:1}),q:s=>["The server stays alive. Return the request promptly, retain each background task and check its failure.", "This script will exit. Retain and observe the job, and wait before main returns."][s.variant],solved:(s,c)=>{const r=physics(c);return r.held&&r.observed&&(c.variant?r.joined:!r.joined)},answer:s=>[{"mode": 1, "policy": 1}, {"mode": 1, "policy": 2}][s.variant],why:s=>"A strong set controls lifetime. A callback retrieves failures. At script exit, ownership alone is insufficient: main must join the work.",real:"Maintain a set of background tasks. A completion callback should retrieve each outcome and remove the finished task, so ownership does not become a memory leak."},exit:{make:r=>({mode:0,policy:0,target:'exit',variant:r()<.5?0:1}),q:s=>["The script is exiting. Use a task group to own, join and observe the job.", "The server stays alive. Use a strong set and callback without waiting inside the request."][s.variant],solved:(s,c)=>{const r=physics(c);return c.variant?c.mode===1&&c.policy===1:c.mode===2},answer:s=>[{"mode": 2, "policy": 0}, {"mode": 1, "policy": 1}][s.variant],why:s=>"TaskGroup joins its children before leaving the block. A background server can instead retain jobs and inspect completion with callbacks.",real:"During shutdown, stop accepting new work and await the tasks you own. A strong reference alone does not delay event-loop shutdown."}};
export function simulate(c){const r=physics(c);return {...r,ok:c.target?tasks[c.target].solved(c,c):(r.held&&r.observed)}};
export const figures={trace:{mode:0,policy:0,variant:0}};
export const button='Run';
export const result=outcome;
export const board=render({controls:[["Task owner", "mode", ["None", "Strong set", "TaskGroup"]], ["Completion policy", "policy", ["Ignore", "Check callback", "Drain owned jobs"]]],lanes:["Background", "Owner", "Main"]},simulate);

// What went wrong with one wrong setup, for the box on the back.
const gone=c=>c.policy===2?'Nothing owned the job, so waiting for owned jobs waited for nothing. It could vanish halfway and its error was lost.'
 :c.policy===1?'Nothing kept the task, so there was no owned job to watch. It could vanish halfway and nobody would hear of its error.'
 :'Nothing kept a reference to the task, so it could vanish halfway. Nobody waited for it or looked for its error.';
// The server answers the request at once and keeps the job.
const server=c=>c.mode===0?gone(c)
 :c.mode===2?'The task group kept and checked the job, but made the request wait until the job ended. The request had to return at once.'
 :c.policy===0?'The set kept the task alive, but nobody looked at how it ended. A failure would go unread.'
 :'The task was kept and checked, but the request waited for the job to end. The request had to return at once.';
// The script ends: main must wait for the job.
const script=c=>c.mode===0?gone(c)
 :c.policy===0?'The set held the task, but nobody waited or checked. The script could exit with the job unfinished and its error unread.'
 :'The callback would read an error, but main did not wait. The script could exit while the job was still unfinished.';
export const miss={
 server:(s,c)=>s.variant?script(c):server(c),
 exit:(s,c)=>s.variant?server(c)
  :c.mode===1&&c.policy===2?'Waiting on the set does finish the job and read its error, but this case asks for a task group to own the job.'
  :script(c),
};
