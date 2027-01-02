import {sim,fair,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['new lanes fill again in this case',sim({lanes:3}).queue>0&&sim({lanes:3}).on>sim({}).on],
 ['a high charge clears the road without lanes',sim({charge:2}).queue===0],
 ['a charge alone leaves workers without another way',!fair({fee:true},true).helped&&fair({fee:true,spend:'bus'},true).helped],
];
