import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((list,[key,,values])=>
 list.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const test=cfg=>run({...figures.demo,...cfg});
export const claims=[
['a sibling can follow A',test({}).route.join()==='A,B,Root'],
 ['reversing the mixins reverses their calls',test({first:'B'}).route.join()==='B,A,Root'],
 ['direct calls bypass the sibling',test({call:'root'}).route.join()==='A,Root'],
];
