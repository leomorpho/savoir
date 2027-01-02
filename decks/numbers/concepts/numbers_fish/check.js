import {pond,report,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['fishing harder than regrowth empties the pond',pond(figures.season).end<12],
 ['and leaves a smaller later catch than fishing less',pond(figures.season).last<pond({take:1}).last],
 ['taking what regrows holds the stock',pond({take:1}).steady],
 ['most stocks can be overfished while most weight is not',report(figures.reports).over>50&&report({weigh:true}).over<50],
];
