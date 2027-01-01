import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const test=c=>run({...figures.demo,...c});
export const claims=[
['without tags both orders match',test({}).same],
 ['with tags they differ',!test({pick:'on'}).same],
 ['sharper weights still match',test({pick:'sharp'}).same]
];
