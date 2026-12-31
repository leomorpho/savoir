import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a key kept inside the thing to rebuild is never reachable',['site','login','storage'].every(fail=>!sim({key:'vault',fail}).got)],
 ['a key behind the login is lost when the login is down',!sim({key:'login',fail:'login'}).got&&sim({key:'login',fail:'storage'}).got],
 ['a key outside everything that is down can be reached',sim({key:'storage',fail:'login'}).got],
];
