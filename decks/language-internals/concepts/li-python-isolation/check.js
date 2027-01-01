import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((list,[key,,values])=>
 list.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const test=cfg=>run({...figures.demo,...cfg});
export const claims=[
 ['locking each call alone lets both store one key',test({}).double],
 ['one lock over check and store prevents that',!test({scope:'whole'}).double],
 ['different keys cannot overwrite each other',!test({key:'different'}).double],
];
