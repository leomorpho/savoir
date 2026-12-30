// Pure mechanism first; shared drawing only renders these calculated states.
import {draw,outcome} from '../../queries.js';
export function simulate(c){const accurate=c.cause===0?c.stats!==0:c.stats===2,actual=c.case?8:6,estimate=accurate?actual:1,work=accurate?2:actual;return {ok:accurate,message:accurate?'Estimate fits, bulk join chosen':'Estimate low, repeated lookups',steps:[{text:'Estimate '+estimate+(estimate===1?' group':' groups'),n:estimate},{text:'Actual '+actual+' groups',n:actual},{text:accurate?'Bulk join scans once':'Lookup repeated per group',n:work,bad:!accurate}]}}
export const spec={"kind":"estimate","controls": [{"key": "stats", "label": "Statistics", "values": ["old summary", "fresh basic", "joint detail"]}, {"key": "index", "label": "Extra index", "values": ["absent", "present"]}]};
export const tasks={fix:{make:r=>({task:"fix","stats": 0, "index": 0,cause:0,case:Math.floor(r()*2)}),q:()=>"Fix the estimate as cheaply as possible, without adding an index. The data changed after a bulk import.",solved:(s,c)=>c.cause===0&&c.stats===1&&c.index===0,answer:s=>({stats:1,index:0}),why:()=>"Refreshing statistics catches changed data. A new index does not repair the row estimate.",real:"Compare estimated and actual groups before the join. Change statistics and add an index; observe whether the estimate chooses repeated lookups or one bulk join."},compare:{make:r=>({task:"compare","stats": 2, "index": 0,cause:Math.floor(r()*2),case:Math.floor(r()*2)}),q:()=>"Add an index yet reproduce the poor plan caused by an underestimated row count.",solved:(s,c)=>c.index===1&&!simulate(c).ok,answer:s=>({stats:s.cause===0?0:1,index:1}),why:()=>"An index does not fix the estimate. Old statistics miss changed data; basic separate statistics can miss correlated fields. The low estimate still selects repeated lookups.",real:"An index does not fix the estimate. Old statistics miss changed data; basic separate statistics can miss correlated fields. The low estimate still selects repeated lookups."}};
export const figures={main:{...tasks.fix.make(()=>0),task:undefined}};
export const button="Plan and run";
export const result=outcome;
export const board=(g,ui,s,o)=>draw(spec,c=>{const r=simulate(c);if(c.task){r.ok=tasks[c.task].solved(c,c);r.message=(r.ok?'Goal met: ':'Goal missed: ')+r.message}return r},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{const n=s.case?8:6;
  if(c.stats===0)return (c.index?'An index does not tell the planner the data changed. ':'The summary is still from before the import. ')+'It expects 1 group, gets '+n+' and repeats the lookup '+n+' times.';
  if(c.stats===2)return 'The estimate is now right, but joint detail is for linked fields. Here the data only changed, so a plain refresh is enough'+(c.index?', with no new index.':'.');
  return 'Refreshing the statistics did fix the estimate. But an index was added too, and the question asks to do it without one.'},
 compare:(s,c)=>{const n=s.case?8:6,bad=!simulate(c).ok;
  if(bad)return 'The poor plan did happen: 1 group expected, '+n+' found. But no index was added, and the question is whether an index would save it.';
  return (c.stats===2?'The joint detail':'The fresh summary')+' gave a right estimate of '+n+' groups, so one bulk join was chosen. The low estimate never happened'+(c.index?'.':', and no index was added.')},
};
