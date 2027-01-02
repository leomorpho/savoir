import {settings as controls,jobs,plant} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Exported shoes hire more than software or local work',jobs({make:'shoes',to:'abroad'})>jobs({make:'software',to:'abroad'})&&jobs({make:'shoes',to:'abroad'})>jobs({make:'shoes',to:'locals'})],
 ['Modern machines and big rivals together hire fewest',[['old','few'],['old','big'],['modern','few']].every(([tech,rivals])=>plant({tech,rivals})>plant({tech:'modern',rivals:'big'}))],
];
