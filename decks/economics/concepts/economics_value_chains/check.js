import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['the record credits the assembler with the whole factory price',sim(figures.move).record===sim(figures.move).factory],
 ['assembly adds only a slice',sim(figures.move).added<sim(figures.move).record/2],
 ['moving assembly does not free a phone from a sole-sourced part',sim({site:1,sole:0}).halted&&sim({site:0,sole:0}).halted],
 ['a second maker of the right part does',!sim({sole:1,second:2}).halted],
];
