import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["a new group needs retained history",s({a:2,b:1}).kept&&!s({a:0,b:1}).kept],
 ["rewinding is separate from a new group",s({a:2,b:2}).replay&&!s({a:2,b:1}).replay]
];
