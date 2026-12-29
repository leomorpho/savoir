import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["independent edits are concurrent",!s({a:0,b:1}).causal],
 ["seeing the other edit establishes causality",s({a:1,b:1}).causal&&s({a:2,b:1}).causal]
];
