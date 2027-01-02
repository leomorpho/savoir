import {sim,counts,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a $12 floor raises pay and keeps the café job',sim({floor:12}).kept===1&&sim({floor:12}).raise===2],
 ['an $18 floor removes it',sim({floor:18}).kept===0],
 ['the same floor keeps every city job but loses a rural one',sim({floor:15,town:'city'}).kept===3&&sim({floor:15,town:'rural'}).kept<3],
 ['jobs vanish below the floor whether they moved up or were destroyed',counts('up').below[1]===counts('lost').below[1]],
];
