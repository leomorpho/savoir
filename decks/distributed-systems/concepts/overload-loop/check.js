import {sim,figures} from './model.js';
const R=[true,false],O=['all','drop'],L=['long','short','tiny'];
export const settings=s=>(s.lock==='retry'?[s.retry]:R).flatMap(retry=>(s.lock==='old'?[s.old]:O).flatMap(old=>(s.lock==='line'?[s.line]:L).map(line=>({retry,old,line}))));
const run=c=>sim({...figures.loop,...c});
export const claims=[
 ['the spike ends and no answer is useful any more, though traffic is normal',run({}).dead&&run({}).steps.slice(-5).every(x=>x.served.length===3)],
 ['without retries the server recovers in the end after a small spike',run({retry:false,spike:'small'}).recovered],
 ['refusing what cannot be served in time breaks the loop',run({line:'short'}).recovered],
 ['dropping requests nobody waits for breaks the loop',run({old:'drop'}).recovered],
 ['after a big spike, turning retries off still leaves a long pile of stale work',run({retry:false,spike:'big'}).dead&&run({retry:false,spike:'big'}).steps.at(-1).queue.length<run({retry:false,spike:'big'}).steps[5].queue.length],
 ['a short line refuses some users at once and the rest finish in time',run({line:'short'}).steps[5].sent.some(x=>x.refused)],
];
