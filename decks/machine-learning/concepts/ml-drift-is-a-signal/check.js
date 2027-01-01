import {run} from './model.js';
export const settings=()=>['none','inputs','rule'].map(change=>({change}));
const all=change=>['up','down'].map(dir=>run({change,dir}));
export const claims=[
 ['a moved rule leaves the inputs exactly the same but breaks the model',all('rule').every(r=>!r.warned&&r.wrong>0&&r.counts.join()===run({change:'none'}).counts.join())],
 ['inputs can move while the model stays right',all('inputs').every(r=>r.warned&&!r.wrong)],
 ['with no change nothing warns and nothing breaks',all('none').every(r=>!r.warned&&!r.wrong)],
];
