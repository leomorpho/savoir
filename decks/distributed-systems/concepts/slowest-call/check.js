import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["parallel all-required waits for a critical straggler",!s({a:0,b:0}).fast],
 ["an optional fallback removes a slow dependency",s({a:1,b:1}).fast]
];
