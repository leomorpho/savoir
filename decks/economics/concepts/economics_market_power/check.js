import {sim,pay,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const deal=d=>sim({...figures.deal,deal:d});
export const claims=[
 ['a popular chain can be large while a rival can still open',deal('none').challenge&&deal('none').tool],
 ['buying and shelving removes the new tool',!deal('shelve').tool&&!deal('shelve').rival],
 ['a stop clause keeps a rival from bidding',!pay({clause:true,rival:true}).bid&&pay({clause:false,rival:true}).raise],
];
