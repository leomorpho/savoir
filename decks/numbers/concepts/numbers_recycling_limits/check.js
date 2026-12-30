import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const run=(f,c)=>sim({...figures[f],...c});
export const claims=[
 ['a growing economy needs more than its scrap even with full recovery',run('lag').ore>0],
 ['a steady stock can be fed by its own scrap',run('lag',{growth:'steady'}).ore===0],
 ['losses in recovery bring back the need for ore',run('recover').ore>0&&run('recover',{rec:1}).ore===0],
];
