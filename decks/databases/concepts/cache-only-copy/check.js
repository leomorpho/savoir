import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["confirmation from cache alone can lose work",!run(0,0).safe],
 ["waiting for durable storage closes the loss window",run(1,0).safe],
 ["a cart kept only in cache is lost in any crash",!run(0,0).safe&&!run(0,1).safe],
 ["a later database write protects only after the copy",!run(2,0).safe&&run(2,1).safe]
];
