import {buys,ends,regime,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['fast price rises shrink what collected taxes buy',buys({...figures.till,fast:true})<buys(figures.till)],
 ['only a budget and lending change ends the spiral here',!ends({plan:0})&&!ends({plan:1})&&ends({plan:2})],
 ['foreign money stops printing and removes the slump lever',regime({money:1}).stops&&!regime({money:1}).slump],
];
