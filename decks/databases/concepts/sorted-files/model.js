// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const files=c.merge===0?3:1,rewrite=c.merge===1?3:0,scattered=c.merge===2?9:0,ok=c.work===0?c.merge===0:c.merge>0;return {ok,message:c.work===0?['Writes stay cheap','Every batch is rewritten','Writes scatter over the disk'][c.merge]:['Lookups search three files','Lookups search one file','Lookups read one place'][c.merge],steps:[{text:c.merge===2?'9 scattered value writes':'Batch '+c.batch+': 3 sorted file writes',n:c.merge===2?9:3,bad:c.work===0&&c.merge===2},{text:rewrite+' blocks rewritten by merge',n:rewrite},{text:files+(files===1?' place':' places')+' a lookup may check',n:files,bad:c.work===1&&files>1}]}}
export const spec={"kind":"runs","controls": [{"key": "merge", "label": "Sorted-file merging", "values": ["lazy", "eager", "update in place"]}, {"key": "work", "label": "Workload", "values": ["write-heavy", "read-heavy"]}]};
export const tasks={fix:{make:r=>({task:"fix","merge": 0, "work": 1,batch:[2,4][Math.floor(r()*2)]}),q:()=>"Most of the work here is lookups. Keep sorted files, but make each lookup check fewer places.",solved:(s,c)=>c.merge===1&&c.work===1,answer:s=>({merge:1,work:1}),why:()=>"Merging produces one current run, so lookups check fewer files. It rewrites the surviving values.",real:"Merging produces one current run, so lookups check fewer files. It rewrites the surviving values."},compare:{make:r=>({task:"compare","merge": 0, "work": 0,batch:[2,4][Math.floor(r()*2)]}),q:()=>"Most of the work here is incoming writes. Show what eager merging costs: leave one run, but rewrite its surviving values.",solved:(s,c)=>c.merge===1&&c.work===0,answer:s=>({merge:1,work:0}),why:()=>"Eager merging reads the old runs and writes surviving A, B and C into a new run. Fewer lookup locations cost extra writing.",real:"Eager merging reads the old runs and writes surviving A, B and C into a new run. Fewer lookup locations cost extra writing."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Run writes and reads";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.merge===2?'Updating in place leaves one place to read, but it gives up sorted files and scatters 9 value writes over the disk.'
  :c.merge===0?(c.work===1?'Nothing was merged. With mostly reads, every lookup may still have to check three files.':'Nothing was merged, so a lookup may still check three files. This load was also mostly writes, not reads.')
  :'Eager merging did leave one file to check. But you tried it with mostly writes, where the extra rewriting is paid and few lookups gain.',
 compare:(s,c)=>c.merge===2?'Updating in place scatters 9 value writes over the disk. That is another cost, not the one of merging sorted files into one.'
  :c.merge===0?(c.work===0?'Nothing was merged, so nothing was written twice. Writes stayed cheap and three files are still there.':'Nothing was merged, so no value was rewritten and three files remain. This load was also mostly reads.')
  :'The merge did rewrite A, B and C, but you ran it with mostly reads. The question is what merging costs while many writes come in.',
};
