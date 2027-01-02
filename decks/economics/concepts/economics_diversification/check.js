import {sim,job,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const share=add=>sim({add}).share;
export const claims=[
 ['a second fund of the same firms raises the exposure',share('fund')>share('none')],
 ['a second account does not lower it',share('account')===share('none')],
 ['money resting on other risks lowers it',share('other')<share('none')],
 ['employer shares and pay fail together',job({hold:'employer'}).both&&!job({hold:'broad'}).both],
];
