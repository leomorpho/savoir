import {read,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>read({...figures.example,...c});
export const claims=[
 ['old reader rejects new writes',run({}).old&&!run({}).fresh],
 ['new-only reader loses the archive',!run({mode:'new'}).old&&run({mode:'new'}).fresh],
 ['both supported formats remain readable',run({mode:'both'}).all],
];
