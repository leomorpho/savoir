import {town,total,trade,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['yearly steel rises while building and falls once built',town({stage:2}).flow>town({stage:1}).flow&&town({stage:3}).flow<town({stage:2}).flow],
 ['lower need per dollar can still mean more in total',total({growth:'fast',need:'slight'}).up],
 ['a home-only count hides imported material',trade({}).seen<trade({}).planet],
];
