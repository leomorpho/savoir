import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=speed=>sim({...figures.pace,speed});
export const claims=[
 ['when the factory speeds up, pay rises and a box costs no more labour',run(4).outside>run(1).outside&&run(4).box===run(1).box],
 ['the performance costs more when pay matches',run(4).concert>run(1).concert],
 ['cutting the other cause lowers a bill without touching staff pay',sim({speed:2,cut:'extra'}).bill<sim({speed:2}).bill],
];
