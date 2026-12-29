import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["separate sites still share all-at-once rollout risk",s({a:1,b:0}).separated&&!s({a:1,b:0}).staged],
 ["staged rollout cannot isolate a shared rack",!s({a:0,b:1}).separated&&s({a:0,b:1}).staged],
 ["full copies cannot carry a lost one",s({a:1,b:2}).staged&&!s({a:1,b:2}).capacity]
];
