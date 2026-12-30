import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["recorded results rebuild variables",s({a:1,b:1,v:1}).rebuild&&!s({a:2,b:1,v:1}).rebuild],
 ["only an unfinished step needs an outside call",s({a:1,b:1,v:1}).next&&!s({a:1,b:0,v:1}).next&&s({a:1,b:0,v:0}).next]
];
