import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const on=sim({...figures.steel,tariff:true});
export const claims=[
 ['the tariff helps the mill',on.mill>0],
 ['steel users and exporters lose',on.users>0&&on.back>0],
 ['in this illustration total jobs fall',on.net<0],
 ['no tariff, no change',sim(figures.steel).net===0],
];
