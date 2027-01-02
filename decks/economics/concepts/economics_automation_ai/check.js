import {sim,fate,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['the total recovers whether the packers do or not',fate('most').total===fate('few').total&&fate('most').moved>fate('few').moved],
 ['a helpful tool cuts beginner hiring when demand does not grow enough',sim({speed:2,demand:1}).need<6],
];
