import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['the same load can come with busy cores or idle ones',sim({wait:'cpu'}).load===sim({wait:'disk'}).load&&sim({wait:'cpu'}).busy===2&&sim({wait:'disk'}).busy===0],
 ['tasks sleeping on the network are not in the load',sim({wait:'network'}).load===0],
 ['more cores do not speed up tasks that wait for the disk',!sim({wait:'disk',add:'cores'}).faster&&sim({wait:'disk',add:'disk'}).faster],
 ['more cores do speed up tasks that wait for a core',sim({wait:'cpu',add:'cores'}).faster&&!sim({wait:'cpu',add:'disk'}).faster],
];
