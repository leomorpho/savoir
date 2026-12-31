// A job is stuck in a loop and spends money. guard: a 'report' once a month, a limit on the 'job', or a limit that stops 'all' spending.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {cross,page} from '../../../../cards/parts.js';
export const BUDGET=8,CAP=2;
export function sim({guard}){
 const spent=guard==='report'?BUDGET:CAP;
 return {spent,left:BUDGET-spent,web:guard!=='all'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){return {task:'fix',job:pick(r,['video','export']),guard:pick(r,['report','all']),show:['guard']}},
  q:s=>'A'+(s.job==='video'?' video':'n export')+' job is stuck in a loop and pays for each try. Choose a Guard so that:',
  goals:[
   {t:'most of the budget is left',ok:c=>sim(c).left>BUDGET/2},
   {t:'the website stays up',ok:c=>sim(c).web}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({guard:'job'}),
  why:()=>'<kbd>Limit the job</kbd> stops the loop within hours and touches nothing else. A report is too late, and a limit on everything takes the website down too.',
  real:'Put a time limit, a retry limit or a spending alert close to each job, and give it an owner who acts.'},
 break:{
  make(r){const want=pick(r,['money','web']);return {task:'break',want,guard:'job',show:['guard']}},
  q:s=>s.want==='money'?'A stuck job pays for each try. Choose the Guard that lets it use up the whole budget.'
   :'A stuck job pays for each try. Choose the Guard that stops the spending but takes the website down.',
  solved:(s,c)=>s.want==='money'?sim(c).left===0:!sim(c).web,
  answer:s=>({guard:s.want==='money'?'report':'all'}),
  why:s=>s.want==='money'?'A <kbd>Monthly report</kbd> only tells what was spent. The loop runs until then.'
   :'<kbd>Stop everything</kbd> caps the money for the whole account, so the healthy website stops with the job.',
  real:'A guard has to be as quick as the damage, and no wider than the thing that is broken.'},
};
export const figures={burn:{guard:'report',show:['guard']}};
export const button='Start the job';
export const settings=s=>shown([choices('guard','Guard',{report:'Monthly report',all:'Stop everything',job:'Limit the job'})],s);
export function timeline(g,c){
 const r=sim(c),JOB=-2.9,WEB=2.9;
 g.label('Stuck job',JOB,0,3.6);g.label('Budget',0,0,3.6);g.label('Website',WEB,0,3.6);
 const job=g.rack(JOB,-3,C.purple,{w:2}),web=g.rack(WEB,-3,C.cyan,{w:2});
 const visitor=g.person(WEB,1.4,C.cyan);
 const coins=Array.from({length:BUDGET},(_,i)=>g.disc(0,i*.3,.8,1,.26,C.gold));
 let taken=0;
 // the top coins leave the budget for a pile in front of the job
 const spend=(n,a)=>{for(;taken<n;taken++){const i=taken;place(g,coins[BUDGET-1-i],JOB+(i%2?.5:-.5),Math.floor(i/2)*.3,i%2?1.4:.4,a)}};
 const stop=(o,x,a)=>{o.down();cross(g,x,o.top+.5,-3,1.5);if(a)g.shake(o)};
 const ok=c.task?tasks[c.task].solved(c,c):r.web&&r.left>BUDGET/2;
 return steps(r,ok,'The job is stuck and pays for every try. Watch the coins.',[
  a=>{spend(CAP,a);return 'In a few hours, the loop spends '+CAP+' coins.'},
  a=>{
   if(c.guard==='report'){spend(5,a);return 'Nobody is told. The report comes at the end of the month.'}
   stop(job,JOB,a);
   if(c.guard==='all'){stop(web,WEB,a);visitor.m.color.set(C.red);return 'The limit on all spending is hit. It stops the website too.'}
   return 'The job hits its own limit and is stopped.';
  },
  a=>{
   if(c.guard==='report'){
    spend(BUDGET,a);job.lamp('bad');
    const p=page(g,0,.7,.8,C.white,{w:1.6,h:1.4});if(a)g.hop(p);
    return 'The report arrives after all the money is gone.';
   }
   if(!r.web)return 'Money is left, but the website is off for everybody.';
   visitor.m.color.set(C.green);if(a)g.hop(visitor);
   return 'Only the job stopped. The website runs and '+r.left+' coins are left.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>c.guard==='report'?'The report only comes at the end of the month. By then the loop had spent the whole budget.'
  :c.guard==='all'?'The money was saved, but the limit covered the whole account, so the healthy website was stopped too.':'',
 break:(s,c)=>s.want==='money'?(c.guard==='job'?'The job had its own limit, so it was stopped early and most of the budget stayed.':'The limit on everything stopped the spending early, so most of the budget stayed.')
  :c.guard==='job'?'Only the job was stopped. A limit on one job cannot take the website down.':'A monthly report stops nothing, so the website stayed up while the money ran out.',
};
