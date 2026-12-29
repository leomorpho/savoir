import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Read-only grant refuses writes',outcome({caseId:0,x:2,y:0}).steps[1].includes('writes refused')],['Project write grant permits project edits',outcome({caseId:1,x:1,y:1}).steps[1].includes('Project edits permitted')]];
