import {ban,air,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['few makers and a substitute let a ban work',ban({}).left===0],
 ['one ban misses most of many sources',ban({sources:'many'}).left>ban({sources:'many'}).total/2],
 ['old gas lingers after releases stop',!air({wait:'soon'}).healed&&air({wait:'long'}).healed],
];
