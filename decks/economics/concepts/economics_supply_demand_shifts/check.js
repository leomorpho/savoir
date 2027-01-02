import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["a frost raises price and lowers sales",sim({demand:0,supply:-1}).price===1&&sim({demand:0,supply:-1}).quantity===-1],
 ["a craze raises price and sales",sim({demand:1,supply:0}).price===1&&sim({demand:1,supply:0}).quantity===1],
];
