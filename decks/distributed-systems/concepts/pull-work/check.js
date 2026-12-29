import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["pull one prevents private backlog",s({a:1,b:1}).room&&!s({a:2,b:1}).room],
 ["a bound and a buffer are different",s({a:1,b:1}).buffer&&!s({a:1,b:2}).buffer]
];
