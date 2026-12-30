// CO2 stock and flows. Hypothetical units: the extra CO2 in the air, emissions per period, and uptake by sea and plants.
import {C} from '../../../../cards/stage.js';
import {pick,bar,travel} from '../../kit.js';
// Uptake is a share of the extra CO2 already in the air, not of this period's emissions.
export function sim({extra,e,weak}){
 const share=weak?.05:.1,path=[extra],taken=[];
 for(let i=0;i<5;i++){const x=path[i],u=x*share;taken.push(u);path.push(x+e-u)}
 return {path,taken,change:path[1]-path[0],end:path[5]};
}
const flat=r=>Math.abs(r.change)<1e-9;
export const tasks={
 hold:{
  make(r){const extra=pick(r,[20,40]),weak=r()<.4;return {task:'hold',extra,weak,e:6,show:['e']}},
  q:s=>'The air holds '+s.extra+' extra units and sinks take '+(s.weak?'a twentieth':'a tenth')+' of that each period. Choose emissions that hold the level steady.',
  solved:(s,c)=>flat(sim(c)),
  answer:s=>({e:s.extra*(s.weak?.05:.1)}),
  why:()=>'The level holds only when what goes in equals what is taken out. Sinks take a share of the extra already there.',
  real:'Flat emissions can still fill the air. Only the gap between emissions and uptake changes the level.'},
 fall:{
  make(r){const [extra,weak]=pick(r,[[20,false],[40,false],[40,true]]);return {task:'fall',extra,weak,e:6,show:['e']}},
  q:s=>'The air holds '+s.extra+' extra units and sinks take '+(s.weak?'a twentieth':'a tenth')+' of that each period. Keep emitting something, yet make the level fall.',
  solved:(s,c)=>c.e>0&&sim(c).change<-1e-9,
  answer:s=>({e:s.extra===40&&!s.weak?2:1}),
  why:()=>'A level falls when uptake is larger than emissions. As the extra shrinks, uptake shrinks too, so the fall slows.',
  real:'Emissions can stay above zero while the level falls, only if they stay below what sinks take.'},
};
export const figures={
 emit:{extra:20,e:4,weak:false,show:['e']},
 sinks:{extra:20,e:2,weak:false,show:['weak']},
};
export const button='Let time pass';
import {steps,shown,numbers,toggle} from '../../../../cards/steps.js';
export const settings=s=>shown([
 numbers('e','Emissions',[0,1,2,4,6]),toggle('weak','Sinks','Strong','Weak'),
],s);
const X=-3.4,K=.12,f=n=>String(Math.round(n*10)/10);
export function timeline(g,c){
 const r=sim(c);
 g.label('Emitted<i>units</i>',-4.75,0,-3);g.label('In the air<i>units</i>',-4.75,0,0);g.label('Taken up<i>units</i>',-4.75,0,3);
 g.slab(0,3,7,1.7,C.pale);
 const air=bar(g,X,0,c.extra*K,C.blue,{d:1.3});
 g.slab(X+c.extra*K,0,.07,2.3,C.gold,.6);
 g.label('start',X+c.extra*K,0,-1.7,'pill gold');
 const amount=g.label(f(c.extra),X+c.extra*K+.6,0,0,'num');
 const events=[0,1,2,3,4].map(i=>a=>{
  const x=r.path[i],u=r.taken[i];
  if(c.e)travel(g,[X,-3],[X+x*K,0],c.e*K,C.gold,a,{d:1,y:.1});
  travel(g,[X+(x-u)*K,0],[X+1.5*i,3],u*K-.03,C.green,a,{d:1});
  air.to(r.path[i+1]*K,a,600);amount.set(f(r.path[i+1]));amount.at(X+r.path[i+1]*K+.6,0,0);
  return 'Period '+(i+1)+': '+f(c.e)+' goes in and '+f(u)+' is taken up.';
 });
 const way=r.end-r.path[0];
 events.push(()=>Math.abs(way)<1e-9?'The level holds: in equals out.':way>0?'The level rose, even though sinks took some every period.':'The level fell, because sinks took more than was emitted.');
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):way<=0,'Watch the blue bar. Emissions add to it, and sinks take part of what is there.',events,1000);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 hold:(s,c)=>{
  const u=f(sim(c).taken[0]);
  return c.e>u?'Emissions are '+c.e+' a period but the sinks take up only '+u+' at first, so the level climbs.'
   :'The sinks take up '+u+' at first but emissions are only '+c.e+', so the level falls instead of holding.';
 },
 fall:(s,c)=>{
  const u=f(sim(c).taken[0]);
  return !c.e?'The level fell, but nothing was emitted. The task is to keep emitting something and still make the level fall.'
   :c.e>+u?'Emissions are '+c.e+' a period but the sinks take up only '+u+' at first, so the level rises.'
   :'Emissions of '+c.e+' equal what the sinks take up, so the level stays at '+c.extra+'. It has to fall.';
 },
};
