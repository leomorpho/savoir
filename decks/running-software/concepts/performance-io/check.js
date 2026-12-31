import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a power cut loses a plain write and a direct write',!sim({write:'plain',event:'power'}).safe&&!sim({write:'direct',event:'power'}).safe],
 ['only the synced write survives a power cut',sim({write:'sync',event:'power'}).safe],
 ['a crash of the program loses neither',['plain','direct','sync'].every(write=>sim({write,event:'crash'}).safe)],
 ['more safety means a later OK',sim({write:'plain'}).wait<sim({write:'sync'}).wait],
];
