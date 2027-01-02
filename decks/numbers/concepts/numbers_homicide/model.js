import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// The small town has 1,000 residents and 10 events. The large town has more events and a population you choose.
export const towns=({pop,events=20})=>({big:events,small:10,bigRate:events*1000/pop,smallRate:10});
export const army=({spend,economy})=>({spend,share:spend*100/economy});
export const tasks={
 risk:{
  make(r){return {task:'risk',events:pick(r,[20,30]),pop:1000,show:['pop']}},
  q:s=>'The large town has '+s.events+' events, the small one 10. Make one resident of the large town face the lower risk.',
  solved:(s,c)=>towns(c).bigRate<towns(c).smallRate,
  answer:()=>({pop:4000}),
  why:s=>'Spread over 4000 residents, '+s.events+' events is under 10 per 1000. The count stays higher while the risk is lower.',
  real:'Use counts to plan care for every case and rates to compare risk.'},
 burden:{
  make(r){return {task:'burden',goal:pick(r,['lighter','heavier']),spend:50,economy:1000,show:['spend','economy']}},
  q:s=>s.goal==='lighter'?'Spending was 50 of 1000. Make it a record sum that is a smaller slice.':'Spending was 50 of 1000. Make it a smaller sum that is a heavier slice.',
  solved:(s,c)=>s.goal==='lighter'?c.spend>50&&army(c).share<5:c.spend<50&&army(c).share>5,
  answer:s=>s.goal==='lighter'?{spend:80,economy:2000}:{spend:40,economy:500},
  why:s=>s.goal==='lighter'?'The economy grew faster than spending, so more money is a smaller share.':'The economy shrank faster than spending, so less money is a larger share.',
  real:'A record in money says nothing yet about the burden.'},
};
export const miss={
 risk:(s,c)=>'With '+c.pop+' residents the large town has '+towns(c).bigRate+' events per 1000, not below the small town’s 10.',
 burden:(s,c)=>'Spending is '+c.spend+' of '+c.economy+', a share of '+army(c).share+'%. The money and the slice do not both move as asked.',
};
export const figures={pair:{pop:1000,events:20,show:['pop']}};
export const button='Count the cases';
export const settings=s=>shown([
 ['pop','Large town residents',[[1000,'1000'],[2000,'2000'],[4000,'4000']]],
 ['spend','Army spending',[[40,'40'],[50,'50'],[80,'80']]],
 ['economy','Whole economy',[[500,'500'],[1000,'1000'],[2000,'2000']]],
],s);

export function timeline(g,c){
 if(c.task==='burden'){
  const r=army(c),w=c.economy/250;
  g.slab(0,0,w,2.4,C.mist,.5);
  const slice=w*r.share/100*4;
  g.slab(-w/2+slice/2,0,slice,1.6,C.red,1);
  const total=g.label('Economy '+c.economy,0,0,-3.2,'pill'),part=g.label('Army '+c.spend,0,0,3.4,'pill');
  return steps(r,tasks.burden.solved(c,c),'The pale bar is the whole economy. The red part is army spending, drawn four times wide.',[
   ()=>'The economy is '+c.economy+' and army spending '+c.spend+'.',
   ()=>{part.set('Share '+r.share+'%','pill blue');return 'Spending is '+r.share+'% of the economy. It was 5%.'},
  ],1100);
 }
 const r=towns(c);
 const crowd=(x,n,events,name)=>{
  g.slab(x,0,4.6,6.4,C.mist);g.label(name,x,0,-4.6);
  const dots=[];for(let i=0;i<n;i++)dots.push(g.disc(x-1.9+(i%8)*.54,.22,-2.7+Math.floor(i/8)*(n>24?.4:.8),.17,.16,C.mute));
  return dots;
 };
 // Each dot stands for 50 residents.
 const big=crowd(-2.7,c.pop/50,r.big,'Large town'),small=crowd(2.7,20,10,'Small town');
 const a1=g.label('',-2.7,0,4.9),a2=g.label('',2.7,0,4.9);
 const light=(dots,n,a)=>{for(let i=0;i<Math.min(n,dots.length);i++){dots[i].m.color.set(C.red);if(a)g.hop(dots[i])}};
 return steps(r,c.task?tasks.risk.solved(c,c):true,'Each dot is 50 residents. Count the red events, then compare how thinly they spread.',[
  a=>{light(big,r.big/2,a);light(small,5,a);a1.set(r.big+' events','pill');a2.set('10 events','pill');return 'The large town records more events: '+r.big+' against 10. Each red dot is 2.'},
  ()=>{a1.set(r.bigRate+' per 1000','pill blue');a2.set('10 per 1000','pill blue');return 'Per 1000 residents: '+r.bigRate+' in the large town, 10 in the small one.'},
  ()=>r.bigRate<10?'More events, but lower risk for one resident.':r.bigRate>10?'More events and more risk.':'More events, the same risk.',
 ],1200);
}
