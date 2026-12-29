import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Per-call success permits a repeating run to continue',outcome({caseId:0,x:0,y:1}).steps[1].includes('run continues')],['No-progress detection does not stop useful progress',outcome({caseId:1,x:2,y:1}).steps[1].includes('no stop')]];
