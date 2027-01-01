import {run,settings as fields} from './model.js';
export const settings=s=>fields(s).flatMap(([key,,values])=>values.map(([value])=>({[key]:value})));
export const claims=[
 ["Math alone cannot beat the transfer",run(0).time===4&&run(0).result===0],
 ["A wider bus exposes the arithmetic limit",run(1).time===3&&run(1).result===1],
 ["Both keep pace",run(2).time===2&&run(2).result===2]
];
