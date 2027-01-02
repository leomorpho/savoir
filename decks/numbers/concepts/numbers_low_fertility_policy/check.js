import {plan,cost,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['moving a birth earlier raises next year without raising the total',plan({response:'earlier'}).next>plan({response:'none'}).next&&plan({response:'earlier'}).total===plan({response:'none'}).total],
 ['some payments can add births',plan({response:'extra'}).total>plan({response:'none'}).total],
 ['shared care lowers the mother’s cost',cost({care:'shared',childcare:'none'})<cost({care:'mother',childcare:'none'})],
];
