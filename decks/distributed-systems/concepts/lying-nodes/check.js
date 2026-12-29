import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["a liar can approve both sides",simulate({v0:2,v1:0,v2:0}).steps[2].bad],
 ["ordinary honest voter cannot equivocate",!simulate({v0:0,v1:0,v2:0}).steps[2].bad],
 ["comparison detects but is not full BFT",simulate({v0:2,v1:1,v2:1}).ok]
];
