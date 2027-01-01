import {run,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const three=sample=>['none','mild','strong'].map(penalty=>run({sample,penalty}));
export const claims=[
 ['a stronger penalty shrinks the slope but not to zero',[0,1].every(s=>{const [a,b,c]=three(s).map(r=>r.line.slope);return a>b&&b>c&&c>0})],
 ['training miss grows with the penalty',[0,1].every(s=>{const [a,b,c]=three(s).map(r=>r.trainMiss);return a<b&&b<c})],
 ['a mild penalty misses new flowers least',[0,1].every(s=>{const [a,b,c]=three(s).map(r=>r.freshMiss);return b<a&&b<c})],
 ['a strong penalty misses new flowers most',[0,1].every(s=>{const [a,,c]=three(s).map(r=>r.freshMiss);return c>a})],
 ['only the strong penalty leaves the line almost flat',[0,1].every(s=>three(s).map(r=>r.line.slope<.1).join()==='false,false,true')],
 ['training and new rows are disjoint',[0,1].every(s=>{const r=run({sample:s,penalty:'none'});return r.fresh.every(p=>!r.train.some(q=>q[0]===p[0]))})],
];
