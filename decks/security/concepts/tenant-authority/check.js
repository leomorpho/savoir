import {deliver,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([rule])=>({rule}));
const both=f=>['Oak','Elm'].every(team=>f(team));
export const claims=[
 ['The clerk can release both pages',both(team=>deliver({team,rule:'clerk'}).handed.length===2)],
 ['The reader gets only their own invoice',both(team=>deliver({team,rule:'caller'}).handed.join()===team)],
 ['Holding every page prevents both the leak and the authorised read',both(team=>deliver({team,rule:'none'}).handed.length===0)],
];
