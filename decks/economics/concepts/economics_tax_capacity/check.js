import {settings as controls,seen,wider} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Invoices bring another sale into view',seen({invoice:true})>seen({invoice:false})],
 ['A higher rate brings nothing new into view',seen({invoice:false,rate:'double'})===seen({invoice:false,rate:'same'})],
 ['Widening the base needs no higher rate',wider({invoice:true,rate:'same'})&&!wider({invoice:false,rate:'double'})],
];
