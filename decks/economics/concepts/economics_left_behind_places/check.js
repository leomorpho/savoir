import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const on=more=>sim({...figures.break,aid:true,...more});
export const claims=[
 ['a firm moving to claim the break adds jobs inside and removes them outside',on().inside>0&&on().outside<0],
 ['the wider area gains nothing from that move',on().net===0],
 ['some programmes create more than a shift',on({rule:'new'}).net>0],
];
