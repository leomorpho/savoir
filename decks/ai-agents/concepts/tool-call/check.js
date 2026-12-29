import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Permission without a request delivers no mail',outcome({caseId:0,x:0,y:1}).steps[2].includes('0 delivered')],['An executed real request delivers mail',outcome({caseId:0,x:1,y:1}).steps[2].includes('1 delivered')]];
