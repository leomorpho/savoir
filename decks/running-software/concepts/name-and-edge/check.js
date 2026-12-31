import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=c=>sim({...figures.move,...c});
export const claims=[
 ['with a long lifetime both clients stay on the old server',run({}).old===2],
 ['a short lifetime moves the cached client but not the open connection',run({life:'short'}).cached==='new'&&run({life:'short'}).connected==='old'],
 ['closing alone does not help while the old answer is still kept',run({close:true}).connected==='old'],
 ['waiting and then closing moves everyone',run({before:'both'}).old===0],
];
