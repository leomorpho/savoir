import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["rare scattered fetches beat a whole pass in this model",run(0,0).cost<run(1,0).cost],
 ["fetching most rows through pointers loses",run(0,1).cost>run(1,1).cost],
 ["covering entries remove table visits",run(2,1).visits===0]
];
