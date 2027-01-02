import {sim,credit,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a top raise lifts the average and leaves the middle',sim({who:'top'}).average>0&&sim({who:'top'}).middle===0],
 ['equal slices narrow the ratio',credit({rule:'equal'}).ratio<7],
 ['credit in proportion leaves the ratio alone',Math.abs(credit({rule:'proportional'}).ratio-7)<1e-9],
];
