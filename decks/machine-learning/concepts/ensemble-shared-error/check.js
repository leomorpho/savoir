import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['three models still miss the shared case',test({}).wrong===1],
 ['nine models still miss it',test({pick:'nine'}).wrong===1],
 ['one model has more mistakes than three',test({pick:'one'}).wrong>test({}).wrong],
 ['new data clears the shared column',test({pick:'data'}).wrong===0]
];
