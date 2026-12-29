import {spec,outcome} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,x)=>spec.controls[1].values.map((_,y)=>({x,y})));
export const claims=[
['Live similar-name retrieval can return the wrong item',outcome({caseId:0,x:2,y:0}).steps[2].includes('another item')],['An archive has the wrong date for a current question',outcome({caseId:0,x:1,y:1}).steps[2].includes('wrong date')]];
