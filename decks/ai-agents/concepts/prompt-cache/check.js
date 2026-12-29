import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['A changing first block prevents warm-prefix reuse',outcome({caseId:0,x:0,y:1}).steps[1].includes('All input')],['A cache hit still generates a new reply',outcome({caseId:0,x:1,y:1}).steps[2].includes('New reply')]];
