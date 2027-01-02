// Each birth is a gate with its own risk, and an emergency needs care that is ready when it comes.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
import {flag,cross} from '../../../../cards/parts.js';

// Chances of harm in a lifetime, in parts per hundred: a sketch where A has twice B's risk per birth.
export const lifetime=(risk,births)=>risk*births;
export const wider=births=>lifetime(2,births)/lifetime(1,2)>2;
export const ready=c=>c.care==='full';
export const tasks={
 gap:{
  make:r=>({task:'gap',pair:pick(r,['A and B','East and West']),births:1,show:['births']}),
  q:s=>'Compare two places, '+s.pair+'. The first has twice the risk per birth, and women in the second have 2 births. How many births in the first make the lifetime gap wider than twice?',
  solved:(s,c)=>wider(c.births),
  answer:()=>({births:5}),
  why:()=>'A riskier birth repeated more often compounds the disadvantage beyond the gap for one birth.',
  real:'This sketch adds small chances, a close approximation when each is small.'},
 ready:{
  make:r=>({task:'ready',danger:pick(r,['sudden bleeding','a blocked labour']),care:'visit',show:['care']}),
  q:s=>'A woman may meet '+s.danger+' at any hour. Which arrangement can treat it?',
  solved:(s,c)=>ready(c),
  answer:()=>({care:'full'}),
  why:()=>'Emergencies need skilled people, equipment and transport available around the clock.',
  real:'Noticing danger helps, but the woman still needs care that can treat it.'},
};
export const miss={
 gap:(s,c)=>c.births===1?'With fewer births in the first place, its lifetime gap is smaller than the gap per birth.':'With the same number of births in both, the lifetime gap just matches the gap per birth.',
 ready:(s,c)=>c.care==='visit'?'A visit planned weeks earlier cannot treat an emergency that starts at night.':'A nearby helper can see the danger but cannot give blood or surgery without a way to reach them.',
};
export const figures={path:{births:1,show:['births']}};
export const button='Walk the path';
export const settings=s=>shown([
 numbers('births','Births',[1,2,5]),
 choices('care','Care',{visit:'One visit',helper:'Helper nearby',full:'Helper and transport'}),
],s);
export function timeline(g,c){
 if(c.task==='ready')return emergency(g,c);
 const n=c.births,gap=c.task==='gap',ok=gap?wider(n):true;
 const X=i=>-3.8+i*1.9;
 g.slab(0,-1,10.6,1.4,C.mist,.1);g.label(gap?'First place':'One life',-3.8,0,-3.2);
 if(gap){g.slab(0,2.6,10.6,1.4,C.mist,.1);g.label('Second place',-3.8,0,4.4);for(const i of [0,1]){g.slab(X(i),2.6,.4,1.6,C.gold,.7)}}
 const w=g.person(-5,-1,C.purple);
 const total=g.label('Risk 0',2.6,0,-3.2);
 const events=Array.from({length:n},(_,i)=>a=>{
  g.slab(X(i),-1,.4,1.6,gap?C.red:C.gold,gap?1.3:.7);
  place(g,w,X(i)+.8,.1,-1,a);
  total.set('Risk '+lifetime(gap?2:1,i+1));
  if(i<n-1)return 'Birth '+(i+1)+': one more chance for a serious emergency.';
  if(gap)return ok?'Lifetime risk is '+lifetime(2,n)+' against 2, far more than twice.':'Lifetime risk is '+lifetime(2,n)+' against 2, not more than twice.';
  return n===1?'One birth means one chance for things to go wrong.':'Every gate has the same chance, and they add up over a life.';
 });
 return steps({},ok,'Each gate is a birth with its own chance of harm.',events,900);
}
function emergency(g,c){
 const ok=ready(c);
 g.slab(-3.6,1.4,2.8,2.8,C.wood);g.person(-3.6,1.4,C.purple);g.label('Home at night',-3.6,0,4);
 g.slab(3.6,-2,3,3,C.pale);g.box(g.group(3.6,0,-2.4),1.8,1.4,1,.08,g.mat(C.white),0,.7,0);g.label('Blood and surgery',3.4,0,-4.8);
 flag(g,4.6,-1.2,C.green);
 g.link([-2.2,.6],[2.2,-1.2],C.grey,.35);
 return steps({},ok,'An emergency starts at home. Watch whether treatment can be reached.',[
  a=>{const x=g.disc(-2.6,.3,1.4,.3,.5,C.red);if(a)g.hop(x);return 'The danger begins suddenly, with no appointment.'},
  a=>{
   if(c.care==='visit')return 'The planned visit was weeks ago. Nobody is there now.';
   const h=g.person(-2.4,2.6,C.cyan);if(a)g.hop(h);
   if(c.care==='helper')return 'A trained helper arrives and recognises the danger.';
   const car=g.group(-2.2,0,.6);g.box(car,1.3,.6,.9,.1,g.mat(C.green),0,.5,0);place(g,car,2.2,0,-1,a);
   return 'The helper calls transport, ready at any hour.';
  },
  a=>{if(ok)return 'She reaches people and equipment that can treat the emergency.';const q=cross(g,.2,.9,-.4,1.3);if(a)g.shake(q);return c.care==='helper'?'Without transport, the treatment she needs stays out of reach.':'No skilled care or equipment is ready when the danger comes.'},
 ],1400);
}
