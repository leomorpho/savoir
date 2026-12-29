import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['lazy merging moves work from rewriting to lookups',simulate({merge:0,work:0,batch:2}).steps[1].n===0&&simulate({merge:0,work:0,batch:2}).steps[2].n===3&&simulate({merge:1,work:0,batch:2}).steps[1].n===3]];
