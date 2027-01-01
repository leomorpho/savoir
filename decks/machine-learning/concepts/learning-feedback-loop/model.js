// Approval selects which repayment labels can exist. A missing outcome is never a default.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

// Eight applicants in score order. Every policy gives the same number of loans.
export const applicants=[1,0,1,0,1,1,0,1].map((paid,id)=>({id,side:id<4?'low':'high',paid:!!paid}));
export function run(c){
 const {approval}={...c,...c.preset};
 const ids=approval==='both'?[0,1,5,6]:applicants.filter(p=>p.side===approval).map(p=>p.id);
 const low=ids.filter(i=>applicants[i].side==='low').length,high=ids.length-low;
 return {ids,low,high,missing:applicants.length-ids.length,covered:low>0&&high>0};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 cover:{
  make(r){const side=pick(r,['low','high']);return {task:'cover',side,approval:side,show:['approval']}},
  q:s=>`The old policy approves only ${s.side==='low'?'lower':'higher'} scores. Get repayment evidence from both score ranges.`,
  solved:(s,c)=>run(c).covered,
  answer:()=>({approval:'both'}),
  why:()=>'Sampling approvals in both ranges lets outcomes enter from both. It does not reveal every rejected applicant’s outcome.',
  real:'Exploration needs safeguards appropriate to the task. Logged selection probabilities help account for unequal sampling.'},
 gap:{
  make(r){const target=pick(r,['low','high']);return {task:'gap',target,approval:'both',show:['approval']}},
  q:s=>`Make fresh training data contain repayments from one range but none from ${s.target==='low'?'lower':'higher'} scores.`,
  solved:(s,c)=>{const r=run(c);return r[s.target]===0&&r.ids.length>0},
  answer:s=>({approval:s.target==='low'?'high':'low'}),
  why:s=>`Approving only ${s.target==='low'?'higher':'lower'} scores leaves the other range unobserved, however recently the data were collected.`,
  real:'Reweighting observed outcomes cannot recover outcomes from a range that never received approval.'},
};
export const miss={
 cover:(s,c)=>`Only ${c.approval==='low'?'lower':'higher'} scores received approval. The other range has no repayment labels, even though the records are new.`,
 gap:(s,c)=>c.approval==='both'?'Approvals were sampled in both ranges, so both supplied repayment outcomes. Neither range is completely missing.'
  :'This approves the very range that was meant to stay unobserved. Its repayment outcomes enter the fresh data.',
};
export const figures={selection:{approval:'high',show:['approval']}};
export const button='Collect repayments';
export const settings=s=>shown([
 choices('approval','Approvals',{low:'Lower scores',high:'Higher scores',both:'Sample both'}),
],s);

// Applicants stand in score order. A loan leaves a result coin: check is repaid, cross is default.
// The coins slide into the training row below, so a range with no loans stays empty.
export function timeline(g,c){
 const r=run(c),x=i=>(i<4?-3.75+i*1.02:.69+(i-4)*1.02);
 const BACK=-3.6,FRONT=-1.5,COIN=.15,DATA=3;
 const bar=(p,x,z,w,y,col)=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.box(o,w,.08,.13,.03,o.m,0,0,0);return o};
 const coin=(i,z)=>{
  const paid=applicants[i].paid,o=g.disc(x(i),.05,z,.46,.14,paid?C.green:C.red);
  if(paid){bar(o,-.15,.05,.24,.18,C.white).rotation.y=-.75;bar(o,.09,-.03,.46,.18,C.white).rotation.y=.85;}
  else for(const t of [-.75,.75])bar(o,0,0,.5,.18,C.white).rotation.y=t;
  return o;
 };
 g.label('Low scores',-2.2,0,-7.2);
 g.label('High scores',2.2,0,-7.2);
 g.label('New training data',0,0,1.6);
 g.label('✓ repaid   × default',0,0,4.7);
 const people=applicants.map(p=>g.person(x(p.id),BACK,C.purple));
 r.ids.forEach(i=>g.disc(x(i),0,FRONT,.48,.08,C.blue));
 applicants.forEach(p=>{g.disc(x(p.id),0,DATA,.5,.04,C.steel);g.disc(x(p.id),.01,DATA,.4,.04,C.pale)});
 const ok=c.task?tasks[c.task].solved(c,c):r.covered;
 return steps(r,ok,'Blue spots mark who gets a loan. Watch whose result reaches the new data.',[
  a=>{
   r.ids.forEach(i=>place(g,people[i],x(i),.08,FRONT,a));
   return 'Only approved applicants get a loan. The rest never get the chance to repay.';
  },
  a=>{
   r.ids.forEach(i=>{const o=coin(i,COIN);if(a)g.hop(o)});
   return 'Each loan ends as repaid or default. For everyone else there is no result.';
  },
  a=>{
   r.ids.forEach(i=>place(g,coin(i,COIN),x(i),.08,DATA,a));
   return r.covered?'Both ranges reach the new data, but rejected applicants are still unknown.'
    :'One whole range is missing from the new data: the policy never approved it.';
  },
 ],1450);
}
