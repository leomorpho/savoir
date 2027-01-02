import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['on a shared street walker and car can meet',sim(figures.cross).meet],
 ['separated paths stop the meeting',!sim({...figures.cross,path:1}).meet],
 ['lower speed lightens the harm where they meet',sim({speed:1,path:0}).harm==='lighter'],
];
