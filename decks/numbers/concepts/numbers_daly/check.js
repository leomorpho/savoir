import {settings as controls,score,ill,other} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['Only healthy years lost put the long illness first',score('daly',0)>score('daly',1)&&score('deaths',0)<score('deaths',1)&&score('years',0)<score('years',1)],
 ['The judged weight can flip the ranking',ill('outside')>other&&ill('living')<other],
];
