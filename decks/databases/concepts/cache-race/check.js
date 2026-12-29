import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["an unchecked late fill resurrects the old version",run(0,0).stale],
 ["generation checks refuse late old fills",!run(1,0).stale],
 ["a fill completed before delete does not survive it",run(0,1).cache===0]
];
