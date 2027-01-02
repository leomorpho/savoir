import {excess,net,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['140 recorded against 100 expected is 40 excess deaths',excess({baseline:100})===40],
 ['a different expected number changes the excess',excess({baseline:90})!==excess({baseline:120})],
 ['avoided deaths can pull excess below the disease deaths',net({indirect:0,avoided:20})<30],
];
