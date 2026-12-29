import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["a healthy service without workers preserves work but cannot advance",s({a:0,b:0}).durable&&!s({a:0,b:0}).progress],
 ["workers and healthy service permit progress",s({a:1,b:0}).progress]
];
