import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['buying bonds lowers long rates without adding wealth',sim({...figures.buy,size:1}).longRate<0&&sim({...figures.buy,size:1}).wealth===0],
 ['with no purchase long rates stay',sim(figures.buy).longRate===0],
 ['a reserve rate above the bond income causes a loss',sim({coupon:2,rate:3}).loss>0&&sim({coupon:2,rate:2}).loss===0],
];
