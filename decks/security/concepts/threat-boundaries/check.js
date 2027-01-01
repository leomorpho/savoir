import {reach,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>reach({...figures.gates,...c});
export const claims=[
 ['two gates that trust one server both open when it is taken over',run({}).through&&run({}).opened===2],
 ['with an independent second gate the thief is stopped after the first',!run({g2:'phone'}).through&&run({g2:'phone'}).opened===1],
 ['independence works in either order',!run({g1:'phone',steal:'phone',g2:'login'}).through],
 ['taking over something neither gate trusts opens nothing',run({steal:'phone'}).opened===0],
];
