import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["hard kill prevents configured cleanup",!s({a:1,b:1}).clean],
 ["cooperative observation can release resources",s({a:0,b:1}).noticed&&s({a:0,b:1}).clean]
];
