import {run,settings as fields} from './model.js';
export const settings=s=>fields(s).reduce((setups,[key,,values])=>
 setups.flatMap(setup=>values.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a shadow run causes no user reaction at all',!run({release:'shadow'}).seen&&run({release:'shadow'}).hurt===0],
 ['a small live share limits how many are hurt',run({release:'canary'}).hurt>0&&run({release:'canary'}).hurt<run({release:'all'}).hurt],
 ['one average hides harm to the small group',run({release:'canary',read:'average'}).hidden&&!run({release:'canary',read:'groups'}).hidden],
 ['most users are happy, so the harmed group is the minority',run({release:'all'}).happy>2*run({release:'all'}).hurt],
];
