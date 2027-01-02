import {sim,balance,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['when moving is costly most stay without work',sim(figures.town).idle>sim(figures.town).leave],
 ['when moving is easy fewer stay without work',sim({...figures.town,tied:false}).idle<sim(figures.town).idle],
 ['selling machines to the exporter offsets the lost jobs',balance({sells:1}).net===0&&balance({sells:0}).net<0],
];
