import {service,figures,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([rule])=>({rule}));
const run=rule=>service({...figures.desk,rule});
export const claims=[
 ['strict A priority leaves B waiting',run('A').starved==='B'&&run('A').turns.join()==='A,A,A'],
 ['strict B priority leaves A waiting',run('B').starved==='A'&&run('B').turns.join()==='B,B,B'],
 ['alternation guarantees both lines a turn in each cycle',['A','B'].every(first=>new Set(service({first,rule:'turns'}).cycle).size===2)],
];
