import {city,sea,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['less collection sends more downstream',city({streets:2}).washed>city({streets:4}).washed],
 ['land collection misses fishing gear',!sea({source:'gear',fix:'land'}).solved],
];
