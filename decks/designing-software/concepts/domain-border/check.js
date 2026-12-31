import {apply,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['one shared customer spreads Billing’s rule to Support',apply(figures.customer).turnedAway],
 ['separate models keep the rule in Billing',apply({...figures.customer,model:'own'}).fine],
 ['a rule both must follow drifts if copied',apply({model:'own',change:'rate'}).differ&&apply({model:'shared',change:'rate'}).fine],
];
