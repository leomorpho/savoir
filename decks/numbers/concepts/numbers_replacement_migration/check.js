import {settings as controls,waves,size} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
export const claims=[
 ['Keeping the age mix needs rising arrivals',waves('growing').every((v,i,a)=>!i||v>a[i-1])],
 ['One intake is not repeated',waves('once')[1]===0&&waves('once')[2]===0],
 ['Filling a gap needs far fewer than the large plan',size('fill')<size('many')&&size('fill')>size('none')],
];
