import {attack,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>attack({...figures.example,...c});
export const claims=[
 ['reading by name after the check follows the new target',run({}).read!=='secret'?false:true],
 ['reading through the open file keeps the checked object',run({use:'handle'}).read==='report'],
 ['a swap before opening defeats a name check even with a handle',run({check:'name',use:'handle',swap:'early'}).leak],
 ['checking the opened file refuses a swapped target',run({check:'handle',use:'handle',swap:'early'}).read==='none'],
];
