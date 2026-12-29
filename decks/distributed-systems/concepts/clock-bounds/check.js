import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["overlap gives no order",!simulate({v0:1,v1:0,v2:1}).ok],
 ["narrow error and separated events give order",simulate({v0:1,v1:1,v2:1}).ok]
];
