import {passes,recorded,WAVES,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['delay carries a person past the peak',passes({delay:true})&&!passes({delay:false})],
 ['each crisis rises and then eases',WAVES.every(w=>w.at(-1)<Math.max(...w)&&w[0]<Math.max(...w))],
 ['unrecorded deaths lower a reported figure',recorded({full:10,gap:3})<10],
];
