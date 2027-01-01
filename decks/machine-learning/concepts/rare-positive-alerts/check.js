import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['one real alert loses to three false ones',test({}).majority<0&&test({}).total===4],
 ['three faults make half the alerts real',test({pick:'mid'}).majority===0],
 ['five faults beat the same three false alerts',test({pick:'high'}).majority>0&&test({pick:'high'}).falseAlarms===3],
];
