import {run,settings as fields} from './model.js';
export const settings=s=>fields(s).flatMap(([key,,values])=>values.map(([value])=>({[key]:value})));
export const claims=[
 ["A trial favors cheaper training",run(0).large===4&&run(0).small===5&&run(0).result===0],
 ["Two batches break even",run(1).large===run(1).small&&run(1).result===1],
 ["Heavy use covers training",run(2).small===8&&run(2).large===10&&run(2).result===2]
];
