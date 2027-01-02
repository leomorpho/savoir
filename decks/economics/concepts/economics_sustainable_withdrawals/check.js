import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=more=>sim({...figures.rule,...more});
export const claims=[
 ['a share of the balance keeps it above zero while income shrinks below essentials',run().rows.at(-1).bal>0&&!run().paid],
 ['a fixed amount protects spending and takes more from savings',run({rule:'fixed'}).paid&&run({rule:'fixed'}).rows.at(-1).bal<run().rows.at(-1).bal],
 ['dependable income can cover part of the need',run({pension:true}).paid],
];
