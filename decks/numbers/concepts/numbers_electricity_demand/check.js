import {grid,estimate,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['clustered demand overloads one line',grid(figures.town).over],
 ['the same demand spread out does not',!grid({layout:'five'}).over],
 ['a wider boundary gives a larger total without error',estimate({boundary:'cooling'}).total>estimate({boundary:'computers'}).total],
];
