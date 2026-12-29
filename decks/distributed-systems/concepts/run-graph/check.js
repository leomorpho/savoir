import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["report counts can open a join too early",s({a:0,b:0}).ready&&!s({a:0,b:0}).complete],
 ["distinct identities ignore duplicate reports",!s({a:1,b:0}).ready&&s({a:1,b:1}).ready]
];
