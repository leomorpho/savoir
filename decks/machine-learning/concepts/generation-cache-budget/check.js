import {run,settings as fields} from './model.js';
export const settings=s=>fields(s).flatMap(([key,,values])=>values.map(([value])=>({[key]:value})));
export const claims=[
 ["Short histories leave room",run(0).free===2&&run(0).result===0],
 ["Two medium histories fill memory",run(1).free===0&&run(1).result===1],
 ["One long history blocks the next",run(2).admitted===1&&run(2).free===1&&run(2).result===2]
];
