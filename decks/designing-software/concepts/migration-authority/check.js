import {roll,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>roll({...figures.back,...c});
export const claims=[
 ['without copy back, switching reads loses every new write',run({back:'off'}).missing===2],
 ['with copy back and a drain, nothing is lost',run({back:'on'}).missing===0],
 ['switching before the last copy arrives loses a write',run({back:'on',flip:'now'}).missing===1],
 ['draining alone does not send anything back',run({back:'off',flip:'drain'}).missing===2],
];
