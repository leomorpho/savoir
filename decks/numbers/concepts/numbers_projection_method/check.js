import {spread,total,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['the paths differ far more later than soon',spread(75)>spread(50)&&spread(50)>spread(25)],
 ['migration upsets a country total but not the world total',total({scope:'country',moves:'wave'}).surprise&&!total({scope:'world',moves:'wave'}).surprise],
];
