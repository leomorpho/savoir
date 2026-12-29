import {log,figures} from './model.js';
const all={clock:['right','behind','ahead'],message:[true,false],order:['time','one','each']};
export const settings=s=>Object.keys(all).filter(k=>!s.lock.includes(k)).reduce((list,k)=>list.flatMap(c=>all[k].map(v=>({...c,[k]:v}))),[{}]);
const run=(f,c)=>log({...figures[f],...c});
export const claims=[
 ['a clock that runs behind stamps the reply before its question',run('stamp').says==='B'],
 ['a counter keeps the question first whatever the clocks do',all.clock.every(clock=>run('stamp',{clock,order:'one'}).ok&&run('stamp',{clock,order:'each'}).ok)],
 ['without a message one counter still names a first one',run('apart').says!=='neither'],
 ['a counter for every machine shows that neither caused the other',run('apart',{order:'each'}).says==='neither'],
];
