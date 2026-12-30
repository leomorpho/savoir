// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const blocks=c.job===0?(c.layout===1?1:6):(c.layout===0?1:6);return {ok:blocks===1,message:blocks+(blocks===1?' block touched':' blocks touched'),blocks,steps:[{text:c.layout?'One column per block':'One record per block',n:6},{text:c.job===0?'6 values down one column':'6 fields of record '+c.record,n:6},{text:blocks+(blocks===1?' block':' blocks')+' read or changed',n:blocks,bad:blocks>1}]}}
export const spec={"kind":"cells","controls": [{"key": "layout", "label": "Disk layout", "values": ["rows together", "columns together"]}, {"key": "job", "label": "Workload", "values": ["total one column", "change full record", "fetch full record"]}]};
export const tasks={fix:{make:r=>({task:"fix","layout": 0, "job": 0,record:[2,4][Math.floor(r()*2)]}),q:s=>s.record===2?'Total one field across all rows using the narrowest layout.':'Fetch all fields of one record using the narrowest layout.',solved:(s,c)=>c.job===(s.record===2?0:2)&&c.layout===(s.record===2?1:0),answer:s=>({job:s.record===2?0:2,layout:s.record===2?1:0}),why:s=>s.record===2?'Column layout reads only the needed column.':'Row layout holds every field of this record together.',real:"The same data uses six blocks in either layout. Switch between a total and a full-record operation to see how many blocks must be touched."},compare:{make:r=>({task:"compare","layout": 1, "job": 1,record:[2,4][Math.floor(r()*2)]}),q:s=>s.record===2?'Change one full record with one block access.':'Total one field across all rows with one block access.',solved:(s,c)=>c.job===(s.record===2?1:0)&&c.layout===(s.record===2?0:1),answer:s=>({job:s.record===2?1:0,layout:s.record===2?0:1}),why:s=>s.record===2?'A full-record change stays in one row block.':'A total uses the one column block and skips other fields.',real:"The same data uses six blocks in either layout. Switch between a total and a full-record operation to see how many blocks must be touched."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Run the workload";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);

// What went wrong with one wrong setup, for the box on the back.
const wants={fix:s=>s.record===2?0:2,compare:s=>s.record===2?1:0};
const jobs=['added up one field','changed one whole record','fetched one whole record'];
const asked=['a total of one field','a change to one whole record','a fetch of one whole record'];
function wrong(want,c){const fits=c.layout===(want===0?1:0),n=simulate(c).blocks;
 if(c.job!==want)return 'You '+jobs[c.job]+', but the question asks for '+asked[want]+'. '
  +(fits?'This layout already suits that job.':'With this layout, that job would touch 6 blocks.');
 return ['Each block holds a whole row, so the total read all '+n+' blocks and dragged five unwanted fields along with each value.',
  'Each field sits in its own column block, so changing this one record meant visiting all '+n+' blocks.',
  'Each field sits in its own column block, so fetching this one record read all '+n+' blocks to get one value from each.'][c.job];
}
export const miss={
 fix:(s,c)=>wrong(wants.fix(s),c),
 compare:(s,c)=>wrong(wants.compare(s),c),
};
