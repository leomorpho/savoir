import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(traffic,add)=>sim({traffic,add});
export const claims=[
 ['a rush turns clients away even with a wider link',run('rush','link').away===4],
 ['a longer queue holds a rush but not a steady stream',run('rush','queue').away===0&&run('steady','queue').away>0],
 ['faster accepting keeps up with a steady stream but not an instant rush',run('steady','accept').away===0&&run('rush','accept').away>0],
 ['a big download fills the link without filling the queue',run('download','none').full&&!run('download','none').away],
];
