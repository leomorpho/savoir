import {give,compare,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['the same energy buys more life where basics are missing',give({to:'clinic'}).gain>give({to:'home'}).gain*3],
 ['energy is isolated only with income level and nothing else changed',compare({income:'same',change:'energy'}).isolated&&!compare({income:'different',change:'energy'}).isolated],
];
