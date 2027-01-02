import {shops,factory,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a later shop can profit yet earn too little',shops({...figures.sites,open:4}).bad>0],
 ['a weak first year does not decide a factory',factory({later:'strong'}).cash[0]===factory({later:'weak'}).cash[0]&&factory({later:'strong'}).worth&&!factory({later:'weak'}).worth],
];
