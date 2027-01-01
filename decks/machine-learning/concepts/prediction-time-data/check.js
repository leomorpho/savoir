import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['dispatch leaks at 10',test({}).later],
 ['dispatch is freshest at noon',test({time:12}).fresh],
 ['arrival comes next at noon',test({time:12,pick:'arrival'}).next],
 ['order was already available at 10',!test({pick:'order'}).later],
];
