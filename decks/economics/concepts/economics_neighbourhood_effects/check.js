import {years,study,move,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a younger child gets more years in the new area',years(5)>years(15)],
 ['comparing families who chose mixes in their head start',study({how:'choose',compare:'lost'}).shown>study({how:'lottery',compare:'lost'}).shown],
 ['search help changes who moves',!move({}).moved&&move({help:true}).moved],
];
