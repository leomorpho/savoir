import {sim,lends,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a loan creates money without touching savers',sim(figures.loan).total>100&&sim(figures.loan).saver===0],
 ['repayment destroys money',sim({...figures.loan,action:2}).total<100],
 ['more reserves alone do not lift either limit',!lends({add:0,missing:0})&&!lends({add:0,missing:1})],
];
