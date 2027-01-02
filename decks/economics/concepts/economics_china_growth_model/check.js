import {settings as controls,ADDS,net,spend} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['Each later road adds less',ADDS.every((v,i)=>!i||v<ADDS[i-1])],
 ['Building past the last useful road lowers the gain',net(3,2)>net(4,2)&&net(2,3.5)>net(3,3.5)],
 ['A fair return lets households spend more',spend({rate:'fair'})>spend({rate:'low'})],
];
