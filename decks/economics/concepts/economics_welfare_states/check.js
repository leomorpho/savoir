import {trim,route,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['officials and defence are a small part of this example',trim({cut:1}).saved<=2],
 ['a large cut reaches family programmes',trim({cut:2}).families],
 ['another route lowers government spending, not the basket',route({employer:true}).public<route(figures.route).public&&route({employer:true}).basket===route(figures.route).basket],
];
