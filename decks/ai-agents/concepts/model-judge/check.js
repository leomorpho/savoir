import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['The winner flips under position bias after swapping',outcome({caseId:0,x:1,y:0}).steps[1].includes('flips')],['Length preference can survive both orders',outcome({caseId:1,x:1,y:0}).steps[1].includes('either order')]];
