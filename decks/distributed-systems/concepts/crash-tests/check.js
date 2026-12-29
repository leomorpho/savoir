import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["middle crash repeats unprotected effect",simulate({v0:1,v1:0,v2:1}).steps[1].bad],
 ["stable IDs and real coverage pass",simulate({variant:1,v0:1,v1:1,v2:1}).ok]
];
