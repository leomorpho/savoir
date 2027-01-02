import {life,holds,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['delaying lowers this year’s rate with the same lifetime total',life({delay:'later'}).year<life({delay:'now'}).year&&life({delay:'later'}).lifetime===2],
 ['holding size needs more than two births per woman',!holds({rate:19,deaths:'low'})&&holds({rate:21,deaths:'low'})],
];
