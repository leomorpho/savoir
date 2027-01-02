import {sim,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['with an availability premium, specialising splits earnings at equal rates',sim({}).gap>0&&sim({}).household>sim({split:'half'}).household],
 ['when colleagues cover, the lines stay together',sim({cover:true}).gap===0],
 ['more leave alone leaves the premium',sim({change:'leave'}).gap===sim({}).gap],
];
