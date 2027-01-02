import {settings as controls,lifetime,wider,ready} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['More births raise lifetime risk at the same risk per birth',lifetime(1,5)>lifetime(1,2)&&lifetime(1,2)>lifetime(1,1)],
 ['The lifetime gap widens only with more births than the other place',wider(5)&&!wider(2)&&!wider(1)],
 ['Only care with transport treats the emergency',ready({care:'full'})&&!ready({care:'helper'})&&!ready({care:'visit'})],
];
