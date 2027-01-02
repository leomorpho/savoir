import {field,mass,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['applying the share to all species gives a much larger figure',field({base:'all'}).risk>field({base:'checked'}).risk*3],
 ['a fast rate with few lost is not a mass extinction',!mass({lost:4}).happened],
];
