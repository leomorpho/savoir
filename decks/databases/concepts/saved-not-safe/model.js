// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const survived=c.confirm===1||c.failure===0;return {ok:survived&&c.confirm!==2,message:c.confirm===2?'Ordering unsafe':survived?'Confirmed record survives':'Confirmed record lost',steps:[{text:'Record '+c.record+' accepted in memory',n:1},{text:c.confirm===1?'Log reaches lasting disk':c.confirm===2?'No flush ordering':'Confirmation before flush',n:c.confirm===1?1:0},{text:c.failure?'Power removes memory':'Only program stops',n:survived?1:0,bad:!survived||c.confirm===2}]}}
export const spec={"kind":"durable","controls": [{"key": "confirm", "label": "Confirmation", "values": ["after write call", "after log flush", "disable flushes"]}, {"key": "failure", "label": "Failure", "values": ["program crash", "power cut"]}]};
export const tasks={fix:{make:r=>({task:"fix","confirm": 0, "failure": 1,record:[3,5][Math.floor(r()*2)]}),q:()=>"Make a confirmed record survive a power cut with safe write ordering.",solved:(s,c)=>c.confirm===1&&c.failure===1,answer:s=>({"confirm": 1, "failure": 1}),why:()=>"Wait for a real log flush. A successful write into memory does not protect against power loss.",real:"Follow a record from the accepted write to the log flush and the failure. Change when confirmation happens and which layer fails."},compare:{make:r=>({task:"compare","confirm": 1, "failure": 0,record:[3,5][Math.floor(r()*2)]}),q:()=>"Confirm before flushing, then demonstrate loss of the confirmed record on power failure.",solved:(s,c)=>c.confirm!==1&&c.failure===1,answer:s=>({confirm:0,failure:1}),why:()=>"Early confirmation leaves the record in volatile memory. A power cut destroys it before the flush.",real:"Early confirmation leaves the record in volatile memory. A power cut destroys it before the flush."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Write, then fail";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.confirm===2?(c.failure?'With flushes turned off, nothing made sure the log reached the disk. The power cut lost a record that was confirmed.'
    :'Only the program stopped, so the record stayed in memory. With flushes turned off, a power cut could still lose it.')
  :c.confirm===0?(c.failure?'The database said "saved" after the write call, while the record was only in memory. The power cut erased it.'
    :'The record survived a program crash because the machine kept its memory. It was confirmed too early to survive a power cut.')
  :'Waiting for the log flush is right, but only the program crashed. You have not shown that the record survives a power cut.',
 compare:(s,c)=>c.confirm===2?'Only the program stopped, so the record stayed in memory and survived. Losing it needs the power to go.'
  :c.confirm===1?(c.failure?'The database waited for the log to reach the disk before saying "saved". The record survived the power cut.'
    :'The record was already on disk before the confirmation, and only the program stopped. Nothing was lost.')
  :'Only the program stopped, so the machine still held the record in memory and it survived. Losing it needs the power to go.',
};
