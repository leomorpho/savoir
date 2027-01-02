import {before,test,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a rule introduced late comes after most of the fall',before(3)>70],
 ['a rule cannot explain what fell before it',before(5)===100&&before(1)<40],
 ['the access test needs both the offer and a neighbour',test({access:'door',compare:'neighbour'})&&!test({access:'door',compare:'nothing'})],
];
