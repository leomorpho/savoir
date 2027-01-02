import {settings as controls,gaps,stops} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['Only nearly everyone with two doses stops spread',stops({reach:'nearly',doses:'two'})&&!stops({reach:'nearly',doses:'one'})&&!stops({reach:'most',doses:'two'})],
 ['A second dose leaves fewer gaps',['most','nearly'].every(reach=>gaps({reach,doses:'two'})<gaps({reach,doses:'one'}))],
];
