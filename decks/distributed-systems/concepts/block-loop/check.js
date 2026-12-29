import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["async alone does not unblock the loop",simulate({v0:0,v1:0,v2:1}).steps[2].bad],
 ["thread frees I/O loop",simulate({v0:0,v1:1,v2:0}).ok],
 ["process suits CPU work",simulate({variant:1,v0:1,v1:2,v2:0}).ok]
];
