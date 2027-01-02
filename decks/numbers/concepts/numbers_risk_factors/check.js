import {settings as controls,counted,pollution} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['Adding totals counts overlapping deaths twice',[2,3].every(b=>counted('sum',b)-counted('once',b)===b)],
 ['Years lost with children reverse the order',pollution({measure:'years',harms:'children'})[0]>6&&pollution({measure:'deaths',harms:'children'})[0]<6&&pollution({measure:'years',harms:'old'})[0]<6],
];
