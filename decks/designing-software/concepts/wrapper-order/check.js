import {visits,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const thens=['S','M'];
export const claims=[
 ['a cache outside the check leaks on a hit',thens.every(then=>visits({def:'cache',then}).leaked)],
 ['the check outside stops the stranger and the cache is still used',thens.every(then=>!visits({def:'guard',then}).leaked&&visits({def:'guard',then}).reused)],
 ['without a cache it is safe but the database works for every member visit',!visits({def:'none'}).leaked&&visits({def:'none'}).fetches===2],
 ['with an empty cache the stranger is stopped, so a test can miss the leak',!visits({def:'cache',first:'S'}).leaked],
];
