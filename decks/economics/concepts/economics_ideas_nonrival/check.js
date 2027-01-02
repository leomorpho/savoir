import {settings as controls,share,research} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['A design raises every share, an extra farmer shrinks the crowded one',share({add:'design'})>share({add:'nothing'})&&share({add:'farmer'})<share({add:'nothing'})],
 ['Without support the discovery is not made',!research({support:'none'}).done],
 ['A patent pays for it but blocks follow-on use',research({support:'patent'}).done&&!research({support:'patent'}).open],
];
