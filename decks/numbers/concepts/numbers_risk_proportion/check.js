import {CAUSES,child,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['the most reported cause is not the most common one',CAUSES.attack.stories>CAUSES.disease.stories&&CAUSES.attack.deaths<CAUSES.disease.deaths],
 ['a falling trend can still leave a high level',child({trend:'falling',level:'high'}).open],
];
