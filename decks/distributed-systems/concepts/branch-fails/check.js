import {simulate,states} from './model.js';
export const settings=()=>states();
export const claims=[
 ["raising leaves siblings running",simulate({v0:0,v1:1,v2:1}).steps[1].text==='still running'],
 ["independent letters need collection",simulate({variant:1,v0:2,v1:1,v2:1}).ok]
];
