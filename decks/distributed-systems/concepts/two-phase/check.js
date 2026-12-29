import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["prepared participants block on missing decisions",!s({a:0,b:0}).done&&s({a:0,b:0}).consistent],
 ["a recovered decision permits completion",s({a:0,b:1}).done&&s({a:0,b:2}).done]
];
