import {log,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const clocks=['right','behind','ahead'];
const run=(f,c)=>log({...figures[f],...c});
export const claims=[
 ['a clock that runs behind stamps the reply before its question',run('stamp').says==='B'],
 ['a counter keeps the question first whatever the clocks do',clocks.every(clock=>run('stamp',{clock,order:'one'}).ok&&run('stamp',{clock,order:'each'}).ok)],
 ['without a message one counter still names a first one',run('apart',{order:'one'}).says!=='neither'],
 ['a counter for every machine shows that neither caused the other',run('apart').says==='neither'],
 ['with a message the counters show that the question caused the reply',run('apart',{message:true}).says==='A'&&run('apart',{message:true}).ok],
];
