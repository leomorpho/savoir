import {settings as controls,fits,tells} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['A late gap leaves room for coal, an early one does not',fits({cause:'coal',date:'late'})&&!fits({cause:'coal',date:'early'})],
 ['An older difference fits either date',['early','late'].every(date=>fits({cause:'markets',date}))],
 ['A check needs both a distinct pattern and a contrast',tells({look:'where',against:'without'})&&!tells({look:'where',against:'none'})&&!tells({look:'present',against:'without'})],
];
