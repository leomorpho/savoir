import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const run=(f,c)=>sim({...figures[f],...c});
export const claims=[
 ['halving still adds to the total each decade',run('halving',{level:'half'}).totals.every((v,i,a)=>!i||v>a[i-1])],
 ['reaching zero stops the total growing',run('halving',{level:'zero'}).totals[5]===run('halving',{level:'zero'}).totals[3]],
 ['starting later uses more of the budget',run('delay',{when:'later'}).total>run('delay').total],
];
