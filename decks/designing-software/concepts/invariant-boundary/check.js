import {save,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a check per line lets the order go over its limit',save({def:'line'}).over&&!save({def:'line'}).blocked],
 ['one check per order keeps the limit and leaves the other order alone',!save({def:'order'}).over&&!save({def:'order'}).blocked],
 ['one check for everything keeps the limit but refuses an unrelated edit',!save({def:'all'}).over&&save({def:'all'}).blocked],
];
