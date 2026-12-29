import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Helper returns to the caller',outcome({caseId:0,x:0,y:1}).steps[1].includes('return to caller')],['A bare brief loses earlier constraints',outcome({caseId:0,x:0,y:0}).steps[0].includes('lacks earlier')]];
