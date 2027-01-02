import {levy,payslip,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a high profit tax can push profit away here',levy({...figures.office,high:true}).moves],
 ['land stays at a high rate',!levy({land:true,high:true}).moves],
 ['fast withdrawal leaves little of the extra pay',payslip(figures.shifts).kept<payslip({fast:false}).kept],
 ['slow withdrawal reaches more homes',payslip({fast:false}).reach>payslip(figures.shifts).reach],
];
