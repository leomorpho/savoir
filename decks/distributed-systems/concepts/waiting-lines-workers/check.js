import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["too much concurrency creates a flood",s({a:2,b:0}).flood],
 ["faster shared capacity and excess concurrency are distinct",s({a:1,b:1}).faster&&!s({a:1,b:1}).flood]
];
