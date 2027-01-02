import {kiln,furnace,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['wind power leaves more than half of the kiln gas',kiln({...figures.kiln,burner:'wind'}).total>kiln(figures.kiln).total/2],
 ['clean heat alone does not stop coke leaving as gas',furnace({strip:'coke',heat:'clean'}).total>0],
];
