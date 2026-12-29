import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['a collision is not proof of existence',simulate({variant:0,key:1,verify:0}).ok===false&&simulate({variant:0,key:1,verify:1}).ok===true],['an unset bit saves a read',!simulate({variant:0,key:2,verify:0}).maybe&&!simulate({variant:0,key:2,verify:0}).read]];
