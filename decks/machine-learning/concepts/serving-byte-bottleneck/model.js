import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';

// Steady-state pipeline. These two streams overlap, so the slower one sets the pace.
export function run(plan){
 const bytes=plan===0?4:2,math=plan===1?3:2;
 return {bytes,math,time:Math.max(bytes,math),result:bytes>math?0:bytes<math?1:2};
}
const plans=["Faster math", "Wider bus", "Both"];
const results=["Wait for bytes", "Wait for math", "Finish together"];
const goals=[
 "Leave the step waiting for weights despite buying an upgrade.",
 "Make weight delivery finish early while arithmetic still has work left.",
 "Make both parts finish together in two ticks."
];
const reasons=[
 "Faster math leaves the four-tick transfer unchanged. The processor still waits for weights.",
 "A wider bus delivers the weights in two ticks. Math still takes three, so it finishes last.",
 "Both upgrades bring the two streams down to two ticks. Neither holds the other up."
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
  real:"A wider memory bus can deliver more bytes at once. Once math takes longer, moving bytes faster alone stops helping."
 },
 predict:{
  make:r=>({task:'predict',plan:pick(r),guess:0,show:['guess']}),
  q:s=>"Weight delivery takes four ticks and math takes three. Each upgrade cuts its own time to two. Upgrade is "+plans[s.plan]+'. '+"What limits the step?",
  solved:(s,c)=>c.guess===run(s.plan).result+1,
  answer:s=>({guess:run(s.plan).result+1}),
  why:s=>reasons[run(s.plan).result],
  real:"A wider memory bus can deliver more bytes at once. Once math takes longer, moving bytes faster alone stops helping."
 }
};
export const miss={
 arrange:(s,c)=>reasons[run(c.plan).result],
 predict:s=>reasons[run(s.plan).result]
};
export const figures={compare:{plan:0,show:['plan']}};
export const button='Play the example';
export const settings=s=>shown([
 options('plan',"Upgrade",plans),
 options('guess','Your prediction',['Choose',...results])
],s);
export function timeline(g,c){
 const r=run(c.plan);
 const ok=!c.task||tasks[c.task].solved(c,c);
 // A bus lane carries one chunk per tick. Each arithmetic lane finishes one operation.
 const lanes=4/r.bytes,units=6/r.math;
 const chip=(x,z,w,d)=>{
  for(const side of [-1,1])for(let i=-2;i<=2;i++)
   g.slab(x+side*w/2,z+i*.57,.49,.24,C.steel,.19);
  g.slab(x,z,w,d,C.night,.3);
 };
 chip(-3.6,-1,2.2,3.8);
 chip(2.85,0,3.65,6.8);
 g.label('Memory',-3.6,0,-4.6);
 g.label('Processor',2.85,0,-4.6);
 g.label(lanes===1?'1 lane':'2 lanes',-.8,0,-3.3);
 const z=j=>-1+(j-(lanes-1)/2)*1.4;
 for(let j=0;j<lanes;j++)g.link([-2.55,z(j)],[1.4,z(j)],C.steel,.26);
 const bits=Array.from({length:4},(_,i)=>g.disc(-4.02+i%2*.85,.32,-1.75+Math.floor(i/2)*1.45,.32,.26,C.cyan));
 const ops=Array.from({length:6},(_,i)=>{
  const tile=g.slab(2+i%3*.88,1+Math.floor(i/3)*1.14,.73,.92,C.purple,.48);
  return tile;
 });
 const status=g.label('6 calculations left',0,0,5.1);
 const advance=(n,a)=>{
  const left=Math.max(0,6-units*n);
  status.set('Tick '+n+' · '+left+' calculations left');
  bits.forEach((b,i)=>{
   if(Math.floor(i/lanes)!==n-1)return;
   const v=z(i%lanes);
   if(a)g.tween(600,q=>{
    b.position.set(-3.6+(5.35+i*.72)*q,.52,v+(-1.55-v)*Math.max(0,q-.8)*5);
   });
   else b.position.set(1.75+i*.72,.52,-1.55);
  });
  ops.forEach((o,i)=>{
   if(Math.floor(i/units)===n-1){o.m.color.set(C.green);if(a)g.hop(o)}
  });
 };
 return steps(r,ok,'Cyan data moves into the chip. Purple operations on earlier data turn green.',[
  a=>{advance(1,a);return 'Each tick moves '+lanes+(lanes===1?' chunk':' chunks')+' and completes '+units+' calculations.'},
  a=>{advance(2,a);return ['Math is done. Two chunks still need the single lane.','All four chunks arrived. Two calculations are still purple.','Both lanes and all three arithmetic units finish together.'][r.result]},
  a=>{
   if(r.time>=3)advance(3,a);

   if(r.time===4)return 'One more chunk waits in memory. Math finished a tick ago.';
   return ['Four ticks. Faster math could not shorten the wait for weights.','Three ticks. Math now sets the pace.','Two ticks. The two streams now keep pace.'][r.result];
  },
  ...(r.time===4?[a=>{advance(4,a);return 'Four ticks. Faster math could not shorten the wait for weights.'}]:[])
 ],1200);
}
