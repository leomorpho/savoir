import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
const counts={low:1,mid:3,high:5};
export function run({pick,sound}){
 const hits=counts[pick],falseAlarms=sound/100;
 return {hits,falseAlarms,total:hits+falseAlarms,majority:Math.sign(hits-falseAlarms)};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['pick'],sound:300,pick:'low',goal:r()<.5?1:0}),
  q:s=>'There are 300 sound parts. Make '+(s.goal?'most alerts real faults.':'exactly half the alerts real faults.'),
  solved:(s,c)=>run(c).majority===s.goal,
  answer:s=>({pick:s.goal?'high':'mid'}),
  why:s=>'Three sound parts trigger alerts. '+(s.goal?'Five faults outnumber them.':'Three faults match them.'),
  real:'Estimate precision on a realistic mix of cases.'},
 break:{
  make:r=>({task:'break',show:['pick'],sound:r()<.5?200:300,pick:'high'}),
  q:s=>'All faults are caught. With '+s.sound+' sound parts, make most alerts false.',
  solved:(s,c)=>run(c).majority<0,
  answer:s=>({pick:'low'}),
  why:s=>'Just one fault competes with '+s.sound/100+' false alarms. The inspector spends most reviews on sound parts.',
  real:'A small false-positive rate alone cannot predict the review workload.'}
};
export const figures={demo:{show:['pick'],sound:300,pick:'low'}};
export const button='Inspect the parts';
export const settings=s=>shown([choices('pick','Faults',{low:'1 part',mid:'3 parts',high:'5 parts'})],s);

export function timeline(g,c){
 const t=run(c),x=i=>(i-(t.total-1)/2)*1.15;
 g.label(t.hits+' faulty',-2.7,0,-6.5);
 g.label(c.sound+' sound',2.7,0,-6.5);
 g.person(0,6.2,C.purple);
 g.slab(0,3.1,9.8,1.8,C.pale);
 const result=g.label('Inspector',3,0,5.7);
 const parts=(n,x,col)=>Array.from({length:n},(_,i)=>g.disc(x+((i%3)-1)*1.25,0,-4.3+1.55*Math.floor(i/3),.5,.42,col));
 const trueParts=parts(t.hits,t.hits===1?-1.4:-2.65,C.purple);
 const errors=[];
 const stacks=Array.from({length:t.falseAlarms},(_,i)=>g.disc(1.45+i*1.35,0,-3.6,.59,1.3,C.steel));
 return steps(t,c.task?tasks[c.task].solved(c,c):t.majority>0,'Every fault and one sound part per grey stack of 100 reach the desk.',[
  a=>{trueParts.forEach((o,i)=>place(g,o,x(i),.25,3.1,a));return 'All faulty parts go to the inspector.'},
  a=>{stacks.forEach((o,i)=>{const part=g.disc(o.position.x,1.3,-3.6,.5,.42,C.steel);errors.push(part);place(g,part,x(i+t.hits),.25,3.1,a)});
   return 'One sound part per hundred also gets flagged.'},
  a=>{trueParts.forEach(o=>o.m.color.set(C.green));errors.forEach(o=>o.m.color.set(C.red));result.set(t.hits+' of '+t.total+' real');
   return t.majority<0?'Most alerts are false even though only one in a hundred sound parts was flagged.':t.majority?'Real faults outnumber the false alarms in this batch.':'Half the alerts point to faults. The other half waste a review.'}
 ],1300);
}
export const miss={
 fix:(s,c)=>'There are '+run(c).hits+' real alerts and three false alarms. '+(s.goal?'The true alerts need to outnumber the false ones.':'The two groups need equal numbers.'),
 break:(s,c)=>'With '+run(c).hits+' faults caught and '+s.sound/100+' false alerts, the mistakes do not form a majority.'
};
