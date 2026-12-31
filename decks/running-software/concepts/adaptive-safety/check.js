import {fill,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['an old reading with big pours spills although every part keeps its rule',fill(figures.lag).spill&&fill(figures.lag).top===6],
 ['the same pours with an up to date gauge do not spill',!fill({...figures.lag,late:false}).spill],
 ['small pours absorb the lag',!fill({...figures.lag,size:1}).spill&&fill({...figures.lag,size:1}).top===5],
 ['small pours are slower',fill({late:false,size:1,line:4}).pours>fill({late:false,size:2,line:4}).pours],
];
