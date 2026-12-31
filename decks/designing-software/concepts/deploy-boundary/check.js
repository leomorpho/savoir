import {outcome,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a shared table lets a column rename break the other service',outcome(figures.shared).billingBreaks],
 ['an agreed interface keeps the rename private',!outcome({link:'call',event:'rename'}).billingBreaks],
 ['a required call links availability',outcome({link:'call',event:'down'}).ordersStop],
 ['a queue removes the need for both to be up',outcome({link:'queue',event:'down'}).fine],
];
