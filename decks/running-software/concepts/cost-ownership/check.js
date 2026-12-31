import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a monthly report comes after the whole budget is spent',sim({guard:'report'}).left===0],
 ['a limit on the job stops it early and keeps the website',sim({guard:'job'}).left===6&&sim({guard:'job'}).web],
 ['a limit on everything saves the money but stops the website',sim({guard:'all'}).left===6&&!sim({guard:'all'}).web],
];
