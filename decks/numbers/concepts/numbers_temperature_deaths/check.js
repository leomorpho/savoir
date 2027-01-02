import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const now=sim(figures.days),warm=sim({...figures.days,warmer:true});
export const claims=[
 ['today cold adds up to more than heat',now.cold>now.heat],
 ['chilly days add more than the bitterest ones',now.toll[1]>now.toll[0]],
 ['warming lowers cold deaths and adds heat deaths',warm.cold<now.cold&&warm.heat>now.heat],
];
