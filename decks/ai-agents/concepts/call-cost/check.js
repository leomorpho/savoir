import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Full history costs more input than relevant history',outcome({caseId:0,x:0,y:1}).steps[0].includes('120')&&outcome({caseId:0,x:1,y:1}).steps[0].includes('40')],['Ignoring reasoning omits generated work',outcome({caseId:0,x:1,y:0}).steps[1].includes('omits 30')]];
