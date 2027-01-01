import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['the middle model wins on five correct answers',test({}).winner===1&&test({}).total===5],
 ['a fresh set here gives three correct answers',test({report:'b'}).total===3],
 ['the choice of set matters, not its name',test({used:'b',report:'b'}).reused&&!test({used:'b'}).reused],
];
