import {records,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['records written only on success leave out the work that never completed',!records({keep:'finish'}).seen&&records({keep:'finish'}).kept===4],
 ['totals show that something is wrong but not which group',records({keep:'count'}).seen&&!records({keep:'count'}).which],
 ['a record per attempt with its context says which group is stuck',records({keep:'try'}).which],
];
