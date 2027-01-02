import {town,jobs,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["one family saving adds to its savings",town({who:'one',invest:'none'}).saving===1],
 ["everyone saving with no new investment adds nothing",town({who:'all',invest:'none'}).saving===0],
 ["new investment lets the saving appear",town({who:'all',invest:'rises'}).saving>0],
 ["a retiree who cuts spending costs a job elsewhere",jobs({retire:'yes',spend:'cuts'}).net===0],
];
