import {C} from '../../../../cards/stage.js';
// Write skew: two doctors each check that someone else is on call, then leave. Cal is on another ward.
// order: 'turns' | 'together'. lock: 'none' | 'own' row | rows 'read'. row (both write it): 'none' | one per 'ward' | one for 'all'.
export function leave({order,lock,row}){
 const both=order==='together';
 // Ben is stopped before he looks (locked rows), or when he writes the shared row, or sees Ann already gone.
 const how=!both?'after':lock==='read'?'waits':row!=='none'?'rejected':'stale';
 return {how,onCall:how==='stale'?0:1,cal:row==='all'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const covered=c=>leave({...c,order:'together'}).onCall>0;
export const tasks={
 fix:{
  make(r){return {order:'turns',...pick(r,[{lock:'none',row:'none',fixed:'lock'},{lock:'own',row:'none',fixed:'lock'},{lock:'none',row:'none',fixed:'row'},{lock:'none',row:'all',fixed:''}])}},
  q:()=>'Set it up so that:',
  goals:[
   {t:'ward A keeps a doctor on call, even if Ann and Ben ask at once',ok:covered},
   {t:'Cal, on ward B, never has to start over',ok:c=>!leave(c).cal}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({order:'together',...(s.fixed==='lock'?{row:'ward'}:s.fixed==='row'?{lock:'read'}:{row:'ward',lock:'none'})}),
  why:s=>s.fixed==='lock'?'The locks are fixed, so make the two collide: a shared row for ward A. The second one to write it is rejected, looks again and stays. One row for the whole hospital would also make Cal collide.'
   :s.fixed==='row'?'Without a shared row, lock what you read: both ward A rows. Ben cannot look until Ann is done. Locking only your own row stops nobody, because Ann and Ben change different rows.'
   :'One row for everybody protects ward A, but every ward now collides with every other. A row per ward, or locks on the rows that were read, only stops people who share the rule.',
  real:'Booking the last seat, keeping a budget or a minimum staff are rules over several rows. Guard exactly the rows the rule is about, no more.'},
 break:{
  make(r){return {order:'turns',...pick(r,[{lock:'read',row:'none',fixed:'row'},{lock:'none',row:'ward',fixed:'lock'},{lock:'read',row:'ward',fixed:''}])}},
  q:()=>'Make it go wrong: leave ward A with nobody on call.',
  solved:(s,c)=>leave(c).onCall===0,
  answer:s=>s.fixed==='row'?{order:'together',lock:'own'}:s.fixed==='lock'?{order:'together',row:'none'}:{order:'together',lock:'own',row:'none'},
  why:s=>'Two things are needed. Both must look before either has left, and nothing may make them collide. '+(s.fixed==='lock'?'Without the shared row each writes only their own row.':'A lock on your own row does not stop the other one, who locks a different row.'),
  real:'Such a bug passes every test that runs one request at a time. It shows only when two requests overlap.'},
};
export const figures={
 gone:{order:'together',lock:'none',row:'none'},
 own:{order:'together',lock:'own',row:'none'},
};
export const button='Ask to go home';
import {steps,choices,editable,place} from '../../../../cards/steps.js';
import {padlock} from '../../../../cards/parts.js';
export const settings=(s,o)=>editable([
 choices('order','Requests',{turns:'In turns',together:'Together'}),
 choices('lock','Lock',{none:'None',own:'Own row',read:'Read rows'}),
 choices('row','Shared row',{none:'None',ward:'Per ward',all:'Hospital'})
],s.fixed,o);
export function timeline(g,c){
 const r=leave(c),x=[-3.7,-.6,3.7],names=['Ann','Ben','Cal'];
 g.slab(-2.1,-1.6,6.4,3,C.pale);g.slab(3.7,-1.6,2.9,3,C.lilac);
 g.label('Ward <b>A</b>',-2.1,0,-4.7);g.label('Ward <b>B</b>',3.7,0,-4.7);
 const people=x.map((v,i)=>{
  g.label(names[i],v,0,.7);
  return g.person(v,-1.4,i===2?C.purple:C.blue);
 });
 const checks=[0,1].map(i=>g.label('—',x[i]+1,0,3));
 return steps(r,r.onCall>0&&!r.cal,'One doctor must stay in ward <b>A</b>. Compare what Ann and Ben each see.',[
  ()=>{
   checks[0].set('2');
   checks[1].set(r.how==='waits'?'Wait':r.how==='after'?'—':'2');
   if(c.lock!=='none')for(let i=0;i<2;i++)if(!i||c.lock==='read'||c.order==='together')padlock(g,x[i]+.8,.25,-1,c.lock==='read'?C.gold:C.mute);
   return r.how==='waits'?'Ann locks both rows. Ben must wait.':r.how==='after'?'Ann counts two doctors. Ben has not checked yet.':'Both count two doctors before anyone leaves.';
  },
  a=>{place(g,people[0],x[0],0,4.65,a);
   if(c.row!=='none')g.slab(-2.1,1.7,c.row==='all'?6:2,.5,C.gold);
   return 'Ann goes home. Only Ben remains on call in this ward.'},
  a=>{
   if(!r.onCall)place(g,people[1],x[1],0,4.65,a);
   else checks[1].set('1');
   return {stale:'Ben acts on his old count. Nobody is left.',after:'Ben counts one and stays.',waits:'Ben reads after Ann leaves. He sees one and stays.',rejected:'The shared row changed. Ben must check again and stay.'}[r.how]+(r.cal?' Cal also competes for that row.':'');
  }
 ],1150);
}
