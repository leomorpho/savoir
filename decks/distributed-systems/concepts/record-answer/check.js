import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>simulate({...figures.flow,...c});
export const claims=[
 ['only saving the answer keeps the original plan',!run({a:0}).recorded&&!run({a:2}).recorded&&run({a:1}).recorded],
 ['the lesson isolates the plan because the first action is safe to repeat',settings(figures.flow).every(c=>run(c).stable&&run(c).exec)],
 ['saving the plan still allows a repeat to take effect with a new ID',!run({a:1,b:0,mode:1}).stable&&run({a:1,b:1,mode:1}).stable]
];
