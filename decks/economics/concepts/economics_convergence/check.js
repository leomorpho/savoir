import {settings as controls,gap,average} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const faster={growth:'faster'};
export const claims=[
 ['A slightly faster follower closes the gap slowly',gap(faster,1)<gap({growth:'equal'},1)&&gap(faster,1)>10&&gap(faster,6)<gap(faster,1)],
 ['The average rises most when best methods and most workers meet',[[false,false],[true,false],[false,true]].every(([factory,move])=>average({factory,move})<average({factory:true,move:true}))],
];
