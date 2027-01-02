import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['the same rate brakes with a low neutral rate and not with a high one',sim(figures.neutral).brake&&!sim({...figures.neutral,neutral:4}).brake],
 ['high expected inflation makes a positive rate negative in real terms',sim({rate:3,infl:5}).real<0&&sim({rate:3,infl:1}).real>0],
];
