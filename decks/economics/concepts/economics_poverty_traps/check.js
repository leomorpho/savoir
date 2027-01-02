import {settings as controls,crosses} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Only a large gift at once clears the threshold',[4,5].every(l=>crosses({form:'lump',size:6},l)&&!crosses({form:'lump',size:3},l)&&!crosses({form:'monthly',size:6},l))],
];
