import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["retry cap alone still occupies workers",simulate({v0:0,v1:1,v2:1}).steps[0].bad],
 ["failed probe does not restore traffic",simulate({v0:1,v1:1,v2:0}).steps[2].text==='still unavailable']
];
