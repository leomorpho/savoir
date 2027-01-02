import {flows,border,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["output per head stays at 10 whatever the owner",flows({owner:'home',split:'even'}).head===flows({owner:'abroad',split:'top'}).head],
 ["income can leave or pool at the top",flows({owner:'abroad',split:'even'}).middle<10&&flows({owner:'home',split:'top'}).middle<10],
 ["commuters raise output per resident",border({commuters:10}).head>border({commuters:0}).head],
];
