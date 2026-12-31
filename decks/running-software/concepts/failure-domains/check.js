import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(add,fail)=>sim({add,fail}).served;
export const claims=[
 ['more copies do not help when the shared login fails',!run('copies','login')&&!run('zone','login')&&run('login','login')],
 ['only copies in another zone survive a zone failure',run('zone','zone')&&!run('copies','zone')&&!run('login','zone')],
 ['one crashed copy is covered by any of them',['copies','zone','login'].every(add=>run(add,'one'))],
];
