import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['when reserves are stuck, late holders can miss out',sim(figures.vault).short>0],
 ['with every reserve reachable nobody is short',sim({...figures.vault,reach:0}).short===0],
 ['the more is stuck the more holders miss out',sim({...figures.vault,reach:2}).short>sim(figures.vault).short],
];
