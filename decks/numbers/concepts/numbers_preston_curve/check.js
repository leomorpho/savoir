import {settings as controls,life} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['The later curve is higher at every income',[0,1,2,3,4].every(x=>life('later',x)>life('earlier',x))],
 ['The curve is steep at low incomes and flatter later',life('earlier',1)-life('earlier',0)>life('earlier',4)-life('earlier',3)],
 ['Income still matters within one period',life('earlier',3)>life('earlier',1)],
];
