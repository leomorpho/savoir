import {CENTURIES,PERIODS,quiet,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const [early,middle,late]=PERIODS;
export const claims=[
 ['the same chance gives quiet gaps of different lengths',new Set(CENTURIES.map(quiet)).size>1],
 ['long quiet gaps can happen by chance',Math.max(...CENTURIES.map(quiet))>=50],
 ['more conflicts need not mean more deaths',late.conflicts>middle.conflicts&&late.deaths<middle.deaths],
];
