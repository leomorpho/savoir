import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["stable partitions move fewer keys",simulate({v0:1,v1:1,v2:1}).steps[0].text==='2 keys move'],
 ["copying before routing preserves reads",simulate({v0:1,v1:1,v2:1}).ok&&!simulate({v0:1,v1:0,v2:1}).ok]
];
