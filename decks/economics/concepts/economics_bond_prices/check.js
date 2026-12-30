import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a bond paying the going rate is worth its face value',Math.abs(sim(figures.rates).price-100)<1e-9],
 ['a higher rate lowers the price',sim({...figures.rates,rate:8}).price<100&&sim({...figures.rates,rate:2}).price>100],
 ['a longer bond falls more for the same rise',sim({...figures.length,years:10}).loss>sim(figures.length).loss],
];
