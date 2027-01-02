import {street,group,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['the country starts under the line',!street(figures.average).middle],
 ['gains at the top change the label and not the poorest homes',street({who:1}).middle&&street({who:1}).h[0]===street(figures.average).h[0]],
 ['a fixed bar can empty',group(figures.groups).count===0],
 ['a poorest quarter keeps members',group({...figures.groups,rank:true}).count===2],
];
