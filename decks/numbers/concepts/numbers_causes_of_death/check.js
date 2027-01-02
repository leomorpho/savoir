import {settings as controls,ranking,fair} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['Grouping decides which cause leads',[5,6].every(h=>ranking('together',h)[0][0]==='All cancers'&&ranking('apart',h)[0][0]==='Heart')],
 ['Protection is tested with rates at the same old ages',fair({measure:'rate',ages:'old'})&&!fair({measure:'rank',ages:'old'})&&!fair({measure:'rate',ages:'all'})],
];
