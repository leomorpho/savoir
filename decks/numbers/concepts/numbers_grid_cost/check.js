import {day,week,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
const many=day({...figures.day,many:true}),stored=day({many:true,store:true});
export const claims=[
 ['more panels alone leave hours short',many.short>0],
 ['and waste power at noon',many.wasted>0],
 ['with storage this day is covered',stored.short===0],
 ['more panels do not cover the still week',!week(figures.week).covered],
 ['backup or lines can',week({source:1,out:0}).covered&&week({source:2,out:0}).covered],
];
