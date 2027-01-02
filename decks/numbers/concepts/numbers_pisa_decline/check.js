import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const stay=sim({...figures.gate,stay:true});
export const claims=[
 ['keeping weaker pupils lowers the average',stay.average<sim(figures.gate).average],
 ['the first pupils score the same',stay.same===sim(figures.gate).same],
];
