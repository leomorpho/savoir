import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["a pending exclusive change blocks later queries",run(0,0).blocked],
 ["removing the pending change releases later queries",!run(1,0).blocked]
];
