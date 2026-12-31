// Both engines calculate; only permission to make the real charge changes.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export function compare({who,original}){
 const active=who==='both'?['left','right']:[who];
 return {active,charges:active.length,oldActs:active.includes(original),trialActs:active.some(v=>v!==original)};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const original=pick(r,['left','right']);return {task:'fix',original,who:pick(r,[original==='left'?'right':'left','both']),show:['who']}},
  q:s=>'The '+s.original+' engine is the original and must remain responsible for charges. Compare both calculations without duplicating a charge.',
  solved:(s,c)=>{const r=compare(c);return r.charges===1&&r.oldActs&&!r.trialActs},
  answer:s=>({who:s.original}),
  why:()=>'Both engines may calculate and print a result, but only the original may charge during this comparison.',
  real:'Shadow runs need isolated or disabled external effects, including emails, payments and writes, even when their outputs match.'},
 break:{
  make:r=>({task:'break',original:pick(r,['left','right']),who:pick(r,['left','right']),show:['who']}),
  q:s=>'The '+s.original+' engine is the original. Both engines calculate the same bill. Make the comparison charge the customer twice.',
  solved:(s,c)=>compare(c).charges===2,
  answer:()=>({who:'both'}),
  why:()=>'With <kbd>Both engines</kbd> allowed to charge, each turns the same bill into a real payment.',
  real:'Matching answers do not make duplicated effects safe: two correct payment calculations can still charge twice.'},
};
export const figures={billing:{original:'left',who:'both',show:['who']}};
export const button='Compare one bill';
export const settings=s=>shown([
 choices('who','Who charges?',{left:'Left engine',right:'Right engine',both:'Both engines'})
],s);
export function timeline(g,c){
 const r=compare(c),sides=['left','right'],X=[-2.8,2.8],Z=-.6;
 const engines=X.map((x,i)=>{
  const o=g.rack(x,Z,C.blue,{w:2,n:1});
  g.label(sides[i]===c.original?'Original':'Trial',x,0,1.5);
  return o;
 });
 const bank=g.slab(0,-5,3.8,1.8,C.pale,.3);
 g.label('Payments',-3.2,0,-5);g.label('Compare',0,0,5.1);
 const bill=page(g,0,.75,3.5,C.white,{w:1.3,h:1.4,ink:C.dark});
 let slips=[];
 const ok=c.task?tasks[c.task].solved(c,c):r.charges===1&&r.oldActs;
 return steps(r,ok,'Both engines will calculate one bill; watch which ones send a real payment.',[
  a=>{
   sides.forEach((_,i)=>{
    const input=page(g,0,.75,3.5,C.white,{w:1.1,h:1.2,ink:C.dark});
    place(g,input,X[i],.8,Z+1,a);
   });
   g.remove(bill);
   return 'The same input reaches the original engine and its trial replacement.';
  },
  a=>{
   slips=X.map(x=>{
    const o=page(g,x,.8,Z+1,C.white,{w:1.25,h:1.4,ink:C.dark});
    place(g,o,x<0?-.9:.9,.75,3.5,a);return o;
   });
   return 'Both engines print their calculation; the two results can be compared.';
  },
  a=>{
   r.active.forEach(side=>{
    const i=sides.indexOf(side),coin=g.disc(X[i],.4,Z,.65,.2,C.gold);
    place(g,coin,side==='left'?-.8:.8,.3,-5,a);
   });
   return r.charges===2?'Both engines send a real payment for the same bill.':(r.oldActs?'The original engine':'The trial engine')+' sends the only real payment.';
  },
  ()=>{
   if(r.charges===2){bank.m.color.set(C.red);return 'Two matching calculations still charged the same customer twice.'}
   if(!r.oldActs){bank.m.color.set(C.red);return 'Only one charge, but the trial took over before this comparison was approved.'}
   bank.m.color.set(C.green);slips.forEach(o=>o.m.color.set(C.green));
   return 'The original charged once; the trial produced only a result for comparison.';
  },
 ],1100);
}
export const miss={
 fix:(s,c)=>c.who==='both'?'Both engines charged for the same bill. Comparing calculations does not undo the second real payment.'
  :'The trial engine made the only charge. This task keeps the original responsible until the comparison has been assessed.',
 break:(s,c)=>'Only the '+(c.who===s.original?'original':'trial')+' engine could charge. Both calculated the bill, but only one real payment was sent.',
};
