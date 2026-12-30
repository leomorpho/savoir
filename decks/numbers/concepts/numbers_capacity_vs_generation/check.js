import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const solar=v=>sim({...figures.solar,solar:v});
export const claims=[
 ['equal ratings give solar much less energy',solar(10).made<solar(10).flat/2],
 ['three times the rating matches the daily energy',solar(30).made===solar(30).flat&&solar(30).sunny[0]===0],
 ['more energy lasts longer at the same power',sim({...figures.battery}).short&&!sim({...figures.battery,energy:8}).short],
];
