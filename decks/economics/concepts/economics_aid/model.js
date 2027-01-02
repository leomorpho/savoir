// A narrow aim can be checked directly. A ruler paid from abroad needs taxpayers less.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';

export const right=sent=>sent==='arrived'?'met':'missed';
export const need=c=>({donor:1,half:2,local:4})[c.funds];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 verdict:{
  make:r=>({task:'verdict',sent:pick(r,['arrived','stuck']),verdict:'all',show:['verdict']}),
  q:s=>s.sent==='arrived'?'Donor nets reached homes and malaria fell. National growth stayed the same. Pick the fair verdict.':'Donor nets sat in a warehouse and malaria stayed high. National growth stayed the same. Pick the fair verdict.',
  solved:(s,c)=>c.verdict===right(s.sent),
  answer:s=>({verdict:right(s.sent)}),
  why:s=>s.sent==='arrived'?'The health aim was met. One project cannot settle what aid does for growth.':'The health aim was missed. That says this delivery failed, not that all aid fails.',
  real:'State the aim first, then check what was delivered.'},
 payer:{
  make:r=>({task:'payer',ask:pick(r,['roads','clinics']),funds:'donor',show:['funds']}),
  q:s=>'Citizens want better '+s.ask+'. Choose the funding under which their ruler most depends on them.',
  solved:(s,c)=>c.funds==='local',
  answer:()=>({funds:'local'}),
  why:()=>'A ruler living on local taxes must keep taxpayers somewhat willing to pay, which gives them leverage.',
  real:'How much aid weakens accountability is disputed, and cutting it can hurt people who had no say.'},
};
export const miss={
 verdict:(s,c)=>c.verdict==='all'?'One project cannot show that all aid works. Judge this one against its own stated aim.':c.verdict==='met'?'The nets never reached homes and malaria stayed high, so the health aim was not met.':'Malaria fell after the nets arrived. Flat national growth does not turn that into a health failure.',
 payer:(s,c)=>c.funds==='donor'?'Most money comes from abroad, so the ruler has less need to keep local taxpayers willing.':'Local taxes matter somewhat here, but donors still cover half, so the pull is weaker.',
};
export const figures={nets:{nets:false,show:['nets']}};
export const button='Fund the project';
export const settings=s=>shown([
 toggle('nets','Bed nets','Not funded','Funded'),
 choices('verdict','Verdict',{met:'Health aim met',missed:'Health aim missed',all:'All aid works'}),
 choices('funds','Money from',{donor:'Mostly donors',half:'Half each',local:'Local taxes'}),
],s);
export function timeline(g,c){
 if(c.task==='payer'){
  const ok=c.funds==='local',n=need(c);
  g.slab(0,-3,3,2.4,C.lilac);g.person(0,-3,C.night);g.label('Ruler',0,0,-5);
  g.slab(-3.6,1.6,2.6,2.6,C.pale);g.label('Donor',-3.6,0,4);
  const ps=[0,1,2,3].map(i=>g.person(1.6+(i%2)*1.6,.8+Math.floor(i/2)*1.6,C.purple));g.label('Taxpayers',2.4,0,4);
  return steps({},ok,'Follow the money that keeps the ruler’s government running.',[
   a=>{const d=c.funds==='donor'?5:c.funds==='half'?3:1,t=c.funds==='donor'?1:c.funds==='half'?3:5;
    for(let i=0;i<d;i++){const k=g.disc(-3.6+(i%3)*.6-.6,.22,1+Math.floor(i/3)*.7,.26,.25,C.gold);place(g,k,-2+i*.35,.22,-1.6,a)}
    for(let i=0;i<t;i++){const k=g.disc(2.4,.22,2,.26,.25,C.gold);place(g,k,.4+i*.4,.22,-1.2+i*.1,a)}
    return c.funds==='donor'?'Nearly all of the money comes from the donor.':c.funds==='half'?'Donors and local taxpayers each pay about half.':'Local taxes pay for nearly all of it.'},
   a=>{g.link([0,-2],[2.4,.4],ok?C.green:C.mute,n*.14);if(a&&ok)g.hop(ps[0]);return ok?'The ruler needs taxpayers to keep paying, so their demands carry more weight.':'The ruler can manage with less from citizens, so their demands carry less weight.'},
  ],1400);
 }
 const task=!!c.task,arrived=task?c.sent==='arrived':c.nets;
 const ok=task?c.verdict===right(c.sent):c.nets;
 g.slab(-3,-1.6,3,2.8,C.mist);g.label(task?'Homes':'Clinic',-3,0,-4);
 const sick=[0,1,2].map(i=>g.disc(-3.8+i*.8,.22,-1,.3,.35,C.red));
 g.label('Malaria cases',-3,0,1);
 for(let i=0;i<4;i++)g.slab(1.2+i*1.2,-1,1,.25,C.blue,.35);
 g.label('National growth',3,0,1);
 const store=g.slab(-3,3.6,2.4,1.6,C.grey,.4);
 return steps({},ok,'Nets are meant to cut malaria. Growth is a separate, larger hope.',[
  a=>{
   if(arrived){for(let i=0;i<3;i++){const net=g.box(g.group(-3,0,3.6),.7,.15,.9,.05,g.mat(C.white),0,.5,0);place(g,net.parent,-3.8+i*.8,.5,-2,a)}return 'The nets leave the store and reach homes.'}
   return task?'The nets stay in the store and never reach a home.':'No nets are funded, so none reach a home.';
  },
  a=>{
   if(arrived){sick[1].visible=sick[2].visible=false;return task?ok?'Malaria falls and growth stays flat. Your verdict matches the health aim.':'Malaria falls and growth stays flat. Your verdict does not follow from that.':'Malaria falls, while the growth line stays where it was.'}
   return task?ok?'Malaria stays high. Your verdict matches what this project delivered.':'Malaria stays high and growth stays flat. Your verdict does not follow.':'Malaria stays high. The growth line is the same either way in this sketch.';
  },
 ],1400);
}
