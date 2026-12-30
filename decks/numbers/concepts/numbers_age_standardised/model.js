// Crude and age-standardised death rates. Two age groups and hypothetical yearly deaths per 100.
import {C} from '../../../../cards/stage.js';
import {pick,bar,travel} from '../../kit.js';
const RISK={safer:[1,5],risky:[2,10]};
// safer: which town has the lower risk at every age. oldA, oldB: share of old people. shared: use half old for both.
export function sim({safer,oldA,oldB,shared}){
 const town=id=>{
  const old=shared?.5:id==='A'?oldA:oldB,[young,elder]=RISK[id===safer?'safer':'risky'];
  const parts=[(1-old)*young,old*elder];
  return {id,old,young,elder,parts,rate:parts[0]+parts[1]};
 };
 return {A:town('A'),B:town('B')};
}
const lower=r=>r.A.rate<r.B.rate?'A':r.B.rate<r.A.rate?'B':null;
export const tasks={
 flip:{
  make(r){const safer=pick(r,['A','B']);return {task:'flip',safer,oldA:.5,oldB:.5,show:['oldA','oldB']}},
  q:s=>'Town '+s.safer+' has the lower risk of death at every age. Give the two towns age mixes that make its overall death rate the higher one.',
  solved:(s,c)=>lower(sim({...c,shared:false}))!==s.safer&&lower(sim({...c,shared:false}))!==null,
  answer:s=>s.safer==='A'?{oldA:.8,oldB:.2}:{oldA:.2,oldB:.8},
  why:s=>'Town '+s.safer+' has many old people and the other has few. Old age is risky everywhere, so the age mix can outweigh the lower risk.',
  real:'An overall death rate mixes the risk at each age with how many people are that age.'},
 fair:{
  make(r){const safer=pick(r,['A','B']),oldA=pick(r,[.2,.5,.8]),oldB=pick(r,[.2,.5,.8].filter(v=>v!==oldA));return {task:'fair',safer,oldA,oldB,show:['oldB']}},
  q:s=>'Town '+s.safer+' has the lower risk at every age. Use town A as your reference, and remove the effect of age differences from the comparison without changing town A.',
  solved:(s,c)=>c.oldB===s.oldA,
  answer:s=>({oldB:s.oldA}),
  why:()=>'With one shared age mix, any remaining gap comes from the risk at each age. Which mix you pick changes the size of the rates, so say which one was used.',
  real:'This is what an age-standardised rate does: apply each place’s risks to one fixed age mix.'},
};
export const figures={
 crude:{safer:'A',oldA:.2,oldB:.2,shared:false,show:['oldA']},
 shared:{safer:'A',oldA:.8,oldB:.2,shared:false,show:['shared']},
};
export const button='Count the deaths';
import {steps,shown,toggle} from '../../../../cards/steps.js';
const share=[[.2,'20%'],[.5,'50%'],[.8,'80%']];
export const settings=s=>shown([
 ['oldA','Town A older share',share],['oldB','Town B older share',share],
 toggle('shared','Age mix used','Own','Shared'),
],s);
const X=-3,W=7,D=.19,R=.8;
export function timeline(g,c){
 const r=sim(c),z={A:-2.7,B:1.5};
 const towns=['A','B'].map(id=>{
  const t=r[id],y=z[id];
  g.label('Town '+id+'<i>'+Math.round(t.old*100)+'% older</i>',-4.4,0,y);g.label('Deaths<i>per 100</i>',-4.4,0,y+1.75);
  // width: share of people. depth: risk at that age. The area of a block is its deaths.
  const widths=[(1-t.old)*W,t.old*W];
  const blocks=[[X,widths[0],t.young,C.cyan],[X+widths[0]+.1,widths[1],t.elder,C.purple]].map(([x,w,risk,col])=>bar(g,x,y,w,col,{d:risk*D,h:.25}));
  return {t,y,blocks,rate:g.label('',X,0,y+1.75,'num')};
 });
 // the legend uses the very colours of the bars
 bar(g,-2.9,-4.5,.6,C.cyan,{d:.45});g.label('Younger',-1.1,0,-4.5);
 bar(g,1,-4.5,.6,C.purple,{d:.45});g.label('Older',2.6,0,-4.5);
 const events=[0,1].map(i=>a=>{
  for(const {t,y,rate} of towns){
   const before=i?t.parts[0]:0;
   travel(g,[X+(i?(1-t.old)*W+.1:0),y],[X+before*R,y+1.75],t.parts[i]*R,i?C.purple:C.cyan,a,{d:.6,h:.3});
   rate.set((before+t.parts[i]).toFixed(1));rate.at(X+(before+t.parts[i])*R+.65,0,y+1.75);
  }
  return i?'The older deaths join them. The bars now show each town’s overall rate per 100 people.':'Share of people times risk gives deaths. The younger deaths drop into each town’s bar.';
 });
 const w=lower(r),ok=c.task?tasks[c.task].solved(c,c):w===c.safer;
 events.push(()=>w===c.safer?'Town '+w+' has the lower overall rate, matching its lower risk at every age.':w?'Town '+w+' looks safer overall, although town '+c.safer+' has the lower risk at every age.':'The overall rates are equal, although town '+c.safer+' has the lower risk at every age.');
 return steps(r,ok,'Block width is the share of people. Block depth is the risk of dying at that age. Hypothetical towns.',events,1200);
}
