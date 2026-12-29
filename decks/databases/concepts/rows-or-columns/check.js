import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['column totals skip other fields',simulate({layout:1,job:0,record:2}).blocks===1&&simulate({layout:0,job:0,record:2}).blocks===6],['full records favour rows',simulate({layout:0,job:1,record:2}).blocks===1&&simulate({layout:1,job:1,record:2}).blocks===6]];
