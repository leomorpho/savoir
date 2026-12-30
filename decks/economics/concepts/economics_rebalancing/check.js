import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['shares grow into a bigger slice without any trade',sim(figures.drift).weight>.65],
 ['rebalancing loses less in the crash',sim({...figures.reset,yearly:true}).fall<sim(figures.reset).fall],
 ['rebalancing earns less if the rise continues',sim({yearly:true,next:.3}).end<sim({yearly:false,next:.3}).end],
];
