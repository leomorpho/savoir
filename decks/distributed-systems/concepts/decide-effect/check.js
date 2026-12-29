import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["live changed input diverges",simulate({v0:0,v1:1,v2:1}).steps[2].bad],
 ["saved input still needs stable iteration",simulate({v0:1,v1:0,v2:1}).steps[2].bad]
];
