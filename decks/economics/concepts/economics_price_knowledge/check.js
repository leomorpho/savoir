import {stall,mine,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["a cap brings no extra water",stall({rule:'cap',aid:'voucher'}).trucks===0],
 ["a free price alone shuts out the person in need",!stall({rule:'free',aid:'none'}).needy&&stall({rule:'free',aid:'voucher'}).needy],
 ["the plumber responds to price without being told why",mine({price:'moves',told:'no'}).saves],
];
