import {sim,figures,settings as controls} from './model.js';
const bools=[false,true],margins=[0,2,4];
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(f,c)=>sim({...figures[f],...c});
export const claims=[
 ['stopping at the very end, a save lands after the lease',run('late').harm],
 ['stopping 2 s early fixes it when the clock is right, not when it runs slow',!run('late',{margin:2}).late&&run('late',{margin:2,slow:true}).harm],
 ['stopping 4 s early also covers the slow clock, and costs work when the clock is right',!run('late',{margin:4,slow:true}).late&&run('late',{margin:4}).used<run('late',{margin:2}).used],
 ['even a larger margin leaves this save late after a freeze',margins.every(margin=>bools.every(slow=>run('freeze',{margin,slow}).harm))],
 ['storage refuses the old save even though it still arrives late',run('freeze').harm&&margins.every(margin=>{
  const r=run('freeze',{margin,fence:true});return r.late&&!r.harm;
 })],
];
