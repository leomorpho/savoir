import {sim,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['temperature levels off after 2100',sim({year:2300}).temp===sim({year:2100}).temp],
 ['the sea keeps rising after temperature levels off',sim({year:2300}).water>sim({year:2100}).water],
];
