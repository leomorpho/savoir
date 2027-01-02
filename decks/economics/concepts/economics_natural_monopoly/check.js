import {pipe,grid,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=rule=>pipe({...figures.cap,rule});
export const claims=[
 ['a price cap rewards savings and also skipped upkeep',run('cap').saved>0&&run('cap').cracks>0],
 ['a guaranteed return pushes towards too much spending',run('guaranteed').wasted>0],
 ['checked upkeep keeps the pipe sound',run('checked').sound],
 ['one network can carry several sellers',grid({wires:'one',sellers:'many'}).choice&&!grid({wires:'one',sellers:'many'}).waste],
];
