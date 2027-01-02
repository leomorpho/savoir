import {cart,rents,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["a fixed list reports more than switching families pay",cart({basket:'fixed',shoppers:'switch'}).total>cart({basket:'fixed',shoppers:'switch'}).paid],
 ["the current basket matches spending",cart({basket:'now',shoppers:'switch'}).total===cart({basket:'now',shoppers:'switch'}).paid],
 ["more housing weight moves the headline further",rents({index:'owners',jump:'yes'}).rise>rents({index:'tenants',jump:'yes'}).rise],
];
