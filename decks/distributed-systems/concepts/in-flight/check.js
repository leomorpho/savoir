import {simulate,states} from './model.js';
export const settings=()=>states();
export const claims=[
 ["slow work fills even larger pool",simulate({v0:1,v1:1,v2:0}).steps[1].bad],
 ["admission bounds work",simulate({v0:1,v1:0,v2:1}).ok]
];
