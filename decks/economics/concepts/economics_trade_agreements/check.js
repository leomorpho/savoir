import {sim,promise,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['inside the shared market there is no paperwork',sim(figures.road).wait===0],
 ['outside it a zero tariff still leaves a wait',sim({...figures.road,route:0}).wait>0],
 ['a treaty works only when partners would respond',promise({treaty:true,respond:true,lobby:3}).holds&&!promise({treaty:true,respond:false,lobby:3}).holds],
];
