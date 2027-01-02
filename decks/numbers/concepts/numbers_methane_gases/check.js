import {weight,covered,SHARE,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['methane weighs more over 20 years than over 100',weight(20)>weight(100)],
 ['farming is the largest source',SHARE[2]>SHARE[1]&&SHARE[2]>SHARE[3]],
 ['sealing every leak leaves most of the rest',covered({first:1})<50],
];
