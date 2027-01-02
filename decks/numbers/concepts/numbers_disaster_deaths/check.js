import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const few=sim(figures.coast),many=sim({...figures.coast,rich:1});
export const claims=[
 ['more costly buildings raise damage with the same storm',many.damage>few.damage],
 ['and leave deaths unchanged',many.dead===few.dead],
 ['warnings and shelters cut deaths',sim({shelters:true}).dead<sim({shelters:false}).dead],
];
