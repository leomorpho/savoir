import {settings as controls,lives,mean,where} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['Childhood deaths move the average much more than late ones',mean(lives('none'))-mean(lives('child'))>3*(mean(lives('none'))-mean(lives('late')))],
 ['Survivors of childhood still grow old',lives('child').slice(4).every(v=>v>70)],
 ['A match at 80 points to younger ages',where('same')==='young'&&where('behind')==='old'],
];
