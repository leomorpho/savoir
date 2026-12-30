import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>simulate({...figures[f],...c});
export const claims=[
 ['without a check the worker keeps going',!run('flow').noticed&&!run('flow').killed],
 ['only checking stops the worker but leaves the lock held',run('flow',{b:2}).noticed&&run('flow',{b:2}).resources>0],
 ['a check with cleanup stops the worker and frees the lock',
  run('flow',{b:1}).noticed&&run('flow',{b:1}).clean&&run('flow',{b:1}).resources===0],
 ['a forced stop prevents configured cleanup and leaves the lock held',
  run('stop',{a:1}).killed&&!run('stop',{a:1}).clean&&run('stop',{a:1}).resources>0]
];
