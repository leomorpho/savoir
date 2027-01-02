import {doubled,price,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['doubling from 1 in 100 adds 1 person, from 10 in 100 adds 10',doubled({base:1}).added===1&&doubled({base:10}).added===10],
 ['after a halving, a rise of half reaches only 75',price({cut:50,rise:50}).end===75],
 ['after a halving, the price must double to return',price({cut:50,rise:100}).end===100],
];
