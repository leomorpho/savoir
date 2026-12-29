import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["parallel handling breaks stored order",simulate({v0:1,v1:0,v2:1}).steps[1].bad],
 ["skipping failure breaks effect order",simulate({v0:1,v1:1,v2:0}).steps[2].bad]
];
