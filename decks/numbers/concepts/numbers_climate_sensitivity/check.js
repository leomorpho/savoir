import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['feedbacks make the effect more than twice the direct one',sim({...figures.feed,feedback:true}).total>2*sim(figures.feed).direct],
 ['without feedbacks only the direct effect remains',sim(figures.feed).total===sim(figures.feed).direct],
];
