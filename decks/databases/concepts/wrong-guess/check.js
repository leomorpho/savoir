import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['fresh basic statistics fix changed data but not correlation',simulate({cause:0,case:0,stats:1,index:0}).ok&&!simulate({cause:1,case:0,stats:1,index:1}).ok&&simulate({cause:1,case:0,stats:2,index:0}).ok]];
