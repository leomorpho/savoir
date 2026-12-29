import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["a saved prompt is not a saved answer",!s({a:2,b:1}).recorded&&s({a:1,b:1}).recorded],
 ["saved plans do not deduplicate non-idempotent actions",!s({a:1,b:0,mode:1}).stable]
];
