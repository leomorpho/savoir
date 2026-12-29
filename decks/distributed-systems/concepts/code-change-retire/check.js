import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["waiting runs need matching code",simulate({v0:0,v1:0,v2:0}).steps[2].bad],
 ["expired histories permit retirement",simulate({variant:1,v0:1,v1:1,v2:1}).ok]
];
