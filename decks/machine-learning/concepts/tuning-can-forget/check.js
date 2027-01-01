import {run,settings as fields} from './model.js';
export const settings=s=>fields(s).flatMap(([key,,values])=>values.map(([value])=>({[key]:value})));
export const claims=[
 ["Code practice alone leaves invoices failing",run(0).code&&!run(0).invoices&&run(0).result===0],
 ["Narrow tuning loses code here",!run(1).code&&run(1).invoices&&run(1).result===1],
 ["The mixed run passes both tests",run(2).code&&run(2).invoices&&run(2).result===2]
];
