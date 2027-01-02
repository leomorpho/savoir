import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a surprise raises jobs',sim(figures.shift).jobs>0],
 ['once expected the same rate adds none',sim({expected:4,infl:4}).jobs===0],
 ['to surprise again inflation must rise faster',sim({expected:4,infl:6}).jobs>0&&sim({expected:4,infl:4}).jobs<=0],
];
