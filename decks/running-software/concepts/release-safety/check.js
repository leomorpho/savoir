import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.canary,...c});
export const claims=[
 ['a gate that only looks for errors lets a crashing release through',run({}).opens&&run({}).errors===0],
 ['expecting healthy reports stops it',!run({gate:'healthy'}).opens],
 ['expecting healthy reports still lets a good release through',run({gate:'healthy',bug:'good'}).opens],
 ['expecting every report blocks a good release',run({gate:'all',bug:'good'}).held],
];
