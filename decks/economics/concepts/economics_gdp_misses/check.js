import {care,output,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["unpaid care adds nothing to output",care({arrange:'own',hours:'same'}).gdp===0],
 ["swapping paid care raises output with the same care",care({arrange:'swap',hours:'same'}).gdp>0&&care({arrange:'swap',hours:'same'}).care===2],
 ["an updated base raises output with no new work",output({stats:'updated',app:'bought'}).total>output({stats:'old',app:'bought'}).total],
];
