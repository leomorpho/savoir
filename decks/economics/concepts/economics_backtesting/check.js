import {search,honest,trade,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['trying more rules finds a better looking winner by luck',search({tried:200}).best>search({tried:20}).best&&search({tried:20}).best>search({tried:1}).best],
 ['the winner does not keep its edge on fresh prices',search({tried:200}).fresh<search({tried:200}).best],
 ['data used to change a rule are not independent',!honest({touch:true,report:true}).independent],
 ['using unpublished profits and free trading flatters',trade({}).net>trade({late:true,costs:true}).net],
];
