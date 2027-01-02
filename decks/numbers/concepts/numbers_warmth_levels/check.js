import {judge,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['a single spike can cross while the long average has not',judge({window:1}).over&&!judge({window:20}).over],
 ['a long average can be over the line',judge({level:'over',window:20}).over],
];
