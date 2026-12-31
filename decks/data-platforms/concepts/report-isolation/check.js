import {open,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a report on the sales records makes checkout wait although it changes nothing',open({plan:'sales'}).waits],
 ['a till that asks the old copy repeats what already happened',open({plan:'copy'}).twice],
 ['heavy reads on the copy and decisions on the current records do neither',open({plan:'split'}).fine],
];
