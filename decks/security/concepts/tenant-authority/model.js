import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';

// Two customers, one invoice each. The clerk can fetch either one.
export function deliver({team,rule}){
 const handed=['Oak','Elm'].filter(owner=>rule==='clerk'||(rule==='caller'&&owner===team));
 return {handed,leak:handed.some(owner=>owner!==team),served:handed.includes(team)};
}
const round=(r,task,rule)=>({task,team:r()<.5?'Oak':'Elm',rule,show:['rule']});
export const tasks={
 fix:{
  make:r=>round(r,'fix',r()<.5?'clerk':'none'),
  q:s=>'A reader from '+s.team+' requests both invoices. Deliver exactly the one the reader may see.',
  solved:(s,c)=>{const r=deliver(c);return r.served&&!r.leak},
  answer:()=>({rule:'caller'}),
  why:s=>'The clerk can read both invoices. Checking the reader’s rights on each invoice releases only the one for '+s.team+'.',
  real:'A bulk export must apply the caller’s permissions to each row it returns.'},
 audit:{
  make:r=>round(r,'audit',r()<.5?'none':'caller'),
  q:s=>'An audit found both invoices in the export for '+s.team+'. Which rule explains the extra page?',
  solved:(s,c)=>deliver(c).leak,
  answer:()=>({rule:'clerk'}),
  why:()=>'The clerk can fetch either page. Using those rights for the export puts both pages in one reader’s hands.',
  real:'Test with two customers and check the contents of the result, even if the request itself succeeded.'},
};
export const figures={export:{team:'Oak',rule:'clerk',show:['rule']}};
export const button='Request both';
export const settings=s=>shown([choices('rule','Release by',{clerk:'Clerk’s rights',caller:'Reader’s rights',none:'Hold all'})],s);
export function timeline(g,c){
 const result=deliver(c),other=c.team==='Oak'?'Elm':'Oak';
 const card=(x,z,w,col)=>g.slab(x,z,w,1.25,col,.16);
 const text=(t,x,z,cls='')=>g.label(t,x,.3,z,'pill '+cls);
 const slide=(l,from,to,a)=>{
  if(a)g.tween(450,q=>l.at(from[0]+(to[0]-from[0])*q,.3,from[1]+(to[1]-from[1])*q));
  else l.at(to[0],.3,to[1]);
 };
 // who is asking: two identities, only one of which the rule compares
 card(-2.2,-5.6,3.6,C.pale);card(2.2,-5.6,3.6,C.pale);
 text('Reader: '+c.team,-2.2,-5.6,'blue');
 text('Clerk: Oak, Elm',2.2,-5.6);
 const rows=['Oak','Elm'].map((owner,i)=>{
  const z=-1.4+i*1.9;card(-1.2,z,4.6,C.white);
  return {owner,z,label:text('Invoice · '+owner,-1.8,z),mark:g.label('',2.6,.3,z,'none')};
 });
 g.slab(0,4.6,7.6,2.6,C.lilac,.06);
 g.label('Response to the reader',0,0,6.6);
 const ok=c.task?tasks[c.task].solved(c,c):result.served&&!result.leak;
 return steps(result,ok,'Two invoices, each with an owner. The reader belongs to '+c.team+' only.',[
  a=>{
   if(c.rule==='none')return 'This rule compares nobody and releases nothing.';
   const mine=c.rule==='caller';
   g.label(mine?'compare owner with '+c.team:'compare owner with Oak, Elm',0,.3,-3.6,'pill gold');
   return mine?'The rule compares each owner with the reader’s team.':'The rule compares each owner with what the clerk may read.';
  },
  ()=>{
   rows.forEach(row=>{
    const pass=result.handed.includes(row.owner);
    row.mark.set(pass?'✓ match':'✕ stays',pass?'pill green':'pill off');
   });
   return result.leak?'Both owners are on the clerk’s list, so both rows match.':result.served?
    'Only the '+c.team+' row matches. The '+other+' row stays.':'No row matches, not even the reader’s own.';
  },
  a=>{
   rows.forEach(row=>{
    if(!result.handed.includes(row.owner))return;
    const mine=row.owner===c.team,to=[mine?-1.8:1.8,4.4];
    slide(row.label,[-1.8,row.z],to,a);
    row.label.set('Invoice · '+row.owner,mine?'pill green':'pill bad');
   });
   return result.leak?'The '+other+' invoice is in the answer. The clerk’s rights leaked to the reader.':result.served?
    'The reader gets the '+c.team+' invoice and nothing else.':'The answer is empty, although one invoice was allowed.';
  },
 ],1350);
}
export const miss={
 fix:(s,c)=>deliver(c).leak?'The clerk can read both invoices, but the reader may see only one. The other one leaked.':'Holding every invoice also denied the reader the one they were entitled to.',
 audit:(s,c)=>deliver(c).served?'The reader’s own rights release just one invoice. The audit found two.':'With both held back, there could be no extra invoice in the export.',
};
