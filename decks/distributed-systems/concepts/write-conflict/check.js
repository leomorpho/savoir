import {combine,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>combine({...figures[f],...c});
export const claims=[
 ['latest wins throws one change away, whatever was edited',
  run('latest').lost.length===1&&run('same',{merge:'latest'}).lost.length===1],
 ['with a clock ahead the later change is the one thrown away',run('latest').lost[0]===0&&run('latest',{skew:0}).lost[0]===1],
 ['keeping both loses nothing but asks about the whole cart',run('latest',{merge:'both'}).lost.length===0&&run('latest',{merge:'both'}).asks==='cart'],
 ['item by item combines different items without a question',!run('latest',{merge:'item'}).asks&&!run('latest',{merge:'item'}).lost.length],
 ['item by item still has a conflict when both change the same item',run('same').asks==='milk'&&!run('same').lost.length],
 ['keeping both carts leaves a choice even on the same item',run('same',{merge:'both'}).asks==='cart'&&!run('same',{merge:'both'}).lost.length],
];
