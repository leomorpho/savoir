import {month,stayed,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['part of the payment repays the loan',month({}).repay>0],
 ['a short stay spreads fees over little time',!stayed(figures.stay).buy],
 ['a long stay helps with fees',stayed({...figures.stay,stay:20}).buy],
];
