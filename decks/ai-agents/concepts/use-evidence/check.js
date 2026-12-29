import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Cutting the exception changes the conclusion',outcome({caseId:0,x:1,y:1}).steps[2].includes('Exception cut')],['Context placement changes whether evidence is buried',outcome({caseId:0,x:2,y:0}).steps[1].includes('buried')&&outcome({caseId:0,x:2,y:1}).steps[1].includes('beside')]];
