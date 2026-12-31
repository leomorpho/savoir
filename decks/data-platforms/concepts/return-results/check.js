import {send,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a score that stays in the warehouse reaches no desk',send({write:'none'}).shows===null],
 ['writing by arrival order shows the older score',send({write:'last'}).shows==='Mon'],
 ['rejecting older versions keeps the newest score',send({write:'newer'}).shows==='Tue'],
];
