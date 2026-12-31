import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a low CPU stays green while users are not served',['wrong','lost'].every(fault=>sim({fault,good:'cpu'}).blind)],
 ['a success reply hides a wrong total',sim({fault:'wrong',good:'reply'}).blind&&sim({fault:'wrong',good:'total'}).red],
 ['a check at the server misses a reply lost after it',sim({fault:'lost',good:'total'}).blind&&sim({fault:'lost',good:'reply'}).red],
 ['with no fault every measure is green',['cpu','reply','total'].every(good=>!sim({fault:'none',good}).red)],
];
