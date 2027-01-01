import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((list,[key,,values])=>
 list.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const test=cfg=>run({...figures.demo,...cfg});
export const claims=[
['a strong reference keeps the target live',test({other:'alias'}).live],
 ['a neighbor keeps storage without the target',!test({}).live&&!test({}).returned],
 ['an empty page goes back here',test({other:'none'}).returned],
];
