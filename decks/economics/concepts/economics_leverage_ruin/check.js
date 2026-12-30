import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=(debt,more)=>sim({...figures.squeeze,debt,...more});
export const claims=[
 ['with most of it borrowed the dip forces a sale',!!run(75).sold],
 ['the same price path leaves a cash buyer holding the asset',!run(0).sold&&run(0).end===110],
 ['a sale can raise less than the loan when the price jumps',run(75,{gap:true}).owes>0],
];
