import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((list,[key,,values])=>
 list.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const test=cfg=>run({...figures.demo,...cfg});
export const claims=[
 ['an f-string keeps no separate parts',!test({how:'str'}).parts],
 ['joining template parts unchanged still yields markup',test({how:'join'}).parts&&test({how:'join'}).markup],
 ['escaping the value part stops the markup',!test({how:'safe'}).markup],
];
