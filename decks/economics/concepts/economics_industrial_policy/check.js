import {settings as controls,guard} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Both an end and a test are needed in this sketch',guard({end:true,bar:true})&&!guard({end:true,bar:false})&&!guard({end:false,bar:true})],
];
