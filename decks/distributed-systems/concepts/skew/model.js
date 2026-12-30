import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {padlock} from '../../../../cards/parts.js';
// Write skew: two doctors each check that someone else is on call, then leave. Cal is on another ward.
// order: 'turns' | 'together'. lock: 'none' | 'own' row | rows 'read'. row (both write it): 'none' | one per 'ward' | one for 'all'.
export function leave({order,lock,row}){
 const both=order==='together';
 // Ben is stopped before he looks (locked rows), or when he writes the shared row, or sees Ann already gone.
 const how=!both?'after':lock==='read'?'waits':row!=='none'?'rejected':'stale';
 return {how,onCall:how==='stale'?0:1,cal:row==='all'};
}
// A saved setup may still include values for the old controls.
function round(c){
 if(!c.task)return c;
 const shared=c.show.includes('row');
 return {...c,order:c.task==='fix'?'together':c.order,lock:shared?'own':c.lock,row:shared?c.row:'none'};
}
const fixed=s=>s.show.includes('row')?'Each doctor locks only their own row.':'There is no shared row.';
export const tasks={
 fix:{
  make(r){return r()<.5
   ?{task:'fix',order:'together',lock:'own',row:'all',show:['row']}
   :{task:'fix',order:'together',lock:'own',row:'none',show:['lock']}},
  q:s=>'Ann and Ben ask at once. '+fixed(s)+' Set it up so that:',
  goals:[
   {t:'ward A keeps a doctor on call',ok:c=>leave(round(c)).onCall>0},
   {t:'Cal on ward B never has to start over',ok:c=>!leave(round(c)).cal}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.show.includes('row')?{row:'ward'}:{lock:'read'},
  why:s=>s.show.includes('row')?'With <kbd>Shared row</kbd> set to <kbd>Per ward</kbd>, both write the ward A row. Ben has to check again and stay. <kbd>Hospital</kbd> makes Cal compete for that row too.'
   :'Set <kbd>Lock</kbd> to <kbd>Read rows</kbd>. Ann locks both ward A rows, so Ben reads only after Ann is done. <kbd>Own row</kbd> lets both check at once.',
  real:'Booking the last seat and keeping enough staff are rules over several rows. Guard the rows the rule covers, so other work can go ahead.'},
 break:{
  make(r){return r()<.5
   ?{task:'break',order:'turns',lock:'own',row:'ward',show:['order','row']}
   :{task:'break',order:'turns',lock:'read',row:'none',show:['order','lock']}},
  q:s=>fixed(s)+' Leave ward A with nobody on call.',
  solved:(s,c)=>leave(round(c)).onCall===0,
  answer:s=>({order:'together',...(s.show.includes('row')?{row:'none'}:{lock:'own'})}),
  why:s=>'With <kbd>Requests</kbd> set to <kbd>Together</kbd>, both count two doctors before either leaves. '+(s.show.includes('row')?'With <kbd>Shared row</kbd> set to <kbd>None</kbd>, each writes only their own row.':'With <kbd>Lock</kbd> set to <kbd>Own row</kbd>, each locks a different row.'),
  real:'Such a bug passes every test that runs one request at a time. It shows only when two requests overlap.'},
};
export const figures={
 gone:{order:'together',lock:'none',row:'none',show:['lock']},
 own:{order:'together',lock:'own',row:'none',show:['row']},
};
export const button='Ask to go home';
export const settings=s=>shown([
 choices('order','Requests',{turns:'In turns',together:'Together'}),
 choices('lock','Lock',{none:'None',own:'Own row',read:'Read rows'}),
 choices('row','Shared row',{none:'None',ward:'Per ward',all:'Hospital'})
],s);
export function timeline(g,c){
 c=round(c);
 const r=leave(c),x=[-3.7,-.6,3.7],names=['Ann','Ben','Cal'];
 const ward=g.slab(-2.1,-1.6,6.4,3,C.pale);g.slab(3.7,-1.6,2.9,3,C.lilac);
 g.label('Ward <b>A</b>',-2.1,0,-4.7);g.label('Ward <b>B</b>',3.7,0,-4.7);
 const people=x.map((v,i)=>{
  g.label(names[i],v,0,.7);
  return g.person(v,-1.4,i===2?C.purple:C.blue);
 });
 const checks=[0,1].map(i=>g.label('',x[i]+1,0,3));
 const first=c.show.includes('order')?fixed(c)+' Can both doctors leave?'
  :c.show.includes('row')?'Both ask at once and lock only their own rows. Who has to check again?'
  :'Ann and Ben ask at once with no shared row. Will one doctor stay?';
 const ok=c.task==='fix'?tasks.fix.solved(c,c):!c.task&&r.onCall>0&&!r.cal;
 return steps(r,ok,first,[
  ()=>{
   checks[0].set('2');
   checks[1].set(r.how==='waits'?'Wait':r.how==='after'?'':'2');
   if(c.lock!=='none')for(let i=0;i<2;i++)if(!i||c.lock==='read'||c.order==='together')padlock(g,x[i]+.8,.25,-1,c.lock==='read'?C.gold:C.mute);
   return r.how==='waits'?'Ann locks both rows. Ben must wait.':r.how==='after'?'Ann counts two doctors. Ben has not checked yet.':'Both count two doctors before anyone leaves.';
  },
  a=>{place(g,people[0],x[0],0,4.65,a);
   if(c.row!=='none')g.slab(c.row==='all'?0:-2.1,1.7,c.row==='all'?9:2,.5,C.gold);
   return 'Ann goes home. Only Ben remains on call in this ward.'},
  a=>{
   if(!r.onCall){place(g,people[1],x[1],0,4.65,a);ward.m.color.set(C.red)}
   else checks[1].set('1');
   const end={stale:'Ben trusts his old count and leaves the ward empty.',after:'Ben counts one and stays.',waits:'Ben reads after Ann leaves and stays on call.',rejected:'Ben must check again after the shared row changes, so he stays.'}[r.how];
   return end+(r.cal?' Cal also competes for that row.':'');
  }
 ],1150);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 fix:(s,c)=>{
  const k=round(c),r=leave(k);
  if(r.cal)return 'Ward A keeps a doctor, but one row for the whole hospital also makes Cal on ward B start over for no reason.';
  if(r.onCall)return '';
  return s.show.includes('row')?'Each doctor wrote only their own row, so nothing made them meet. Both counted two doctors and both left ward A.'
   :k.lock==='own'?'Each locked only their own row, so neither had to wait. Both counted two doctors and both left ward A.':'';
 },
 break:(s,c)=>round(c).order==='turns'?'The requests came one after the other, so Ben counted after Ann had left, saw he was alone and stayed on call.':'',
};
