import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Full policy supports the exclusion',outcome({caseId:0,x:2,y:1}).steps[1].includes('not eligible')],['Missing sources can be admitted rather than guessed',outcome({caseId:1,x:0,y:1}).steps[1].includes('do not say')]];
