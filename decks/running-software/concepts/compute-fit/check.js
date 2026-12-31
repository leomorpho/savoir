import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.contract,...c});
export const claims=[
 ['a long job never finishes inside a time limit without saved progress',!run({}).finishes],
 ['with a saved copy it can carry on',run({save:true}).finishes&&!run({save:true}).redone],
 ['spot capacity repeats work without saving, and not with it',run({run:'spot'}).redone>0&&!run({run:'spot',save:true}).redone],
 ['a short job fits inside the limit',run({job:'short'}).finishes&&!run({job:'short'}).hit],
];
