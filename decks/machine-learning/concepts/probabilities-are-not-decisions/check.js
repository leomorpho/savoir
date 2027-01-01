import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['a dear miss makes opening cheaper',test({}).cheaper==='open'],
 ['a cheap miss makes shipping cheaper',test({cost:2}).cheaper==='ship']
];
