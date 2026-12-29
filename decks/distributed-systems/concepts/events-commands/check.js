import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["event schema remains a dependency",simulate({v0:1,v1:0,v2:1}).steps[0].bad],
 ["coordinator and deadline detect missing work",simulate({v0:1,v1:1,v2:1}).ok]
];
