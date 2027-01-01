import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';

// Ten equal incomes. Only the distribution of the same raise changes.
const counts=[1,6,10],names=['One household','Six households','Everyone'];
export function incomes({plan,gain}){
 const n=counts[plan],values=Array.from({length:10},(_,i)=>20+(i<10-n?0:gain/n));
 const mean=values.reduce((a,b)=>a+b)/values.length,median=(values[4]+values[5])/2;
 return {values,mean,median};
}
const pick=r=>Math.floor(r()*3);
const goals=['Raise the mean without moving the middle.','Make the median rise more than the mean.','Give every household exactly the new mean.'];
const reasons=[
 'The extra money goes to one household. The fifth and sixth incomes both stay at 20, so the median stays put.',
 'Six households get the raise. Both middle incomes rise by the full share, more than the average gain across all ten.',
 'With an equal split, all ten incomes move together. Both middle incomes equal the new mean.'
];
export const tasks={
 split:{
  make(r){const goal=pick(r);return {task:'split',plan:(goal+1+Math.floor(r()*2))%3,goal,gain:60,show:['plan']}},
  q:s=>'Ten households start at 20 each. Divide a raise of 60 equally among the recipients. '+goals[s.goal],
  solved:(s,c)=>{
   const {mean,median,values}=incomes(c);
   return [median===20&&mean>20,median>mean,values.every(v=>v===mean)][s.goal];
  },
  answer:s=>({plan:s.goal}),
  why:s=>reasons[s.goal],
  real:'A rising average alone cannot tell you who received the increase.'
 },
 middle:{
  make:r=>({task:'middle',plan:pick(r),gain:60,guess:0,show:['guess']}),
  q:s=>['One household receives the entire raise.','Six households split the raise equally.','All ten households split the raise equally.'][s.plan]+' They started equal. Where will the median end up?',
  solved:(s,c)=>{const {mean,median}=incomes(s);return c.guess===Math.sign(median-mean)+2},
  answer:s=>({guess:[1,3,2][s.plan]}),
  why:s=>reasons[s.plan],
  real:'In a group of ten, check the fifth and sixth values after sorting.'
 }
};
export const miss={split:(s,c)=>reasons[c.plan],middle:s=>reasons[s.plan]};
export const figures={spread:{plan:0,gain:60,show:['plan']}};
export const settings=s=>shown([
 options('plan','Who gets the raise?',names),
 options('guess','Median',['Choose','Below the mean','At the mean','Above the mean'])
],s);
export const button='Share the raise';
export function timeline(g,c){
 const r=incomes(c);
 // A linear income scale, with a row per household in ranked order.
 const x=v=>-4.4+(v-20)*.145,z=i=>4.15-i*.89;
 const points=Array.from({length:10},(_,i)=>{
  const middle=i===4||i===5;
  g.link([x(20),z(i)],[x(80),z(i)],C.mute,.045);
  return g.disc(x(20),.21,z(i),middle?.265:.205,.12,middle?C.purple:C.steel);
 });
 g.label('20',x(20),0,5.3);
 g.label('80',x(80),0,5.3);
 const caption=g.label('Ten incomes',0,0,-5.65);
 const line=(value,col,a)=>{
  const marker=g.link([x(20),-4.35],[x(20),4.62],col,.135);
  marker.position.y=.11;
  if(a)g.move(marker,[x(value),.11,marker.position.z],540);
  else marker.position.x=x(value);
  return marker;
 };
 return steps(r,!c.task||tasks[c.task].solved(c,c),'One dot per household. The two purple dots are the middle pair. All start at 20.',[
  a=>{
   r.values.forEach((v,i)=>{
    if(a)g.move(points[i],[x(v),.21,z(i)],650);
    else points[i].position.x=x(v);
   });
   return ['One income jumps to 80. Nine stay at 20.','Six incomes rise to 30. Four stay at 20.','All ten incomes rise to 26.'][c.plan];
  },
  a=>{
   line(r.mean,C.cyan,a);
   caption.set('Mean '+r.mean);
   return 'The cyan line marks the mean. The same total raise always brings it to 26.';
  },
  a=>{
   if(r.median!==r.mean)line(r.median,C.purple,a);
   if(a)for(const i of [4,5])g.hop(points[i]);
   caption.set('Mean '+r.mean+' · Median '+r.median);
   return ['The middle pair stayed at 20. One large gain pulled the mean ahead.','The middle pair rose to 30. Four lower incomes hold the mean below it.','The purple pair sits on the mean. Everyone now earns 26.'][c.plan];
  }
 ],1400);
}
