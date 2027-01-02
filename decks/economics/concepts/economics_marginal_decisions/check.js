import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["with a value of 3, stopping beats finishing by 1",sim({value:3,penalty:0}).stop-sim({value:3,penalty:0}).finish===1],
 ["a future penalty can make finishing better",sim({value:3,penalty:3}).best==='finish'],
];
