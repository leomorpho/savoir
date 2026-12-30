import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=more=>sim({...figures.run,...more}),night=more=>sim({...figures.night,...more});
export const claims=[
 ['a sound but illiquid bank cannot pay everyone who rushes',run().short>0],
 ['insurance removes the rush',run({insured:true}).short===0],
 ['a loan on good assets stops the forced sales',sim({...figures.lend,lender:true}).short===0],
 ['a small loss becomes a large one when overnight money leaves',100-20-75===5&&night().short>5],
 ['a backstop on true value leaves only the real loss',night({lender:true}).short===5],
];
