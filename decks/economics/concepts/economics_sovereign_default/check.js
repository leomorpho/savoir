import {cost,danger,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['many bonds at home make default cost more',cost({...figures.bill,many:true}).fallout>cost(figures.bill).fallout],
 ['with this bill that changes which hurts less',cost(figures.bill).fallout<figures.bill.burden&&cost({...figures.bill,many:true}).fallout>figures.bill.burden],
 ['own money lowers the risk of running short',danger({...figures.twins,own:true}).risk<danger(figures.twins).risk],
 ['but carries an inflation risk',danger({own:true,tax:false}).inflation],
];
