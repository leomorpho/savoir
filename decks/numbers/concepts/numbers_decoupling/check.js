import {path,world,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const last=c=>path(c)[3];
export const claims=[
 ['emissions fall only when cleaning outruns growth',last({growth:1,clean:2})<8&&last({growth:1,clean:1})===8&&last({growth:1,clean:0})>8],
 ['a national fall can sit inside a rising world total',world({drop:2,others:4})>0],
];
