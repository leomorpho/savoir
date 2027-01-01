import {run,settings as fields} from './model.js';
export const settings=s=>fields(s).flatMap(([key,,values])=>values.map(([value])=>({[key]:value})));
export const claims=[
 ["A fixed batch admits no new work",run(0).parts===0&&run(0).result===0],
 ["A full prompt delays output",run(1).turns.every(x=>x==="read")&&run(1).result===1],
 ["A split prompt gives each a turn",run(2).turns.join()==="read,token"&&run(2).result===2]
];
