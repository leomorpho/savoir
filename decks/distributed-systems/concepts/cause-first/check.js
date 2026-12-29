import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["early effect requires both controls",simulate({v0:0,v1:1,v2:1}).ok&&!simulate({v0:0,v1:1,v2:0}).ok],
 ["final agreement permits an orphan earlier",simulate({v0:0,v1:0,v2:0}).steps[1].bad&&!simulate({v0:0,v1:0,v2:0}).steps[2].bad]
];
