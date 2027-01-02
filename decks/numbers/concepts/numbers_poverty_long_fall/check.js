import {series,head,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
const world=series(figures.world),rest=series({without:true});
export const claims=[
 ['the world count falls in this example',world.every((v,i)=>!i||v<world[i-1])],
 ['without the large country it rises for a while',rest[2]>rest[0]],
 ['the same share of a larger population is more people',head({...figures.crowd,grows:true}).count>head(figures.crowd).count],
];
