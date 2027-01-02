import {sim,design,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a sincere promise by the government is not enough',sim(figures.lever).raised],
 ['independent officials keep prices from being raised ahead',!sim({holder:2}).raised],
 ['the compromise keeps a say for voters and shields the tools',design({goal:0,tools:1}).voters&&design({goal:0,tools:1}).insulated],
];
