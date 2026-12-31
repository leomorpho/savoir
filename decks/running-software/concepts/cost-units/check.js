import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.fees,...c}),old=run({plan:'stay'}).bill;
export const claims=[
 ['moving many tiny files cold costs more than leaving them',run({}).bill>old],
 ['the same data in two big files saves money',run({files:'big'}).bill<old],
 ['packing the tiny files first saves money',run({plan:'pack'}).bill<old],
 ['reading back often makes the cold shelf dearer',run({files:'big',reads:true}).bill>old],
];
