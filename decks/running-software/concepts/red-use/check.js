import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.rush,...c});
export const claims=[
 ['requests wait for the disk while the CPU is idle',run({}).late===3&&!run({}).busy],
 ['with few requests the same service is fine',run({n:2}).late===0],
 ['more CPU does not shorten a line at the disk',run({cores:5}).late===run({}).late],
 ['a busy CPU with no line is not a fault',run({work:'cpu',n:2}).busy&&run({work:'cpu',n:2}).late===0],
];
