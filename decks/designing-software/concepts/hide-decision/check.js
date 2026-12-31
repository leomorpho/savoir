import {edit,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['thin wrappers that pass the layout on leave all three to change',edit(figures.layout).n===3],
 ['one module that hides the layout leaves one to change',edit({...figures.layout,code:'one'}).n===1],
 ['a rule for one caller in a shared module reaches all three',edit({code:'one',change:'rule'}).n===3&&edit({code:'wrap',change:'rule'}).n===1],
];
