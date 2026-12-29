import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["a healthy follower can return an old value",!s({a:0,b:0}).monotonic],
 ["a minimum version gate prevents returning an old value",s({a:0,b:1}).monotonic],
 ["a follower that is down gives no answer",!s({a:2,b:1,v:1,mode:0}).available]
];
