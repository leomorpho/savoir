import {run,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
const both=f=>[0,1].every(f);
export const claims=[
 ['width alone names the right species',both(s=>{const r=run({sample:s,column:'off'});return r.guess===r.truth})],
 ['the sticker as written gives a wrong species',both(s=>{const r=run({sample:s,column:'raw'});return r.guess!==r.truth})],
 ['the scaled sticker still gives a wrong species',both(s=>{const r=run({sample:s,column:'scaled'});return r.guess!==r.truth})],
 ['as written, the neighbour is the closest sticker number',both(s=>{const r=run({sample:s,column:'raw'});return r.train.every(p=>Math.abs(p[2]-r.query[2])>=Math.abs(r.near[2]-r.query[2]))})],
 ['the new flower is not a known flower',both(s=>{const r=run({sample:s,column:'off'});return r.train.every(p=>p[0]!==r.query[0])})],
];
