import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';

// Illustrative test observations from three runs, not a universal training rule.
export function run(plan){
 const code=plan!==1,invoices=plan!==0;
 return {code,invoices,result:code&&invoices?2:code?0:1};
}
const plans=["Code only", "Invoices only", "Both kinds"];
const results=["Code passes", "Invoices pass", "Both pass"];
const goals=[
 "Keep the original code skill and leave the invoice task unlearned.",
 "Reproduce a regression. Get invoices right but lose the original code skill.",
 "Make this run pass a fresh test of each skill after tuning."
];
const reasons=[
 "Only code examples reached the model. Code still passes, but invoices fail.",
 "Only invoices reached the shared weights. The invoice test passes but the old code test fails.",
 "The mixed run practised both tasks. Here both pass, though a different run may still regress."
];
const pick=r=>Math.floor(r()*plans.length);
export const tasks={
 arrange:{
  make(r){
   const want=pick(r);
   return {task:'arrange',want,plan:(want+1+Math.floor(r()*2))%3,show:['plan']};
  },
  q:s=>goals[s.want],
  solved:(s,c)=>run(c.plan).result===s.want,
  answer:s=>({plan:s.want}),
  why:s=>reasons[s.want],
  real:"These are example results. Mixing in old tasks can help, but only a fresh test tells you what survived."
 },
 predict:{
  make:r=>({task:'predict',plan:pick(r),guess:0,show:['guess']}),
  q:s=>"The pointer starts in the code range. Training mix is "+plans[s.plan]+'. '+"After training, which tests pass?",
  solved:(s,c)=>c.guess===run(s.plan).result+1,
  answer:s=>({guess:run(s.plan).result+1}),
  why:s=>reasons[run(s.plan).result],
  real:"These are example results. Mixing in old tasks can help, but only a fresh test tells you what survived."
 }
};
export const miss={
 arrange:(s,c)=>reasons[run(c.plan).result],
 predict:s=>reasons[run(s.plan).result]
};
export const figures={compare:{plan:1,show:['plan']}};
export const button='Play the example';
export const settings=s=>shown([
 options('plan',"Training set",plans),
 options('guess','Your prediction',['Choose',...results])
],s);
export function timeline(g,c){
 const r=run(c.plan);
 const ok=!c.task||tasks[c.task].solved(c,c);
 // A one-dimensional illustration of two tasks sharing a parameter.
 const target=[-3,3,0][c.plan];
 const dial=g.group(-2.4,.15,0);
 g.label('Code passes',-2.2,0,-4.9);
 g.label('Invoices pass',2,0,4.4);
 for(const [x,z,col] of [[-1.65,-2.7,C.purple],[1.65,2.7,C.cyan]]){
  g.slab(0,z,8.8,.8,C.mist,.1);
  g.slab(x,z,5.5,.84,col,.24);
 }
 for(let x=-4;x<=4;x++)g.link([x,-.34],[x,.34],C.steel,.08);
 g.link([-4.4,0],[4.4,0],C.steel,.12);
 g.box(dial,.11,.16,7,.03,g.mat(C.blue),0,.3,0);
 const knob=g.disc(0,.37,0,.42,.17,C.blue);dial.add(knob);
 const report=g.label('Before training',0,0,6);
 return steps(r,ok,'One shared weight sets both results in this toy model. Follow the blue pointer.',[
  a=>{
   if(a)g.move(dial,[target,.15,0],660);else dial.position.x=target;
   report.set('After training');
   return ['Code practice pulls the weight further left.','Invoice training moves the weight past the end of the code range.','Mixed practice moves the weight into the overlap.'][r.result];
  },
  a=>{
   const test=g.disc(target,.7,-2.7,.35,.12,r.code?C.green:C.red);
   if(a)g.hop(test);
   return r.code?'Code still passes. The pointer crosses the purple band.':'The code test fails. The pointer has left the purple band.';
  },
  a=>{
   const test=g.disc(target,.7,2.7,.35,.12,r.invoices?C.green:C.red);
   if(a)g.hop(test);
   report.set(results[r.result]);
   return ['Code survives, but the pointer misses the invoice band.','The invoice test passes at the cost of the old code skill.','Both pass here. A different pair of tasks may have no overlap.'][r.result];
  }
 ],1250);
}
