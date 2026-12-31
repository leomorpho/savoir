import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.base,...c});
export const claims=[
 ['committing to the peak costs more than no commitment',run({}).bill>run({}).none],
 ['committing to the steady part saves money',run({commit:1}).bill<run({commit:0}).bill],
 ['a commitment that is always used halves the bill',run({day:'steady'}).bill*2===run({day:'steady'}).none],
 ['with no work left the commitment is still paid',run({day:'gone'}).bill>0],
];
