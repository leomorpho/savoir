import {settings as controls,alike,matches} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['A lottery over enough villages evens the groups',alike({assign:'lottery',villages:12})&&!alike({assign:'lottery',villages:2})&&!alike({assign:'choose',villages:12})],
 ['A test matches the plan only with its runner and place',matches({runner:'government',where:'planned'})&&!matches({runner:'charity',where:'planned'})&&!matches({runner:'government',where:'pilot'})],
];
