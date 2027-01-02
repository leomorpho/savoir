import {path,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['growth above interest with modest borrowing lowers the ratio',path(figures.race).falls],
 ['interest above growth raises it',path({...figures.race,gap:'interest'}).rises],
 ['large borrowing can raise it even when growth is ahead',path({gap:'growth',large:true}).ratio[4]>path(figures.race).ratio[4]],
];
