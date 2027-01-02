import {sim,years,next,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['under the cap in this case the flats to rent fall over the years',years(true).at(-1)<years(false).at(-1)],
 ['a vacancy needs a tenant to leave and a flat still let',sim({moves:true}).free===1&&sim({moves:true,owners:'sell'}).free===0&&sim({}).free===0],
 ['capping new flats can stop building, a trusted exemption keeps it',!next({rule:'all'}).built&&next({rule:'exempt'}).built&&!next({rule:'exempt',trust:false}).built],
];
