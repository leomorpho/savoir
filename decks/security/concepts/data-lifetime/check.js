import {link,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>link({...figures.example,...c});
export const claims=[
 ['matching code names the visitor',run({}).linked],
 ['a list from the other office gives no match',!run({list:'south'}).linked],
 ['a different visit needs the other list',run({visit:'south',list:'south'}).linked&&!run({visit:'south'}).linked],
];
