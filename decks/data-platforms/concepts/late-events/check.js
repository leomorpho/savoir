import {count,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['counting by arrival puts the sale in the wrong hour',count(figures.clocks).ten===2&&count(figures.clocks).eleven===2],
 ['counting by sale time and replacing the total gives the true totals',count({rule:'fix'}).fine],
 ['dropping a late receipt leaves the published hour short',count({rule:'drop'}).ten===2&&count({rule:'drop'}).eleven===1],
];
