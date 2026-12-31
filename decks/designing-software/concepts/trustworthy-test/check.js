import {gate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>gate({...figures.gate,...c});
export const claims=[
 ['rerunning until green lets a real race through',run({}).shipped],
 ['reading the failure stops it',!run({red:'read'}).shipped],
 ['a blocking flaky test holds a good change when failures are read',run({red:'read'}).held],
 ['quarantine frees the good change',!run({red:'read',flaky:'aside'}).held&&!run({red:'read',flaky:'aside'}).shipped],
 ['quarantine loses coverage when the test is the only guard',run({red:'read',flaky:'aside',covers:'same'}).shipped],
];
