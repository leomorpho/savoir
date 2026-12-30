// Recycling and a growing stock. Hypothetical amounts of material put into products in six periods.
import {C} from '../../../../cards/stage.js';
import {pick,bar,travel} from '../../kit.js';
const MADE={growing:[2,4,6,8,10,12],slow:[6,7,8,9,10,11],steady:[10,10,10,10,10,10]};
// Material made in one period comes back as scrap life periods later, and only a share is recovered.
export function sim({growth,rec,life}){
 const made=MADE[growth],demand=made[5],back=made[5-life],scrap=back*rec;
 return {made,demand,back,scrap,ore:Math.max(0,demand-scrap)};
}
const HALF={half:r=>r.scrap>=r.demand/2,quarter:r=>r.scrap<=r.demand/4};
const WANT={half:'at least half',quarter:'at most a quarter'};
export const tasks={
 share:{
  make(r){const [growth,want]=pick(r,[['growing','half'],['growing','quarter'],['slow','half']]);return {task:'share',growth,want,rec:want==='half'?.5:1,life:want==='half'?4:2,show:['rec','life']}},
  q:s=>'Products are still being built '+(s.growth==='slow'?'slightly':'much')+' faster every period. Make scrap cover '+WANT[s.want]+' of what is built now.',
  solved:(s,c)=>HALF[s.want](sim(c)),
  answer:s=>s.want==='half'?{rec:1,life:2}:{rec:.5,life:4},
  why:s=>s.want==='half'?'Short-lived products come back soon, when less was built long ago than now, and careful recovery keeps more.':'Long-lived products come back from a time of much smaller output, and weak recovery loses half of that.',
  real:'Scrap supply reflects what was built long ago and how well it is recovered.'},
 ore:{
  make(r){const life=pick(r,[2,4]);return {task:'ore',life,want:pick(r,['none',life===2?4:8,5]),growth:'growing',rec:.5,show:['growth','rec']}},
  q:s=>'Products last '+s.life+' periods. '+(s.want==='none'?'Make new ore unnecessary this period.':'Make the ore needed this period exactly '+s.want+' units.'),
  solved:(s,c)=>sim(c).ore===(s.want==='none'?0:s.want),
  answer:s=>s.want==='none'?{growth:'steady',rec:1}:s.want===5?{growth:'steady',rec:.5}:{growth:'growing',rec:1},
  why:s=>s.want==='none'?'Only a stock that has stopped growing, with full recovery, can be fed by its own waste.':'Ore fills the gap between what is built now and what comes back from the past.',
  real:'A growing stock cannot be fed by its own waste.'},
};
export const figures={
 lag:{growth:'growing',rec:1,life:2,show:['growth']},
 recover:{growth:'steady',rec:.5,life:2,show:['rec']},
};
export const button='Build this period';
import {steps,shown,choices} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('growth','Production',{growing:'Growing',steady:'Steady'}),
 ['rec','Recovery',[[.5,'50%'],[1,'100%']]],['life','Product life',[[2,'2'],[4,'4']]],
],s);
const X=-3,K=.55,z=i=>-3.9+i*.85;
export function timeline(g,c){
 const r=sim(c),old=5-c.life;
 g.label('Earlier<i>units</i>',-4.5,0,z(0));g.label('Now<i>units</i>',-4.5,0,z(5));g.label('Supply<i>units</i>',-4.5,0,3.4);
 const bars=r.made.slice(0,5).map((v,i)=>bar(g,X,z(i),v*K,C.steel,{d:.6}));
 const now=bar(g,X,z(5),0,C.blue,{d:.6});
 const events=[
  a=>{now.to(r.demand*K,a,600);return 'This period needs '+r.demand+' units of material.'},
  a=>{
   bars[old].m.color.set(C.gold);
   const lost=r.back-r.scrap;
   travel(g,[X,z(old)],[X,3.4],r.scrap*K,C.green,a,{d:.9});
   if(lost)travel(g,[X+r.scrap*K,z(old)],[X+r.scrap*K,4.7],lost*K,C.red,a,{d:.5});
   return 'Products from '+c.life+' periods ago wear out. Green is recovered, red is lost.';
  },
  a=>{
   if(r.ore)travel(g,[5.6,3.4],[X+r.scrap*K,3.4],r.ore*K-.04,C.brown,a,{d:.9});
   return r.ore?'Brown is new ore filling the rest: '+r.ore+' units.':'Scrap covers everything this period.';
  },
 ];
 events.push(()=>r.ore?'Scrap gave '+r.scrap+' of '+r.demand+'. The rest is still new material.':'Scrap covers all '+r.demand+' units.');
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.ore===0,'Each bar is what one period built. Those products stay in use until they wear out.',events,1200);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 share:(s,c)=>{
  const r=sim(c),gave='Scrap gives '+r.scrap+' of the '+r.demand+' units, ';
  if(c.want==='half')return gave+'less than half. '+(c.life===4?'These products were built long ago, when much less was built'+(c.rec<1?', and half is lost.':'.'):'Half of the old material is lost in recovery.');
  return gave+'more than a quarter. '+(c.life===2?'These products were built recently, when much was already being built.':'Full recovery brings back everything in the old products.');
 },
 ore:(s,c)=>{
  const r=sim(c);
  if(c.want==='none')return 'Scrap gives '+r.scrap+' of the '+r.demand+' units, so new ore is still needed. '+(c.growth==='growing'?'Output keeps growing, so old products cannot keep up.':'Half of the old material is lost.');
  return r.ore?'Scrap gives '+r.scrap+' of the '+r.demand+' units, so '+r.ore+' units of new ore are needed, not '+c.want+'.'
   :'Scrap covers all '+r.demand+' units, so no new ore is needed. The task asks for exactly '+c.want+' units of ore.';
 },
};
