import {evening,online,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['a connection with short hours does not keep a fridge running',!evening(figures.village).fridge],
 ['electric light does not remove cooking smoke',evening({hours:'all'}).smoke],
 ['a bigger mast does not help someone already in range',!online({fix:'mast'}).online&&online({fix:'phone'}).online],
];
