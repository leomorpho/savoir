import {relay,goods,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['four workers cover the promise',relay(figures.relay).gap===0],
 ['two workers do not at the same rates',relay({...figures.relay,workers:2}).gap>0],
 ['doubling savings makes no more goods',goods({...figures.claim,double:true}).made===goods(figures.claim).made],
];
