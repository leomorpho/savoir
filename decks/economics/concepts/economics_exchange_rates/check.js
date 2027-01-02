import {tags,bill,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a dollar price stays the same for the buyer when the currency falls',tags(figures.tags).buyer===100],
 ['the seller then earns more local money',tags(figures.tags).seller>100],
 ['a local price becomes cheaper abroad',tags({invoice:'local'}).buyer<100],
 ['an open bill can break the limit',!bill(figures.bill).safe],
 ['fixing half keeps it within this limit',bill({...figures.bill,lock:1}).safe],
];
