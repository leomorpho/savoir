import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["uncached repeated absence reaches the source every time",run(1,0).db===5],
 ["remembering absence cuts repeated source reads",run(1,1).db===2],
 ["a permanent negative hides new data",run(1,2).hidden]
];
