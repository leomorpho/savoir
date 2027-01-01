import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['a small step creeps on a gentle curve',!test({step:'small'}).reaches],
 ['a medium step arrives on a gentle curve',test({step:'mid'}).reaches],
 ['a large step grows the loss',test({step:'big'}).grows],
 ['on a steep curve only the small step arrives',test({curve:'steep',step:'small'}).reaches&&test({curve:'steep',step:'mid'}).grows]
];
