import {served,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a stricter pass mark counts fewer homes as served',served('nearby')>served('piped')&&served('piped')>served('safe')],
 ['a tap that runs dry passes a looser mark and fails the strict one',served('piped')-served('safe')===2],
];
