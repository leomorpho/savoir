import {tank,arsenal,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['turning the tap down still leaves the level rising',tank({inflow:7}).change>0&&tank({inflow:7}).change<tank({inflow:9}).change],
 ['the level falls only when the drain is faster',tank({inflow:3}).change<0&&tank({inflow:5}).change===0],
 ['a total can fall while the ready part grows',arsenal({dismantle:4,ready:3}).total<16&&arsenal({dismantle:4,ready:3}).ready>4],
];
