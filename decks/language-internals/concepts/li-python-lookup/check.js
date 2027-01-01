import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((list,[key,,values])=>
 list.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const test=cfg=>run({...figures.demo,...cfg});
export const claims=[
['the property overrides an instance entry',test({kind:'property'}).hidden],
 ['the cached property uses an instance entry',test({}).stored],
 ['with no entry both getters run',['property','cached'].every(kind=>test({kind,entry:false}).computed)],
];
