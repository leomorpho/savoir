import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const open=sim({...figures.town,open:true});
export const claims=[
 ['savings spread over many homes can exceed the factory loss',open.saved>open.loss],
 ['the workers are worse off without a payment',open.workers<0],
 ['with imports barred there is no saving and no loss',sim(figures.town).saved===0&&sim(figures.town).loss===0],
];
