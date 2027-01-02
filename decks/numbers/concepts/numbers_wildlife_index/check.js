import {ponds,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['the total rises while the average falls sharply',ponds({pond:'down',lake:'up'}).total>0&&ponds({pond:'down',lake:'up'}).index===-40],
 ['without a collapse the average does not fall',ponds({pond:'same',lake:'up'}).index>0],
];
