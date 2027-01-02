import {rats,driving,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["paying for tails raises the count and the rats",rats({pay:'tail'}).left>rats({pay:'rat'}).left],
 ["a second car undoes the plate ban",driving({ban:'plate',car:'second'}).days===5&&driving({ban:'plate',car:'one'}).days===4],
];
