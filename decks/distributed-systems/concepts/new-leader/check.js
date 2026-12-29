import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["log comparison blocks a stale candidate",!s({a:1,b:1,v:0}).elected],
 ["first-reply majority can lose a confirmed write",s({a:1,b:0,v:0}).elected&&!s({a:1,b:0,v:0}).safe]
];
