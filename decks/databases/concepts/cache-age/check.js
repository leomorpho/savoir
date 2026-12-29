import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["restarting the outer clock extends the original deadline",run(0,0).stale],
 ["carrying age respects the original deadline",!run(1,0).stale],
 ["a copy can be wrong before expiry",run(1,0).old]
];
