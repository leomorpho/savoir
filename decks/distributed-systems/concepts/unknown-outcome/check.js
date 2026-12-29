import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["lost request and lost reply have different remote states",!s({a:0,b:1}).done&&s({a:1,b:1}).done],
 ["work can remain ongoing after timeout",s({a:2,b:1}).pending]
];
