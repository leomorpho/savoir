import {sim,real,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['falling pay makes a fixed payment a bigger share',sim({...figures.slip,fall:true}).share>sim(figures.slip).share],
 ['a positive target lets real pay fall with no cut',real({target:2,raise:0})===-2],
 ['with a zero target the same needs a cut',real({target:0,raise:-2})===-2],
];
