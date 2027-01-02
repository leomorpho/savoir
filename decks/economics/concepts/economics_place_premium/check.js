import {settings as controls,parts,home} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['The workplace changes output with no new training',parts({shop:'good',train:'same'})>parts({shop:'poor',train:'same'})],
 ['More stay than before only if many train and few leave',home({trainees:'more',leave:'few'})>10&&[['same','few'],['same','most'],['more','most']].every(([trainees,leave])=>home({trainees,leave})<=10)],
];
