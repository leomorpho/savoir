import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.share,...c});
export const claims=[
 ['open connections leave the new backend idle',run({}).idle===1&&run({}).over===2],
 ['taking turns gives equal counts and unequal load',new Set(run({mode:'turn'}).count).size===1&&run({mode:'turn'}).over===1],
 ['following the work keeps every backend in time',run({mode:'free'}).over===0],
 ['more servers do not help while connections stay put',run({backends:4}).over===2],
];
