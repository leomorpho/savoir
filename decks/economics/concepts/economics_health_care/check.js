import {bill,limit,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a higher price raises the bill with the same visits',bill({...figures.receipts,dear:true}).total>bill(figures.receipts).total&&bill({...figures.receipts,dear:true}).visits===bill(figures.receipts).visits],
 ['a budget shows up as waiting',limit(figures.door).waits],
 ['a charge limits through price',limit({rule:2}).priced],
];
