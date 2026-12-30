import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Changed recipient remains edited when reusing approval',outcome({caseId:0,x:1,y:0}).steps[1].includes('edited')],['Unchanged approved call executes directly',outcome({caseId:1,x:1,y:0}).steps[2].includes('executes')]];
