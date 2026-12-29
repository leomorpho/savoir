import {simulate,spec,tasks} from './model.js';
export const settings=s=>spec.controls[0].values.flatMap((_,a)=>spec.controls[1].values.map((_,b)=>({[spec.controls[0].key]:a,[spec.controls[1].key]:b})));
export const claims=[['found rows cannot lock an empty slot',!simulate({guard:0,importer:0,room:7}).ok],['constraint covers a writer bypassing locks',simulate({guard:2,importer:1,room:7}).ok&&!simulate({guard:1,importer:1,room:7}).ok]];
