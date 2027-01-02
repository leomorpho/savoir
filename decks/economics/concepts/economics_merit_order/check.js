import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=more=>sim({...figures.stack,...more});
export const claims=[
 ['with gas needed, wind receives the gas-set price',run({wind:80}).windGets===run({wind:80}).price&&run({wind:80}).gasNeeded],
 ['enough wind removes gas and the price can fall',!run({wind:100}).gasNeeded&&run({wind:100}).price<run({wind:80}).price],
 ['paying each bid does not keep wind at its low cost',run({pay:'bid'}).windGets>1],
 ['a fixed contract limits the windfall',!run({deal:'fixed',gas:10}).windfall],
];
