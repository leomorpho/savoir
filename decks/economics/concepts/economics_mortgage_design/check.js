import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a floating loan passes the rise to the household',sim(figures.who).most>4],
 ['a fixed loan shields the household and hurts the lender',sim({...figures.who,type:'fixed'}).most===4&&sim({...figures.who,type:'fixed'}).worst<0],
 ['moving gives up a cheap fixed rate',sim({...figures.lock,owner:'moves'}).most>sim(figures.lock).most],
];
