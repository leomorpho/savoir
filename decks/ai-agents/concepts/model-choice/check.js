import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Service-error fallback misses wrong records',outcome({caseId:0,x:0,y:0}).steps[2].includes('unexamined')],['Record checks route a detected wrong answer to backup',outcome({caseId:0,x:1,y:0}).steps[2].includes('Stronger model')]];
