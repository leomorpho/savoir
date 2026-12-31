import {copy,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
export const claims=[
 ['accepting every write lets the late copy win',['update','delete'].every(change=>!copy({change,rule:'any'}).correct)],
 ['a version check protects an update',copy({change:'update',rule:'newer'}).correct],
 ['without a mark a deleted row comes back',copy({change:'delete',rule:'newer'}).revived],
 ['a delete mark protects both',['update','delete'].every(change=>copy({change,rule:'marker'}).correct)],
];
