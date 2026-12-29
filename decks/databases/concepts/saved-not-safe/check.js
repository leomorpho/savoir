import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['power cuts lose unflushed confirmations',!simulate({confirm:0,failure:1,record:1}).ok&&simulate({confirm:1,failure:1,record:1}).ok],['a process crash leaves operating system memory',simulate({confirm:0,failure:0,record:1}).ok]];
