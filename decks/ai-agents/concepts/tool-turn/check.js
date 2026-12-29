import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Wrong result IDs leave an open request',outcome({caseId:0,x:2,y:1}).steps[2].includes('open request')],['Failure and timeout can both close a turn',outcome({caseId:1,x:1,y:2}).steps[2].includes('complete evidence')]];
