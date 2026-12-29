import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["independent sequences spread retries",s({a:2,b:2,v:1}).spread],
 ["shared seeds recreate synchronized arrivals",!s({a:2,b:1,v:1}).spread]
];
