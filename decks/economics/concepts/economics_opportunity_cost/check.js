import {compare,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const site=build=>compare({values:[9,6,4],build});
export const claims=[
 ['Building homes gives up the market',site(0).best===1&&site(0).cost===6],
 ['Building either other plan gives up the homes',[1,2].every(i=>site(i).cost===9&&!site(i).worthwhile)],
 ['Only homes beat the best available alternative',site(0).worthwhile]
];
