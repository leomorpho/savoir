import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Model control can skip a mandatory check',outcome({caseId:0,x:0,y:0}).steps[0].includes('skipped')],['Fixed exploration cannot follow a new clue',outcome({caseId:1,x:1,y:0}).steps[1].includes('misses clue')]];
