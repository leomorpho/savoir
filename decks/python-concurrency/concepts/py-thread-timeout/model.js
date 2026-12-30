import {render,outcome,event} from '../python-board.js';
export function physics(c){const running=c.mode!==2,ends=c.mode===0&&c.policy===1||c.mode===1&&c.policy===2||!running;
return {ends,running,events:[event(0,0,2,'await','wait'),event(0,2,3,'timeout','fail'),...(running?[event(1,0,ends?3:6,c.mode===0?'network':'rows','wait'),...(ends?[event(1,3,4,'returns')]:[]),event(2,0,ends?3:6,'occupied','wait'),...(ends?[event(2,3,5,'free')]:[])]:[event(1,0,2,'queued','wait'),event(1,2,4,ends?'removed':'still queued',ends?'done':'wait')])],summary:ends?'Underlying work ends or never starts':'Caller left; worker and slot still busy'};}
export const tasks={network:{make:r=>({mode:0,policy:0,target:'network',variant:r()<.5?0:1}),q:s=>["A network call is already running. Make the blocking call end and free its pool slot.", "Your row loop is already running. Make it stop itself when the caller times out."][s.variant],solved:(s,c)=>{const r=physics(c);return r.ends&&c.mode===(c.variant?1:0)},answer:s=>[{"mode": 0, "policy": 1}, {"mode": 1, "policy": 2}][s.variant],why:s=>"Running network calls need an internal client deadline. Your own loop can check a shared stop flag; the outer timeout stops only waiting.",real:"Give blocking network clients their own deadlines. Monitor pool occupancy after caller timeouts; abandoned waits can leave every thread busy."},loop:{make:r=>({mode:0,policy:0,target:'loop',variant:r()<.5?0:1}),q:s=>["Your row loop is running. Stop it cooperatively after the caller gives up.", "The job is still queued and has not started. Make sure it never takes a pool slot, adding nothing to the job's own code."][s.variant],solved:(s,c)=>{const r=physics(c);return r.ends&&c.mode===(c.variant?2:1)&&(c.mode!==2||c.policy===0)},answer:s=>[{"mode": 1, "policy": 2}, {"mode": 2, "policy": 0}][s.variant],why:s=>"A running thread must return from its own code. A queued job can instead be cancelled before a thread begins it.",real:"For your own loops, pass a shared stop event and check it between bounded chunks. Document the maximum time between checks."}};
export function simulate(c){const r=physics(c);return {...r,ok:c.target?tasks[c.target].solved(c,c):(r.ends)}};
export const figures={trace:{mode:0,policy:0,variant:0}};
export const button='Run';
export const result=outcome;
export const board=render({controls:[["Work", "mode", ["Network call", "Row loop", "Queued job"]], ["Stop via", "policy", ["Caller only", "Call deadline", "Stop flag"]]],lanes:["Caller", "Worker", "Pool slot"]},simulate);

// What went wrong with one wrong setup, for the box on the back.
const kinds=['a network call that is already running','a row loop that is already running','a job still waiting in the queue'];
function wrong(want,c){
 if(c.mode!==want){const ends=physics(c).ends;
  return (c.mode===2?'The queued job was removed before it started'
   :!ends?'The thread ran on and kept its pool slot':c.mode===0?'The network call ended at its deadline':'The loop saw the flag and returned')
   +', but this case is about '+kinds[want]+'.';
 }
 if(want===0)return c.policy===0?'Only the caller gave up. The thread stayed stuck in the network call and kept its pool slot.'
  :'A stop flag works only when code checks it. The thread was stuck inside the network call, so it ran on and kept its slot.';
 if(want===1)return c.policy===0?'Only the caller gave up. Nothing told the loop to stop, so the thread worked on through the rows and kept its slot.'
  :'A time limit on one network call does not end your own loop over rows. The thread kept working and kept its slot.';
 return c.policy===1?'The queued job was dropped when the caller gave up. You also put a deadline inside the job, and this case asks to add nothing to it.'
  :'The queued job was dropped when the caller gave up. You also added a stop flag to the job, which had no use: this case adds nothing to it.';
}
export const miss={
 network:(s,c)=>wrong(s.variant?1:0,c),
 loop:(s,c)=>wrong(s.variant?2:1,c),
};
