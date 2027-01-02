import {sim,top,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const total=c=>sim(c).bars.reduce((a,b)=>a+b,0);
export const claims=[
 ['counted at the station, power is largest at about a third',top({count:0})===0&&Math.abs(sim({count:0}).bars[0]-33)<3],
 ['passed to users, industry comes first',top({count:1})===1],
 ['the total in the air does not change',total({count:0})===total({count:1})],
];
