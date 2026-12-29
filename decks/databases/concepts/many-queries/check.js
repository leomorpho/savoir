import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['batching bounds trips while per-item queries grow',simulate({fetch:0,index:1,size:8}).steps[1].n===9&&simulate({fetch:1,index:0,size:8}).steps[1].n===2]];
