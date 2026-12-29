import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Private access plus free send exposes a theft path',outcome({caseId:0,x:0,y:0}).steps[2].includes('Private data sent')],['A runtime block prevents outbound sends',outcome({caseId:0,x:0,y:2}).steps[2].includes('blocked by code')]];
