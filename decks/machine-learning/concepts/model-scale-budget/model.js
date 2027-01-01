import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';

// Both models have already passed the same quality test.
export function run(plan){
 const batches=[1,2,4][plan],large=2+2*batches,small=4+batches;
 return {batches,large,small,result:large<small?0:large===small?1:2};
}
const plans=["Trial (1 batch)", "Pilot (2 batches)", "Rollout (4 batches)"];
const results=["Large costs less", "Equal bills", "Small costs less"];
const goals=[
 "Both models meet the target. Find a workload where the larger one costs less overall.",
 "Find the workload where serving savings just repay the extra training.",
 "Make the smaller model pay back its extra training and come out ahead."
];
const reasons=[
 "One batch saves one dollar on serving. That covers only half the two extra dollars spent training the small model.",
 "Two batches save two dollars on serving, exactly the extra cost of training the small model.",
 "Four batches save four dollars on serving, more than the two extra dollars spent training the small model."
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
  real:"Only compare costs after both models meet the target. Use the expected traffic over their whole life."
 },
 predict:{
  make:r=>({task:'predict',plan:pick(r),guess:0,show:['guess']}),
  q:s=>"Large costs 2 to train and 2 per batch. Small costs 4 to train and 1 per batch. Traffic is "+plans[s.plan]+'. '+"Which bill is lower, or do they tie?",
  solved:(s,c)=>c.guess===run(s.plan).result+1,
  answer:s=>({guess:run(s.plan).result+1}),
  why:s=>reasons[run(s.plan).result],
  real:"Only compare costs after both models meet the target. Use the expected traffic over their whole life."
 }
};
export const miss={
 arrange:(s,c)=>reasons[run(c.plan).result],
 predict:s=>reasons[run(s.plan).result]
};
export const figures={compare:{plan:2,show:['plan']}};
export const button='Play the example';
export const settings=s=>shown([
 options('plan',"Traffic",plans),
 options('guess','Your prediction',['Choose',...results])
],s);
export function timeline(g,c){
 const r=run(c.plan);
 const ok=!c.task||tasks[c.task].solved(c,c);
 // The y-intercept is the training bill. The slope is cost per batch.
 const x=n=>-4+n*1.85,z=v=>4.2-.82*v;
 const tracks=[{base:2,rate:2,col:C.purple},{base:4,rate:1,col:C.cyan}];
 g.link([x(0),z(0)],[x(4)+.6,z(0)],C.steel,.08);
 g.link([x(0),z(0)],[x(0),z(11)],C.steel,.08);
 for(let i=0;i<=4;i++)g.link([x(i),z(0)],[x(i),z(0)+.28],C.steel,.09);
 g.label('Batches →',0,0,5.8);
 g.label('Cost',-4.75,0,-4.35);
 const readout=tracks.map(({base,col},k)=>{
  g.disc(x(0),.12,z(base),.19,.12,col);
  const left=-1.8+4.6*k;
  g.disc(left-1.7,.1,-6.1,.2,.1,col);
  return g.label((k?'Small':'Large')+' $'+base,left,0,-6);
 });
 const guide=g.link([x(r.batches),z(0)],[x(r.batches),z(10)],C.steel,.065);
 guide.visible=false;
 function draw(from,to,a){
  tracks.forEach(({base,rate,col},k)=>{
   const val=n=>base+n*rate;
   const start=[x(from),z(val(from))],end=[x(to),z(val(to))];
   const line=g.link(start,end,col,.19);
   const tip=g.disc(end[0],.2,end[1],.22,.13,col);
   if(a)g.tween(650,q=>{
    line.scale.x=Math.max(.001,q);
    line.position.x=(tip.position.x=start[0]+q*(end[0]-start[0]))/2+start[0]/2;
    line.position.z=(tip.position.z=start[1]+q*(end[1]-start[1]))/2+start[1]/2;
   });
   readout[k].set((k?'Small':'Large')+' $'+val(to));
  });
 }
 return steps(r,ok,'Training alone costs $2 for the large model and $4 for the small one.',[
  ()=>{guide.visible=true;return 'The vertical line marks '+r.batches+(r.batches===1?' batch.':' batches.')+' Each costs $2 on large and $1 on small.'},
  a=>{draw(0,1,a);return 'One batch narrows the gap. The larger model still costs less.'},
  a=>{
   if(r.batches>1)draw(1,r.batches,a);
   const mark=g.disc(x(r.batches),.4,z(Math.min(r.large,r.small)),.25,.1,C.green);
   if(a&&r.batches>1){mark.visible=false;g.tween(660,q=>{mark.visible=q>.97})}
   return ['The trial ends before the lines meet. Large wins by $1.','At two batches both cost $6. The training gap has been repaid.','The lines crossed at two batches. By four, small costs $2 less.'][r.result];
  }
 ],1300);
}
