import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["insertion above an offset repeats a row",run(0,0).repeat],
 ["a timestamp alone loses peers at a tie",run(1,2).skip],
 ["a unique boundary survives insertion above",!run(2,0).repeat&&!run(2,0).skip]
];
