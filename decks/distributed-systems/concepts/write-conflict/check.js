import {combine,figures} from './model.js';
const merges=['latest','both','item'],bools=[false,true],skews=[-1,0,1];
export const settings=()=>merges.flatMap(merge=>bools.flatMap(same=>skews.map(skew=>({merge,same,skew}))));
const run=(f,c)=>combine({...figures[f],...c});
export const claims=[
 ['latest wins throws one change away, whatever was edited',bools.every(same=>run('latest',{same}).lost.length===1)],
 ['with a clock ahead the later change is the one thrown away',run('latest').lost[0]===0&&run('latest',{skew:0}).lost[0]===1],
 ['keeping both loses nothing but asks about the whole cart',run('latest',{merge:'both'}).lost.length===0&&run('latest',{merge:'both'}).asks==='cart'],
 ['item by item combines different items without a question',!run('latest',{merge:'item'}).asks&&!run('latest',{merge:'item'}).lost.length],
 ['item by item still has a conflict when both change the same item',run('same').asks==='milk'&&!run('same').lost.length],
];
