// A report that only reads can still slow checkout: both need the capacity that fetches records.
// In the picture the analyst standing at a table stands for that capacity being taken.
// report: where the big report reads. check: where the till asks whether something already happened.
// Both are 'sales' (the current records) or 'copy' (a second set, ten minutes behind).
import {C} from '../../../../cards/stage.js';
// plan: 'sales' everything uses the current records, 'copy' everything uses the copy, 'split' the report uses the copy and the till the current records.
export function open(c){
 const report=c.plan==='sales'?'sales':'copy',check=c.plan==='copy'?'copy':'sales';
 const waits=report==='sales',twice=check==='copy';
 return {report,check,waits,twice,fine:!waits&&!twice};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const last={paid:'A customer paid two minutes ago, and the till lost the answer.',stock:'The last coat was sold two minutes ago.'};
export const tasks={
 fix:{
  make(r){return {task:'fix',ask:pick(r,['paid','stock']),plan:pick(r,['sales','copy']),show:['plan']}},
  q:s=>last[s.ask]+' The copy is ten minutes behind. Choose a plan so that no customer waits for the report and nothing happens twice.',
  solved:(s,c)=>open(c).fine,
  answer:()=>({plan:'split'}),
  why:()=>'With <kbd>Plan</kbd> at <kbd>Split</kbd>, the long scan runs on the copy, and the till still asks the current records.',
  real:'A read replica or a warehouse takes the heavy reads. Decisions that need the latest state stay on the current database.'},
 break:{
  make(r){const aim=pick(r,['wait','twice']);return {task:'break',aim,ask:pick(r,['paid','stock']),plan:'split',show:['plan']}},
  q:s=>s.aim==='wait'?'The report changes nothing. Choose a plan where it still makes customers wait.'
   :last[s.ask]+' Choose a plan where the till '+(s.ask==='paid'?'charges that customer':'sells that coat')+' again.',
  solved:(s,c)=>s.aim==='wait'?open(c).waits:open(c).twice,
  answer:s=>({plan:s.aim==='wait'?'sales':'copy'}),
  why:s=>s.aim==='wait'?'With <kbd>Plan</kbd> at <kbd>All sales</kbd>, the scan of every order takes up the records the till needs. Reading is work too.'
   :'With <kbd>Plan</kbd> at <kbd>All copy</kbd>, the till reads records that do not show what happened two minutes ago.',
  real:'A replica that is behind is fine for a yearly trend and wrong for a decision about the sale in front of you.'},
};
export const figures={where:{plan:'sales',ask:'paid',show:['plan']}};
export const button='Start the report';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('plan','Plan',{sales:'All sales',copy:'All copy',split:'Split'})],s);

// Back: the two sets of records. Front: the till's queue and the analyst. The line shows where the till asks.
export function timeline(g,c){
 const r=open(c),L=-2.4,R=2.4,SHELF=-5,TILL=1;
 const sheet=(x,y,z,col)=>page(g,x,y,z,col,{w:.75,h:1,ink:C.dark});
 const paid=c.ask==='paid',table={sales:L,copy:R};
 g.link([L,TILL-.6],[table[r.check],SHELF+.6],C.steel,.3);
 const rows={};
 for(const [key,name,col] of [['sales','Sales records',C.sky],['copy','10 min old copy',C.lilac]]){
  const x=table[key];
  g.slab(x,SHELF,3,1.2,col,.5);
  rows[key]=[-1,0,1].map(k=>sheet(x+k*.85,1,SHELF,C.white));
  g.label(name,x,2.5,SHELF);
 }
 // the latest sale: green on the current records, not yet on the copy
 rows.sales[2].m.color.set(C.green);
 g.slab(L,TILL,2.4,1.1,C.wood,.6);
 g.label('Till',L-2,0,TILL);
 const buyers=[0,1].map(i=>g.person(L,2.6+i*1.9,[C.purple,C.cyan][i]));
 const analyst=g.person(2.6,3.6,C.brown);analyst.scale.setScalar(1.4);
 const name=g.label('Analyst',2.6,0,5.6);
 // on the sales records the analyst stands across the till's line; at the copy, off to its side
 const own=r.report==='sales',to=own?[L,0,-2.6]:[R+1,0,-3];
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.fine,'The till asks where the line leads. Watch where the analyst goes.',[
  a=>{
   if(a)g.move(analyst,to,500,.5);else analyst.position.set(...to);
   name.at(own?L+2.1:R,0,own?-2.6:-1.2);
   rows[r.report].forEach(s=>s.m.color.set(C.gold));
   return own?'The analyst’s long scan takes up the sales records.':'The analyst scans the copy instead.';
  },
  a=>{
   if(r.waits){
    buyers.forEach(p=>{p.m.color.set(C.gold);if(a)g.shake(p)});
    g.person(L,6.4,C.gold);
    if(a)g.shake(analyst);
    return 'The till cannot get its answer past the scan. The queue grows.';
   }
   const sales=r.check==='sales';
   const answer=sheet(table[r.check],1,SHELF+.7,sales?C.green:C.white);
   place(g,answer,L-.7,1.1,TILL,a);
   return (paid?'Already paid? ':'Already sold? ')+(sales?'The sales records say yes.':'The copy has not heard yet and says no.');
  },
  a=>{
   for(let i=0;i<(r.twice?2:1);i++){
    const coin=g.disc(L+.25+i*.62,.6,TILL,.29,.3,r.twice?C.red:C.gold);if(a)g.hop(coin);
   }
   if(r.twice){buyers[0].m.color.set(C.red);return paid?'The customer is charged a second time.':'The same coat is sold a second time.'}
   if(r.waits)return 'Nothing happened twice, but the report slowed the till.';
   buyers[0].m.color.set(C.green);
   return 'No waiting, and nothing happened twice.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>({sales:'The report scanned the sales records, so the till could not get its answer while customers stood in the queue.',
  copy:'The till asked the copy, which is ten minutes behind, so it did not see what happened two minutes ago and did it again.'})[c.plan]||'',
 break:(s,c)=>s.aim==='wait'
  ?'The report scanned the copy, not the sales records, so nothing got in the way of the sales records.'
  :'The till asked the sales records, which already show what happened two minutes ago, so nothing was done twice.',
};
