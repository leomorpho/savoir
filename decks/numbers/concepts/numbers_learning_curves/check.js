import {curve,plan,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['identical units made many times learn',curve({}).price[3]<curve({}).price[0]],
 ['large projects changed on site need not',curve({design:'changed'}).price[3]===10],
 ['a held price misses continued falls',!plan({assume:'fixed',future:'falls'}).covered],
];
