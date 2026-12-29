import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Formatting accepts a semantically wrong refund',outcome({caseId:0,x:0,y:1}).steps[2].includes('published')],['Preserved lookup failure blocks publication',outcome({caseId:1,x:2,y:1}).steps[2].includes('blocked')]];
