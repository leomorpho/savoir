import {run,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
export const claims=[
 ['full depth fits every training case',[0,1].every(split=>run({split,depth:8}).trainBad.length===0)],
 ['two levels wins validation in both fixed samples',[0,1].every(split=>[1,8].every(depth=>run({split,depth:2}).validBad.length<run({split,depth}).validBad.length))],
 ['training and validation rows are disjoint',[0,1].every(split=>{const r=run({split,depth:2});return r.valid.every(p=>!r.train.some(q=>q[0]===p[0]))})],
 ['first sample errors are computed from the fitted rules',[1,2,8].every((depth,i)=>{const r=run({depth});return r.trainBad.length===[1,1,0][i]&&r.validBad.length===[2,1,3][i]})],
];
