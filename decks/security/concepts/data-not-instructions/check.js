import {print,settings as controls} from './model.js';
export const settings=s=>controls(s)[0][2].map(([slot])=>({slot}));
const run=(slot,title=2)=>print({slot,title});
export const claims=[
 ['A field retains the title and the original count',run('value').printed&&run('value').copies===1],
 ['The order slot changes the job',[2,3].every(n=>run('program',n).copies===n)],
 ['Dropping the input loses the title',!run('drop').printed&&run('drop').copies===1],
];
