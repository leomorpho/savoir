import {settings as controls,clean,count} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Only neighbours across an unnatural line compare cleanly',clean({pair:'near',river:false})&&!clean({pair:'near',river:true})&&!clean({pair:'far',river:false})],
 ['Counting clumps gives fewer tests than counting districts',[2,3].every(clusters=>count({unit:'cluster',clusters})<count({unit:'district',clusters}))],
];
