import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((list,[key,,values])=>
 list.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const test=cfg=>run({...figures.demo,...cfg});
export const claims=[
 ['isinstance passes a send() that takes no argument',test({}).passes&&test({}).crash],
 ['a signature check refuses it first',!test({check:'shape'}).passes],
 ['a matching method runs',test({obj:'text'}).runs],
 ['a missing member fails isinstance',!test({obj:'other'}).passes],
];
