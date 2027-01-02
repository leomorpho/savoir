import {towns,army,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['the large town can have more events and a lower rate',towns({pop:4000}).big>10&&towns({pop:4000}).bigRate<10],
 ['spending can rise while its share falls',army({spend:80,economy:2000}).share<army({spend:50,economy:1000}).share],
];
