import {settings as controls,right,need} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['The verdict follows what the project delivered',right('arrived')==='met'&&right('stuck')==='missed'],
 ['A ruler needs taxpayers most when local taxes pay',need({funds:'local'})>need({funds:'half'})&&need({funds:'half'})>need({funds:'donor'})],
];
