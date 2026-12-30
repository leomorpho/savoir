import {work,figures,causes,STUCK,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(f,c)=>work({...figures[f],...c});
export const claims=[
 ['retrying every failure leaves the line stuck behind the bad address',run('all',{r2:1}).stuck],
 ['retrying a bad address leaves the line stuck after the busy server recovers',run('all').stuck&&run('all').calls===2+STUCK],
 ['setting that request aside lets the line move',!run('all',{r1:0}).stuck&&run('all',{r1:0}).lost===0],
 ['setting aside a passing fault gives up a request that would have worked',run('none').lost===1&&!run('none').stuck],
 ['retrying the busy server saves its request',run('none',{r1:1}).lost===0&&!run('none',{r1:1}).stuck],
 ['every permanent cause fails on every try',
  ['address','permission','credit'].every(k=>{const r=work({requests:[k],r0:1});return r.stuck&&r.calls===STUCK&&!r.ev.some(e=>e.ok)})],
 ['busy, dropped and restarting pass by themselves; the others do not',
  ['busy','reset','down'].every(k=>causes[k].heals)&&Object.values(causes).filter(c=>c.heals).length===3],
];
