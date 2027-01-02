import {vote,view,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["the price effect is the same whatever the voter values",['little','some','much'].every(care=>vote({care}).price===3)],
 ["a voter who values jobs a lot supports the rule",vote({care:'much'}).supports&&!vote({care:'little'}).supports],
 ["the same values with a different assumption give disagreement",view({values:'same',belief:'kept'}).disagrees&&!view({values:'same',belief:'rebate'}).disagrees],
];
