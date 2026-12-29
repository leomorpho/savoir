import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['a whole stale view is separate from mixed halves',simulate({source:0,view:0,transfer:2}).message==='Whole transfer, stale'&&simulate({source:0,view:1,transfer:2}).message==='Mixed transfer: no serial order']];
