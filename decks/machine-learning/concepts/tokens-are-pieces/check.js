import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['lowercase makes two pieces',test({}).count===2],
 ['capitals make four',test({form:'caps'}).count===4],
 ['spaced letters make one per letter',test({form:'spaced'}).count===10],
 ['the other word also splits',test({word:'rasp'}).count===2]
];
