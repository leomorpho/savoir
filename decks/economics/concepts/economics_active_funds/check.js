import {luck,test,group,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['chance alone leaves streaks',luck(figures.flips).winners>=1&&luck({pool:64}).winners>luck(figures.flips).winners],
 ['after fees the active group trails the market',group({}).active<group({}).index&&group({research:'better'}).active<group({}).index],
 ['a tilted fund can look ahead of the broad market without skill',test({}).gap>0&&test({bench:'tilted',fees:true}).gap<=0],
];
