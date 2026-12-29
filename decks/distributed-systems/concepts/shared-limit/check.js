import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["local full limits exceed a shared budget",!s({a:0,b:0}).safe],
 ["fixed shares strand quota under skew",!s({a:1,b:1}).used&&s({a:2,b:1}).used]
];
