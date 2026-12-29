import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Averages hide the changing cases',outcome({caseId:0,x:2,y:0}).steps[2].includes('hidden')],['Paired results expose regression IDs',outcome({caseId:0,x:2,y:1}).steps[2].includes('IDs available')]];
