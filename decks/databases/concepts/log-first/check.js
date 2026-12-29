import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["durable log restores an unwritten page",run(1,0).recovered&&!run(1,0).table],
 ["deleting the only durable log loses the change",!run(1,2).recovered],
 ["checkpoint makes a durable table copy",run(1,1).table]
];
