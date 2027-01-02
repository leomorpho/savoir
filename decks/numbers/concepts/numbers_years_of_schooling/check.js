import {average,ratio,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['the average keeps rising as generations are replaced',average({later:3,old:6})>average({later:1,old:6})&&average({later:1,old:6})>average({later:0,old:6})],
 ['a gross ratio can pass 100',ratio({inside:70,older:50,top:1,bottom:0})>100],
 ['counting only the set age cannot pass 100',ratio({inside:80,top:0,bottom:0})<=100],
];
