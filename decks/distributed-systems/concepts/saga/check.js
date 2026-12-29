import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["one-shot compensation may fail after a crash",!s({a:1,b:0,mode:1,v:1}).reliable],
 ["durable compensation is a new action",s({a:1,b:1,mode:1,v:1}).undo&&s({a:1,b:1,mode:1,v:1}).reliable]
];
