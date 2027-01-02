import {pool,study,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['optional cover with a price rise unravels',pool(figures.exit).unravels],
 ['requiring everyone keeps the pool',!pool({...figures.exit,all:true}).unravels],
 ['a small study can miss a real modest effect',!study(figures.range).found],
 ['a large one can detect it',study({...figures.range,large:true}).found],
];
