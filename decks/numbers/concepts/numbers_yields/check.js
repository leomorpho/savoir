import {farm,bread,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['with fixed demand a higher yield needs less land here',farm(figures.field).plots<farm(figures.field).was],
 ['with growing demand it can clear more',farm({...figures.field,demand:true}).plots>farm(figures.field).was],
 ['a gas shock can reach bread',bread({...figures.loaf,dear:true}).dearer],
];
