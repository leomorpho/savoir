import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Faster writing does not remove a long queue',outcome({caseId:0,x:2,y:1}).steps[0].includes('Queue 8')],['Streaming changes visibility not final completion time',outcome({caseId:0,x:0,y:0}).steps[2]===outcome({caseId:0,x:0,y:1}).steps[2]]];
