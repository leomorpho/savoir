import {door,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a saved list with no limit lets a cancelled card in',door(figures.cached).harm],
 ['a time limit stops it after the limit',!door({...figures.cached,rule:'hour'}).harm],
 ['but it still lets a cancelled card in within the limit',door({rule:'hour',who:'left',after:30}).harm],
 ['refusing everything offline is safe but blocks staff',door({rule:'never',who:'staff',after:30}).blocked&&!door({rule:'never',who:'left',after:30}).harm],
];
