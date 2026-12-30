import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>simulate({...figures[f],...c});
export const claims=[
 ['only a new cancel action undoes the booking, even if its record is erased',
  run('flow',{a:0}).refunds===0&&run('flow',{a:2}).refunds===0&&run('flow',{a:1}).refunds===1],
 ['one cancel attempt can be lost, including during a crash',
  run('undo').lost&&run('undo').refunds===0&&run('undo',{mode:1,v:1}).refunds===0],
 ['retrying until confirmed repairs the booking, while blind repeats can double the refund',
  run('undo',{b:1}).refunds===1&&run('undo',{b:2}).refunds===2]
];
