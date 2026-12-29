import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['A correct search cannot repair an unscoped cache',outcome({caseId:0,x:1,y:0}).steps[2].includes('Other customer')],['Both scopes keep unauthorized data out',outcome({caseId:0,x:1,y:1}).steps[2].includes('only authorized')]];
