import {sim,path,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
const run=take=>sim({...figures.order,take});
export const claims=[
 ['with nothing taken out both orders end equal',Math.abs(run(0).gap)<1e-9],
 ['with withdrawals an early loss ends lower',run(5).gap>0&&run(10).gap>run(5).gap],
 ['a fall to 80, a withdrawal of 10, then a rise of a quarter leaves 87.50',(100*.8-10)*1.25===87.5],
 ['spending less after a loss leaves more',path({loss:30,early:true,take:10,trim:true}).end>path({loss:30,early:true,take:10}).end],
];
