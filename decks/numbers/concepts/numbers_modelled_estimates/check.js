import {series,clear,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['the newer edition gives a past year as 85 where the earlier gave 70',series('old')[2]===70&&series('new')[2]===85],
 ['wide overlapping ranges do not clearly order two rates',!clear({gap:30,width:60})],
];
