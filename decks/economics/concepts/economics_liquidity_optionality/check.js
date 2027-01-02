import {sim,backup,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=more=>sim({...figures.bill,...more});
export const claims=[
 ['high total wealth without cash can still force a sale',run().forced],
 ['a reserve that covers the bill avoids it',run({reserve:6}).ok],
 ['a credit line can be cut in a recession',run({credit:true}).forced&&!run({credit:true,recession:false}).forced],
 ['cash does not depend on new approval',backup({place:'cash'}).ok&&!backup({place:'credit'}).ok],
];
