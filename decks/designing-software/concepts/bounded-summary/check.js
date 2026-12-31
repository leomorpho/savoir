import {summary,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>summary({...figures.kept,...c});
export const claims=[
 ['the sketch estimates the four people but cannot say who came',run({}).people===4&&!run({}).who],
 ['the list is exact and grows',run({keeps:'list'}).people===4&&run({keeps:'list'}).who&&run({keeps:'list'}).grows],
 ['a tally counts visits, not people',run({keeps:'tally'}).people===5&&run({keeps:'tally',again:false}).people===4],
 ['the sketch ignores a repeat visit',run({again:false}).people===run({again:true}).people],
];
