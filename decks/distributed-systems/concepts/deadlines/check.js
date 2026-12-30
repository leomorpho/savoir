import {simulate,states} from './model.js';
export const settings=()=>states();
export const claims=[
 ["deadline needs enforcement below",simulate({v0:1,v1:0,v2:1}).steps[2].bad],
 ["all three safeguards bound work",simulate({v0:1,v1:1,v2:1}).ok]
];
