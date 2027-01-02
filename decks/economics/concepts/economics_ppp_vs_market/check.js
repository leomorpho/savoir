import {ledger,barber,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["a halved currency doubles the local cost of a dollar loan",ledger({rate:'halved'}).loan===2*ledger({rate:'held'}).loan],
 ["rent and food do not move with the rate",ledger({rate:'halved'}).rent===ledger({rate:'held'}).rent],
 ["more productive factories make haircuts dearer",barber({factory:'high',speed:'same'}).price>barber({factory:'low',speed:'same'}).price],
];
