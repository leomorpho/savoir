import {profile,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a CPU profile misses most of a request that waits',!profile(figures.wait).most&&profile(figures.wait).n===2],
 ['recording waits shows the blocked time',profile({heavy:'wait',view:'off'}).n===3],
 ['for a request that runs, the CPU view is the useful one',profile({heavy:'work',view:'cpu'}).most&&!profile({heavy:'work',view:'off'}).most],
];
