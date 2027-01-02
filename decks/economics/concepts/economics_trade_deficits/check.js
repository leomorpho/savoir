import {sim,surplus,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['short loans can stop suddenly',sim(figures.fund).stop],
 ['long investment does not',!sim({...figures.fund,funding:1}).stop],
 ['the gap is the same size either way',sim(figures.fund).claims===sim({...figures.fund,funding:1}).claims],
 ['a larger household share sells less abroad without making less',surplus({share:1}).abroad<surplus({}).abroad&&surplus({share:1}).output===100],
];
