import {sim,figures,SHORT} from './model.js';
const L=['one','turns'],R=[0,1],U=['short','long'];
export const settings=s=>(s.lock==='line'?[s.line]:L).flatMap(line=>(s.lock==='reserved'?[s.reserved]:R).flatMap(reserved=>(s.lock==='burst'?[s.burst]:U).map(burst=>({line,reserved,burst}))));
const run=(f,c={})=>sim({...figures[f],...c});
export const claims=[
 ['in one line B waits behind the whole burst',!run('burst').soon&&run('burst').jobs.filter(j=>j.who==='A').every(j=>j.start<=run('burst').jobs.at(-1).start)],
 ['taking turns lets B go next',run('burst',{line:'turns'}).soon],
 ['with long jobs on every worker, turns do not help',!run('long').soon&&run('long').wait>=8],
 ['a worker kept for short jobs lets B start at once',run('long',{reserved:1}).wait===0],
 ['keeping a worker makes the long jobs take longer',run('long',{reserved:1}).done>run('long').done],
 ['keeping a worker does not change who goes next among short jobs',!run('burst',{reserved:1}).soon&&SHORT===2],
];
