import {look,pot,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,choices])=>all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a supply estimate can miss a worried mother',!look(figures.checks).sees],
 ['questions can record the worry',look({...figures.checks,check:1}).sees],
 ['cheap energy can leave a child stunted and a parent with obesity',pot(figures.pot).stunted&&pot(figures.pot).obesity],
];
