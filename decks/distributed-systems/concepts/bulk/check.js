import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>sim({...figures.pool,...c});
export const claims=[
 ['with one shared pool a hanging service takes every worker and the others fail',run({}).lost.length===2&&run({}).stuck===6],
 ['its own pool limits a hanging service to that pool',run({own:0}).lost.length===0&&run({own:0}).stuck===2],
 ['isolating what matters keeps it up whichever other service hangs',[1,2].every(hang=>!run({own:0,hang}).lost.includes(0))],
 ['without a timeout a stuck worker is never freed, even after the service is back',!run({own:0}).back],
 ['a timeout frees the workers, so the service comes back',run({own:0,timeout:true}).back],
 ['a timeout alone does not save the other features',run({timeout:true}).lost.length>0],
];
