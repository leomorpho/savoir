import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["leader-only acknowledgement can be lost",simulate({v0:0,v1:0,v2:1}).steps[2].bad],
 ["majority survives with right takeover",simulate({v0:1,v1:0,v2:1}).ok],
 ["all-copy acknowledgement blocks on slow follower",simulate({v0:2,v1:0,v2:1}).steps[0].bad]
];
