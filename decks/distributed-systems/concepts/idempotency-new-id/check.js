import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["memory ID fails after crash",simulate({v0:1,v1:1,v2:1}).steps[1].bad],
 ["too-wide scope discards new intention",simulate({v0:2,v1:0,v2:1}).steps[2].bad],
 ["durable scoped identity works",simulate({v0:2,v1:1,v2:1}).ok]
];
