import {simulate,states} from './model.js';
export const settings=()=>states();
export const claims=[
 ["indirect probe bypasses a local cut",simulate({variant:0,v0:1,v1:0,v2:0}).steps[1].text==='target replies'],
 ["a temporary stall needs suspicion",simulate({v0:1,v1:0,v2:1}).steps[2].bad&&!simulate({v0:1,v1:1,v2:1}).steps[2].bad]
];
