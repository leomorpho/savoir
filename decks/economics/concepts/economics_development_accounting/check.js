import {settings as controls,room,total} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Tracking gets more from the same looms',room({track:true}).working>room({track:false}).working],
 ['New looms without tracking still stand partly idle',room({track:false,extra:true}).working<room({track:false,extra:true}).looms],
 ['Total output rises when the stronger firm holds the looms',total({to:'strong'})>total({to:'split'})&&total({to:'split'})>total({to:'weak'})],
];
