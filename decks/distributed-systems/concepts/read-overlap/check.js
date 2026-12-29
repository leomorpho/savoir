import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["two writes and two reads overlap in three copies",s({a:1,b:1}).overlap],
 ["two writes and one read can be disjoint",!s({a:1,b:0}).overlap]
];
