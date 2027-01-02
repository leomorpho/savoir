import {settings as controls,fund} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Spending every boom receipt leaves services short in a bad year',fund({save:'spend',rule:true}).paid<2],
 ['A fund helps only if its rule is followed',fund({save:'save',rule:true}).paid===2&&fund({save:'save',rule:false}).paid<2],
];
