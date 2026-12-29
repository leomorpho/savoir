import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["two replacements from the same read lose one increment",run(0,0).final===11],
 ["atomic addition preserves both increments",run(1,0).final===12],
 ["version rejection and retry preserves both increments",run(2,0).final===12]
];
