import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["local seat sale can oversell",simulate({v0:0,v1:1,v2:0}).steps[0].bad],
 ["stale counts may favor availability",simulate({variant:1,v0:1,v1:1,v2:1}).ok]
];
