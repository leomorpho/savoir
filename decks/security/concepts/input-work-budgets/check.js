import {cost,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>cost({...figures.example,...c});
export const claims=[
 ['an upload byte limit lets the small bomb overflow memory',run({}).over],
 ['an output limit stops it',!run({limit:'output'}).over],
 ['an output limit alone does not bound jobs running together',run({task:'fix',limit:'output',running:'all'}).over],
 ['both limits keep memory inside',!run({task:'fix',limit:'output',running:'two'}).over],
];
