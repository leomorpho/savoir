import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['repair needs an early scan and a good copy',simulate({scan:1,spare:0,block:1}).ok&&!simulate({scan:2,spare:0,block:1}).ok&&!simulate({scan:1,spare:1,block:1}).ok]];
