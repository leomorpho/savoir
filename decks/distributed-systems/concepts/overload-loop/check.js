import {sim,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=c=>sim({...figures.loop,...c});
const escape=c=>sim({...figures.escape,...c});
export const claims=[
 ['the spike ends and no answer is useful any more, though traffic is normal',run({}).dead&&run({}).steps.slice(-5).every(x=>x.served.length===3)],
 ['without retries the server recovers in the end after a small spike',run({retry:false,spike:'small'}).recovered],
 ['refusing what cannot be served in time breaks the loop',escape({line:'short'}).recovered],
 ['dropping requests nobody waits for breaks the loop',run({old:'drop'}).recovered],
 ['after a big spike, turning retries off still leaves a long pile of stale work',run({retry:false,spike:'big'}).dead&&run({retry:false,spike:'big'}).steps.at(-1).queue.length<run({retry:false,spike:'big'}).steps[5].queue.length],
 ['a short line refuses some users at once and the rest finish in time',escape({line:'short'}).steps[5].sent.some(x=>x.refused)&&escape({line:'short'}).refused===0&&escape({line:'tiny'}).refused>0],
];
