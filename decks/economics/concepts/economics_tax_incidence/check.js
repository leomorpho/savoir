import {wedge,test,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["buyers with few options carry most of the tax",wedge({buyers:'few',sellers:'many'}).buyer===3],
 ["a fall in the pre-tariff price alone shows foreign makers bear it",test({foreign:'falls',similar:'steady'}).bears&&!test({foreign:'falls',similar:'falls'}).bears],
];
