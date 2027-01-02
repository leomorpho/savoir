import {sim,chain,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['blocked building leaves a price far above cost',sim({}).price>100],
 ['building to meet demand keeps price at cost',sim({limit:12}).price===100],
 ['a pricey block can help across town but not the poorest on its own',chain({build:'block'}).modest&&!chain({build:'block'}).poorest],
];
