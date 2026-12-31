import {writes,paths,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const both=fn=>['A','B'].every(first=>fn(first,writes({mode:'split',first}),writes({mode:'atomic',first})));
export const claims=[
 ['a split permits two reads of 1',both((_,s)=>s.secondRead.length===1&&s.before.length===1)],
 ['the first writer loses its addition',both((w,s)=>s.lost===w&&s.end.length===2)],
 ['one action forces the second reader to see 2',both((_,s,a)=>a.secondRead.length===2&&a.end.length===3&&!a.lost)],
 ['the split model opens six orders, four of them losing an addition',paths('split').length===6&&paths('split').filter(p=>p.lost).length===4],
 ['one action leaves two orders and no loss',paths('atomic').length===2&&paths('atomic').every(p=>!p.lost)],
];
