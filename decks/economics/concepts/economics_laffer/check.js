import {move,top,curve,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['past the peak a cut raises revenue',move({...figures.hill,change:-1}).gain>0],
 ['below the peak a cut loses revenue',move({at:2,change:-1}).gain<0],
 ['an escape route moves the peak to a lower rate',top({open:true,rate:1}).peak<top(figures.door).peak],
 ['nothing is raised at either end',[true,false].every(o=>curve(o)[0]===0&&curve(o)[5]===0)],
];
