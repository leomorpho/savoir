import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["hashing a single hot key keeps a hotspot",s({a:0,b:0}).hot],
 ["splitting a key requires a matching read route",s({a:2,b:1}).complete&&!s({a:2,b:0}).complete],
 ["asking every shard of a plain hash finds everything",s({a:0,b:1}).complete]
];
