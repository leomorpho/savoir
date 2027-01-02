import {sim,pair,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['pay can spread between firms while each stays equal inside',sim({between:2}).spread>sim({between:1}).spread&&sim({between:2}).inside===0],
 ['the same technology can meet different rules and give different spreads',pair({tech:'same',rules:'different'}).differ&&!pair({tech:'same',rules:'same'}).differ],
];
