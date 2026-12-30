import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const run=(f,c)=>sim({...figures[f],...c});
export const claims=[
 ['town A is safer at every age',run('crude').A.young<run('crude').B.young&&run('crude').A.elder<run('crude').B.elder],
 ['an older safer town can have the higher overall rate',run('shared').A.rate>run('shared').B.rate],
 ['with a shared mix the safer town has the lower rate',run('shared',{shared:true}).A.rate<run('shared',{shared:true}).B.rate],
];
