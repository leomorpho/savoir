import {work,figures,causes,STUCK} from './model.js';
export const settings=()=>[0,1].flatMap(a=>[0,1].flatMap(b=>[0,1].map(c=>({r:[a,b,c]}))));
const run=(f,r)=>work({...figures[f],...(r&&{r})});
export const claims=[
 ['retrying everything leaves the line stuck behind a request that never heals',run('all').stuck],
 ['setting that request aside lets the line move',!run('all',[1,0,0]).stuck&&run('all',[1,0,0]).lost===0],
 ['setting aside a passing fault gives up a request that would have worked',run('none').lost===1&&!run('none').stuck],
 ['a permanent cause fails on every try',run('all',[1,1,0]).calls===2+STUCK],
 ['busy, dropped and restarting pass by themselves; the others do not',Object.values(causes).filter(c=>c.heals).length===3&&!causes.address.heals&&!causes.permission.heals&&!causes.credit.heals],
];
