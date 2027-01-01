import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';

// One miss or hit per account. The weak account comes after two strong ones. Then the owner of A mistypes once.
export function signIns({rule}){
 return {opened:rule!=='total',owner:rule!=='strict'};
}
const make=(r,task,rule)=>({task,weak:r()<.5?'C':'D',rule,show:['rule']});
export const tasks={
 fix:{
  make:r=>make(r,'fix',r()<.5?'account':'strict'),
  q:s=>'Strangers try each account once. Account '+s.weak+' has a weak password and two strong ones are tried before it. Later the owner of A mistypes once. Keep '+s.weak+' closed and let A’s owner in.',
  solved:(s,c)=>{const r=signIns(c);return !r.opened&&r.owner},
  answer:()=>({rule:'total'}),
  why:()=>'A count over all accounts sees the pattern. The extra check stops the strangers, and the owner can pass it.',
  real:'Combine screening of weak passwords with limits by account, source and overall pattern.'},
 audit:{
  make:r=>make(r,'audit',r()<.5?'strict':'total'),
  q:s=>'A stranger got into account '+s.weak+'. No account had counted more than one miss, and A’s owner still got in after a typo. Which limit was in use?',
  solved:(s,c)=>{const r=signIns(c);return r.opened&&r.owner},
  answer:()=>({rule:'account'}),
  why:()=>'One try per account never fills any single account’s counter.',
  real:'Watch for failures spread across accounts, not only repeated failures on one.'},
};
export const figures={doors:{weak:'C',rule:'account',show:['rule']}};
export const button='Run the sign-ins';
export const settings=s=>shown([choices('rule','Limit',{account:'Lock after 5',strict:'Lock after 1',total:'Count all'})],s);
export function timeline(g,c){
 const r=signIns(c),names=['A','B','C','D'],limit=c.rule==='account'?5:c.rule==='strict'?1:0;
 const text=(t,x,z,cls='')=>g.label(t,x,.3,z,'pill '+cls);
 // one row per account: its name, its own miss counter, its state
 const rows=names.map((n,i)=>{
  const z=-5.2+i*1.9,weak=n===c.weak;
  g.slab(0,z,8.4,1.55,C.white,.1);
  text(n+(weak?' · weak':''),-2.9,z,weak?'gold':'');
  const pips=Array.from({length:limit},(_,k)=>g.slab(limit===1?.3:-.8+k*.55,z,.42,.8,C.grey,.22));
  return {n,i,z,weak,pips,state:text('closed',2.7,z,'off')};
 });
 let total;
 if(!limit){
  g.slab(0,3,8.4,1.7,C.pale,.1);
  total=text('misses, all accounts: 0 of 2',0,3);
 }
 const owner=text('Owner of A',0,6);
 const miss=(row,a)=>{
  const p=row.pips[0];
  if(p){p.m.color.set(C.red);if(a)g.hop(p)}
  else text('1 miss',0,row.z,'bad');
 };
 const ok=c.task?tasks[c.task].solved(c,c):!r.opened&&r.owner;
 return steps(r,ok,limit?'Each account counts its own misses. Strangers will try every one of them once.':'One counter covers all accounts. Strangers will try every account once.',[
  a=>{
   rows.slice(0,2).forEach(row=>{miss(row,a);if(c.rule==='strict')row.state.set('locked','pill bad');});
   if(total)total.set('misses, all accounts: 2 of 2','pill gold');
   return c.rule==='strict'?'A and B each miss once, and that one miss locks them.':c.rule==='total'?
    'Two misses fill the shared counter. Now each try needs an extra check.':'A and B each miss once. Each counter shows only one of five.';
  },
  a=>{
   rows.slice(2).forEach(row=>{
    if(row.weak){
     if(r.opened)row.state.set('stranger in','pill bad');
     else row.state.set('held at check','pill green');
    }else if(total)row.state.set('held at check','pill green');
    else{miss(row,a);if(c.rule==='strict')row.state.set('locked','pill bad')}
   });
   return r.opened?'The weak password is right first time, so '+c.weak+' counts no miss at all.':'The strangers cannot pass the extra check, so '+c.weak+' stays closed.';
  },
  a=>{
   owner.set(r.owner?'Owner of A: in ✓':'Owner of A: locked out',r.owner?'pill green':'pill bad');
   if(c.rule==='account'&&rows[0].pips[1]){rows[0].pips[1].m.color.set(C.red);if(a)g.hop(rows[0].pips[1])}
   if(r.owner)rows[0].state.set('owner in','pill green');
   return c.rule==='strict'?'The owner is locked out by a stranger’s single try, and '+c.weak+' was opened anyway.':r.opened?
    'The owner gets in, but no lock ever filled and a stranger is inside.':'The owner passes the extra check. The weak account was never reached.';
  },
 ],1350);
}
export const miss={
 fix:(s,c)=>signIns(c).owner?'Each account saw at most one stranger’s try, so no lock of five ever filled and the weak account opened.':'Locking after one miss shut the owner out, and the weak account still opened on a correct first try.',
 audit:(s,c)=>signIns(c).owner?'A shared count would have asked for an extra check before the weak account was reached.':'Locking after one miss would have kept A’s owner out, but the owner got in.',
};
