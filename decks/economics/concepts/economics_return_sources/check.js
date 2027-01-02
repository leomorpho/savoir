import {split,decade,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=use=>split({...figures.issue,use});
export const claims=[
 ['profit up and shares up in proportion leaves earnings per share flat',run('little').profit===120&&run('little').shares===120&&run('little').eps===1],
 ['new shares help if the money later raises earnings per share',run('lot').more],
 ['a falling multiple can offset growth and dividends',decade({multiple:8}).lost],
];
