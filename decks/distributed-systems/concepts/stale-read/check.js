import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>simulate({...figures[f],...c});
export const claims=[
 ['a healthy lagging follower can return an old version',run('flow').available&&!run('flow').monotonic],
 ['the leader and caught-up follower already have the saved version', [1,2].every(a=>run('flow',{a}).has&&run('flow',{a}).available)],
 ['checking the minimum version makes a lagging follower wait before answering fresh',
  !run('check',{b:1}).has&&run('check',{b:1}).monotonic&&run('check',{b:1}).available],
 ['waiting for every copy leaves the read waiting in this scene',!run('check',{b:2}).available],
 ['a follower that is down gives no answer',!run('flow',{a:2,b:1,v:1}).available]
];
