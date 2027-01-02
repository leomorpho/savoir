import {fell,counts,field,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['equal planting keeps net area while old forest shrinks',fell({felled:6}).net===0&&fell({felled:6}).oldLeft<fell({felled:0}).oldLeft],
 ['canopy loss is more than conversion',counts({}).canopy>counts({}).converted],
 ['idle land avoids felling old forest',field({from:'idle'}).oldLost===0],
];
