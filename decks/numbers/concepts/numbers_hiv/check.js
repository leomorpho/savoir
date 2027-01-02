import {settings as controls,flows} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const on=flows({treat:'on',supply:'steady'}),off=flows({treat:'off',supply:'steady'});
export const claims=[
 ['Treatment narrows both flows',on.in<off.in&&on.out<off.out],
 ['The total rises while new cases fall',on.in>on.out&&on.in<off.in],
 ['A supply break loses the gains',flows({treat:'on',supply:'broken'}).in===off.in],
];
