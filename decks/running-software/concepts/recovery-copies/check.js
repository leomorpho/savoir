import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(copy,event)=>sim({copy,event});
export const claims=[
 ['a replica repeats a delete, a backup taken before it does not',run('replica','delete').back===0&&run('backup','delete').old],
 ['a replica survives a destroyed machine with every order',run('replica','dies').all&&!run('backup','dies').all],
 ['without its key a backup is useless',run('backup','dieskey').back===0&&run('backup','dies').old],
];
