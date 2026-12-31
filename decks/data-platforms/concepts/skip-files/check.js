import {scan,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['files that each span every day are all opened for one day',scan(figures.group).every],
 ['one day per file skips the other days',scan({split:'date'}).n===2],
 ['grouping by customer does not help a filter by date',scan({split:'customer'}).every],
];
