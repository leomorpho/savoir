import {real,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["5 percent with 7 percent inflation buys less",real({rate:5,inflation:7})===-2],
 ["2 percent with stable prices does better",real({rate:2,inflation:0})>real({rate:5,inflation:7})],
];
