import {incomes,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const cases=[0,1,2].map(plan=>incomes({plan,gain:60}));
export const claims=[
 ['Every split preserves the total',cases.every(c=>c.mean===26)],
 ['One gain leaves the median unchanged',cases[0].median===20&&cases[0].values[9]===80],
 ['Six gains reach the middle pair',cases[1].median===30],
 ['An equal split moves everyone to the mean',cases[2].values.every(v=>v===26)&&cases[2].median===26]
];
