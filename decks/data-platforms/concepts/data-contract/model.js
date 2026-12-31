// Checkout changes a field that a report reads.
// change: 'cents' (same name, another unit) or 'rename' (amount becomes total).
// plan: 'writer' replace the field after checkout's own test, 'sale' replace it after a check that a known sale of
// 5 dollars still comes out as 5 dollars, 'beside' add the new field next to the old one, with the same check.
import {C} from '../../../../cards/stage.js';
export function release(c){
 const caught=c.plan==='sale',wrong=c.plan==='writer';
 return {caught,wrong,released:!caught,total:wrong?(c.change==='cents'?540:40):45};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const WHAT={cents:'Checkout wants to store the amount in cents instead of dollars.',rename:'Checkout wants to rename the field amount to total.'};
export const tasks={
 fix:{
  make(r){return {task:'fix',change:pick(r,['cents','rename']),plan:pick(r,['writer','sale']),show:['plan']}},
  q:s=>WHAT[s.change]+' A report reads it. Choose a plan that ships the change and keeps the report right.',
  solved:(s,c)=>release(c).released&&!release(c).wrong,
  answer:()=>({plan:'beside'}),
  why:()=>'With <kbd>Plan</kbd> at <kbd>Add beside</kbd>, the report keeps its field, and a known sale proves the new one before readers move.',
  real:'Publish the new field with its unit beside the old one, compare the two on real examples, move readers, then remove the old one.'},
 break:{
  make(r){const aim=pick(r,['wrong','stuck']);return {task:'break',aim,change:pick(r,['cents','rename']),plan:'beside',show:['plan']}},
  q:s=>WHAT[s.change]+(s.aim==='wrong'?' Choose a plan that passes its check and gives the report a wrong total.':' Choose a plan that protects the report but never ships the change.'),
  solved:(s,c)=>s.aim==='wrong'?release(c).wrong:!release(c).released,
  answer:s=>({plan:s.aim==='wrong'?'writer':'sale'}),
  why:s=>s.aim==='wrong'?'With <kbd>Plan</kbd> at <kbd>Writer test</kbd>, the only check is that checkout can still write. Nothing looks at the report.'
   :'With <kbd>Plan</kbd> at <kbd>Known sale</kbd>, the field is replaced, the check rightly fails, and the change goes back.',
  real:'A check on the producer alone says nothing about readers, and a good check alone does not give readers time to switch.'},
};
export const figures={release:{change:'cents',plan:'writer',show:['plan']}};
export const button='Release the change';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,brick,cross} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('plan','Plan',{writer:'Writer test',sale:'Known sale',beside:'Add beside'})],s);

// Back: checkout writes a record. Middle: the check, with a line to what it looks at. Front: the report.
export function timeline(g,c){
 const r=release(c),CHECKOUT=-5,GATE=-.8,DESK=3.4,beside=c.plan==='beside';
 g.slab(0,CHECKOUT,2.8,1.4,C.wood,.6);
 g.label('Checkout',-2.8,0,CHECKOUT);
 const written=g.label('amount: 5',2.7,.8,CHECKOUT);
 const look=c.plan==='writer'?[GATE,CHECKOUT+.7]:[GATE,DESK-.7];
 g.link([1,look[0]],[1,look[1]],C.steel,.3);
 const bar=brick(g,0,.9,GATE,2.6,.28,.28,C.steel);
 for(const x of [-1.4,1.4])brick(g,x,.55,GATE,.3,1.1,.3,C.dark);
 g.label('Check',-2.8,0,GATE);
 g.slab(0,DESK,2.8,1.4,C.pale,.45);
 const reader=g.person(-2.4,DESK,C.cyan);
 const total=g.label('Report: $40',0,0,DESK+2);
 const sheet=(x,col)=>page(g,x,1.15,CHECKOUT,col,{w:.85,h:1.05,ink:C.dark});
 const old=sheet(0,C.white);
 let sent=null;
 const travel=(z,a)=>{place(g,sent,sent.position.x,1.15,z,a);if(beside)place(g,old,old.position.x,1.15,z,a)};
 const next=c.change==='cents'?'cents: 500':'total: 5';
 const first=(c.change==='cents'?'Checkout will store cents, not dollars.':'Checkout will rename amount to total.')+' Watch the report.';
 const task=tasks[c.task];
 const ok=task?task.solved(c,c):!r.wrong;
 return steps(r,ok,first,[
  a=>{
   written.set(beside?'both fields':next);
   if(beside)place(g,old,-.6,1.15,CHECKOUT,a);else g.remove(old);
   sent=sheet(beside?.6:0,C.gold);if(a)g.hop(sent);
   travel(GATE-1.2,a);
   return beside?'The new field is written beside the old one.':'Checkout writes the new field without trouble.';
  },
  a=>{
   if(r.caught){
    bar.m.color.set(C.red);if(a)g.shake(bar);
    return 'A known $5 sale no longer reads $5. The check stops it.';
   }
   bar.m.color.set(C.green);place(g,bar,2.9,.9,GATE,a);
   return beside?'The known sale reads $5 from the new field, so it passes.':'The check only asks checkout if it can write. It passes.';
  },
  a=>{
   if(r.caught){
    travel(CHECKOUT,a);written.set('amount: 5');sent.m.color.set(C.white);
    reader.m.color.set(C.green);
    return 'The report stays right, but checkout could not ship its change.';
   }
   travel(DESK,a);
   total.set(r.total===540?'Report: $540':r.total===40?'Report: $40':'Report: $45');
   if(r.wrong){
    reader.m.color.set(C.red);cross(g,2.3,1,DESK,1.2);
    return r.total===540?'The report takes 500 as dollars. No error anywhere.':'The report finds no amount and silently counts 0.';
   }
   reader.m.color.set(C.green);
   return 'Shipped, and the report is right. Readers can move later.';
  },
 ],1600);
}
export const miss={
 fix:(s,c)=>({writer:'The old field was replaced, and the only check asked whether checkout could write. The report got a wrong total.',
  sale:'The check protected the report, but by replacing the field checkout cannot ship at all. Readers need time with both fields.'})[c.plan]||'',
 break:(s,c)=>s.aim==='wrong'
  ?'The report kept a right total with this plan. Think of a check that never looks at what the report reads.'
  :c.plan==='beside'?'Adding the field beside the old one ships the change. The question asks for a plan that does not.':'This plan ships the change, although wrongly. The question asks for one that holds it back.',
};
