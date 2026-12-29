import {simulate,settings,plan} from './model.js';
export {settings};
const scheduled=plan({v0:1,v2:1});
export const claims=[
 ["a capable generator sends on time even during the stall",scheduled.every(r=>r.sent===r.due)],
 ["requests sent during the freeze wait for recovery",scheduled.slice(2,6).every(r=>r.done>=6)],
 ["an overloaded generator sends late",plan({v0:1,v2:0}).some(r=>r.sent>r.due)],
 ["closed arrivals hide a stall",simulate({v0:0,v1:1,v2:1}).steps[0].bad],
 ["honest load needs all three",simulate({v0:1,v1:1,v2:1}).ok]
];
