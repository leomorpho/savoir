import {simulate,settings} from './model.js';
export {settings};
export const claims=[
 ["record first loses an effect",simulate({v0:1,v1:0,v2:1}).steps[2].text==='0 effects'],
 ["effect first repeats without stable ID",simulate({v0:0,v1:0,v2:0}).steps[2].text==='2 effects'],
 ["deduplicated repeat is safe",simulate({v0:0,v1:0,v2:1}).ok]
];
