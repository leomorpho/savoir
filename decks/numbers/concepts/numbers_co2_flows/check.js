import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const run=c=>sim({...figures.emit,...c});
export const claims=[
 ['the level rises while sinks take part of the emissions',run({e:4}).end>20&&run({e:4}).taken[0]>0],
 ['emissions equal to uptake hold the level',run({e:2}).end===20],
 ['weaker sinks make the same emissions raise the level',run({e:2,weak:true}).end>run({e:2}).end],
];
