import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const at=swing=>sim({...figures.drag,swing}).end;
export const claims=[
 ['with a zero average, a bigger swing leaves less money',[10,20,30,40].every((s,i,a)=>at(s)<100&&(!i||at(s)<at(a[i-1])))],
 ['a 50 percent gain and loss leave three quarters',Math.round(sim({swing:50}).path[2])===75],
 ['swapping the order of the years changes nothing without cash flows',Math.abs(sim({swing:30}).end-sim({swing:30,down:true}).end)<1e-9],
];
