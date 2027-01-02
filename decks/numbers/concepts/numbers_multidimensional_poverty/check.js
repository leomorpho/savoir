import {street,total,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['cash buys food and lays no sewer',street(figures.street).food&&!street(figures.street).sewer],
 ['public works can lay it',street({help:2}).sewer],
 ['a revised estimate raises the total with old surveys',total({...figures.total,revised:true}).count>total(figures.total).count],
];
