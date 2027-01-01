import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['the common claim wins greedy',!test({}).truth],
 ['the true claim wins when written more',test({text:'fact'}).truth],
 ['only checking is verified',test({pick:'check'}).checked&&!test({pick:'draw'}).checked]
];
