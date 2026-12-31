import {swap,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['traffic to any running process fails requests at startup and shutdown',swap({rule:'running'}).failed===2],
 ['traffic only to ready copies fails nothing and completes the swap',swap({rule:'ready'}).fine],
 ['restarting a copy because it is not ready yet keeps it from ever serving',swap({rule:'restart'}).stuck],
];
