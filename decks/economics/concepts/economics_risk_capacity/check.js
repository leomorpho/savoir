import {due,plan,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a near bill can force a sale before recovery',due(figures.date).forced],
 ['a long horizon lets this path recover',!due({...figures.date,when:'later'}).forced],
 ['someone able to afford a loss may still sell in panic',plan({can:2,nerve:0,stake:2}).afford&&!plan({can:2,nerve:0,stake:2}).holds],
];
