import {run,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a stub lets a wrong query pass',run(figures.stubbed).green],
 ['the real database catches it',run({...figures.stubbed,with:'real'}).caught],
 ['a wrong sum is caught quickly without a database',run({bug:'sum',with:'stub'}).caught&&run({bug:'sum',with:'stub'}).secs<run({bug:'sum',with:'real'}).secs],
];
