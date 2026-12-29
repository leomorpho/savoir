import {simulate as s} from "./model.js";
export {settings} from "../../network.js";
export const claims=[
 ["local indexes require every shard",!s({a:0,b:0}).complete&&s({a:0,b:1}).complete],
 ["asynchronous global indexing can lag",!s({a:1,b:2}).fresh&&s({a:2,b:2}).fresh],
 ["asking every part finds everything with any index",[0,1,2].every(a=>s({a,b:1}).complete&&s({a,b:1}).fresh)]
];
