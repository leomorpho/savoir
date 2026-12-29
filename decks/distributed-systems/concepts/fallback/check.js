import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["shared backup fails with main",simulate({v0:0,v1:1,v2:1}).steps[1].bad],
 ["allowing uncertain access is unsafe",simulate({v0:1,v1:1,v2:0}).steps[2].bad]
];
