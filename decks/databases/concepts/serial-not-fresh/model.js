// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const fresh=c.source!==0,whole=c.view===0;return {ok:fresh&&whole,message:!whole?'Mixed transfer: no serial order':fresh?'Whole transfer, up to date':'Whole transfer, stale',steps:[{text:'Transfer '+c.transfer+' finishes first',n:2},{text:c.source===0?'Copy still before transfer':c.source===1?'Latest server state':'Copy catches up first',n:2},{text:whole?(fresh?'Both balances after':'Both balances before'):'One before, one after',n:2,bad:!whole}]}}
export const spec={"kind":"order","controls": [{"key": "source", "label": "Read source", "values": ["lagging copy", "current server", "wait for copy"]}, {"key": "view", "label": "Report view", "values": ["whole snapshot", "mixed halves"]}]};
export const tasks={fix:{make:r=>({task:"fix","source": 0, "view": 0,transfer:[2,3][Math.floor(r()*2)]}),q:()=>"Read a whole transfer after it finished, directly from the current server.",solved:(s,c)=>c.source===1&&c.view===0,answer:s=>({"source": 1, "view": 0}),why:()=>"One whole current view satisfies both consistency and freshness. An old whole view can still fit a serial order.",real:"A transfer finishes before the report starts. Change where the report reads and whether its two balances share one view; compare stale, mixed, and current results."},compare:{make:r=>({task:"compare","source": 1, "view": 1,transfer:[2,3][Math.floor(r()*2)]}),q:()=>"Show a stale whole view that is legal under serializability alone.",solved:(s,c)=>c.source===0&&c.view===0,answer:s=>({source:0,view:0}),why:()=>"The real read comes after the write, but its old whole view can be explained by a serial order with the read first.",real:"The real read comes after the write, but its old whole view can be explained by a serial order with the read first."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Run the later read";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.view===1?(c.source===0?'The report mixed one balance from before the transfer with one from after it, and it was read from the copy, not the server.':'The report took one balance from before the transfer and one from after it, so the money does not add up.')
  :c.source===0?'The report is complete but old: the lagging copy had not received the transfer, so both balances are from before it.'
  :'The report is current and complete, but it waited for the copy. The question asks to read directly from the current server.',
 compare:(s,c)=>c.view===1?'Half of the transfer showed and half did not. No order of taking turns gives that, so it is not allowed under serializability.'
  :c.source===1?'The current server already had the transfer, so the report was up to date. Nothing stale was shown.'
  :'The reader waited until the copy caught up, so the report included the transfer. Nothing stale was shown.',
};
