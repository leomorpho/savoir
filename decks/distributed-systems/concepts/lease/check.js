import {sim,figures} from './model.js';
const bools=[false,true],margins=[0,2,4];
export const settings=s=>(s.fixed.includes('margin')?[s.margin]:margins).flatMap(margin=>bools.flatMap(freeze=>bools.map(fence=>({margin,freeze,fence}))));
const run=(f,c)=>sim({...figures[f],...c});
export const claims=[
 ['stopping at the very end, a save lands after the lease',run('late').harm],
 ['stopping 2 s early fixes it when the clock is right, not when it runs slow',!run('late',{margin:2}).late&&run('late',{margin:2,slow:true}).harm],
 ['stopping 4 s early also covers the slow clock, and costs work when the clock is right',!run('late',{margin:4,slow:true}).late&&run('late',{margin:4}).used<run('late',{margin:2}).used],
 ['no margin and no clock covers a freeze after the check',margins.every(margin=>bools.every(slow=>run('freeze',{margin,slow}).harm))],
 ['only storage that refuses the old lease stops the late save',run('freeze').harm&&margins.every(margin=>!run('freeze',{margin,fence:true}).harm)],
];
