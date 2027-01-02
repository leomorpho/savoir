import {sim,verdict,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['with the buyer outside, the target keeps earning',sim(figures.leak).open],
 ['only the buyer joining closes the route',!sim({...figures.leak,join:2}).open&&sim({...figures.leak,join:1}).open],
 ['an aim chosen after the result cannot make an honest success',!verdict({result:0,when:0,aim:1}).success],
];
