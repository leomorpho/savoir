import {settings as controls,added,total,pressure} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['A better ratio adds less but the total still grows',added('better')<added('high')&&total('better',4)>total('better',3)],
 ['Only the usual level adds nothing',total('usual',4)===0&&total('better',4)>0],
 ['Pressure needs few children and a strong wish',pressure({size:1,wish:'strong'})&&!pressure({size:4,wish:'strong'})&&!pressure({size:1,wish:'weak'})],
];
