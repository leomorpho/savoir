import {house,race,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a lower rate raises the price while the rent stays',house({rate:4}).price>house({rate:8}).price&&house({rate:4}).rent===house({rate:8}).rent],
 ['saving all of a 5% return outgrows a 2% economy',race({}).ahead],
 ['spending can stop it',!race({save:.3}).ahead],
];
