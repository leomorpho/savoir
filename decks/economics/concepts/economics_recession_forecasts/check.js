import {record,shop,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['two in three odds fit 8 recessions in 12 calls',record(figures.calls).fits],
 ['so 4 of those 12 calls have none',12-figures.calls.hits===4],
 ['with no cash the big loan fails in the recession',!shop(figures.years).survives],
 ['enough cash survives it',shop({...figures.years,cash:2}).survives],
];
