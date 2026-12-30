// Power and energy. Hypothetical plants and a day in four six-hour parts. Battery: one hour per step.
import {C} from '../../../../cards/stage.js';
import {pick,bar,travel} from '../../kit.js';
// Solar gets the equal of 6 full-power hours a day; a steady plant runs the equal of 18.
const SUN=[0,1.5,3,1.5];
export function sim({kind,solar,rating,power,energy,demand,hours}){
 if(kind==='day'){
  const sunny=SUN.map(h=>h*solar),steady=SUN.map(()=>rating*4.5);
  return {sunny,steady,made:sunny.reduce((a,b)=>a+b),flat:rating*18};
 }
 let left=energy;
 const out=Array.from({length:hours},()=>{const v=Math.min(demand,power,left);left-=v;return v});
 return {out,left,short:out.some(v=>v<demand)};
}
export const tasks={
 match:{
  make(r){const rating=pick(r,[10,20]);return {task:'match',kind:'day',rating,solar:10,show:['solar']}},
  q:s=>'A steady plant is rated '+s.rating+' kW and runs the equal of 18 full-power hours a day. Solar gets 6. Choose a solar rating that makes the same energy each day.',
  solved:(s,c)=>sim(c).made===sim(c).flat,
  answer:s=>({solar:s.rating*3}),
  why:()=>'Energy is rating times hours at full power. With a third of the full hours, solar needs three times the rating, and still makes nothing at night.',
  real:'A record for new capacity says how much could be produced at once, not how much is produced over a year.'},
 night:{
  make(r){const [demand,hours]=pick(r,[[2,4],[4,2],[4,4]]);return {task:'night',kind:'night',demand,hours,power:1,energy:4,show:['power','energy']}},
  q:s=>'An evening town needs '+s.demand+' kW for '+s.hours+' hours. The battery starts full and loses nothing. Choose one that never runs short.',
  solved:(s,c)=>!sim(c).short,
  answer:s=>({power:s.demand,energy:Math.max(8,s.demand*s.hours)}),
  why:()=>'The power rating limits how fast the battery delivers. The energy it holds limits how long. Both must be large enough.',
  real:'A battery announcement with only one of its two numbers is half a description.'},
};
export const figures={
 solar:{kind:'day',rating:10,solar:10,show:['solar']},
 battery:{kind:'night',demand:2,hours:4,power:2,energy:4,show:['energy']},
};
export const button='Run the hours';
import {steps,shown} from '../../../../cards/steps.js';
const unit=(values,u)=>values.map(v=>[v,v+' '+u]);
export const settings=s=>shown([
 ['solar','Solar rating',unit([10,20,30,60],'kW')],['power','Battery power',unit([1,2,4],'kW')],['energy','Battery energy',unit([4,8,16],'kWh')],
],s);
const X=-3;
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],ok=task?task.solved(c,c):true;
 if(c.kind==='day'){
  const K=.0185,rows=[{name:'Steady',z:-2,col:C.blue,rating:c.rating,parts:r.steady},{name:'Solar',z:1.8,col:C.gold,rating:c.solar,parts:r.sunny}];
  const label=rows.map(v=>{
   g.label(v.name,-4.4,0,v.z);g.label(v.rating+' kW',-4.4,0,v.z-1.3,'pill');
   // the short bar is the most the plant can give at once
   bar(g,X,v.z-1.3,v.rating*.11,v.col,{d:.4});
   return g.label('',X,0,v.z,'num');
  });
  const total=[0,0];
  const events=['night','morning','midday','evening'].map((when,i)=>a=>{
   rows.forEach((v,k)=>{
    const made=v.parts[i];
    if(made)travel(g,[X+total[k]*K,v.z-1.3],[X+total[k]*K,v.z],made*K-.04,v.col,a,{d:1});
    total[k]+=made;label[k].set(total[k]+' kWh');label[k].at(X+total[k]*K+.9,0,v.z);
   });
   return i===0?'At night, the steady plant keeps adding energy. Solar adds nothing.':'The '+when+' adds more energy. The long bars are energy made so far.';
  });
  events.push(()=>r.made===r.flat?'Same energy over the day, from a solar rating three times as large.':'Over the day, solar made '+r.made+' kWh and the steady plant '+r.flat+' kWh.');
  return steps(r,task?ok:r.made>=r.flat,'One day. Assume full-power hours of 18 for the steady plant and 6 for solar.',events,1000);
 }
 const K=.4;
 g.label('Battery',-4.4,0,-2.5);g.label('Town',-4.4,0,1.2);
 const tank=bar(g,X,-2.5,c.energy*K,C.green,{d:1.1});
 const need=c.demand*c.hours;
 g.slab(X+need*K+.04,1.2,.08,1.8,C.gold,.6);
 g.label('needed',X+need*K,0,2.8,'pill gold');
 const held=g.label(c.energy+' kWh',X+c.energy*K+.9,0,-2.5,'num');
 let got=0,left=c.energy;
 const events=r.out.map((v,i)=>a=>{
  if(v)travel(g,[X+(left-v)*K,-2.5],[X+got*K,1.2],v*K-.04,C.green,a,{d:1});
  left-=v;got+=v;tank.to(left*K,a);held.set(left+' kWh');held.at(X+left*K+.9,0,-2.5);
  const miss=c.demand-v;
  if(miss){bar(g,X+got*K,1.2,miss*K-.04,C.red,{d:1,h:.2});got+=miss}
  return 'Hour '+(i+1)+': the town gets '+v+' of '+c.demand+' kWh.'+(miss?' The red part is missing.':'');
 });
 events.push(()=>r.short?'The battery ran short: '+(c.power<c.demand?'it cannot deliver fast enough.':'it emptied too soon.'):'The battery covered every hour.');
 return steps(r,ok&&!r.short,'Each step is one hour, from a full battery with no losses. The yellow wall marks '+need+' kWh needed.',events,900);
}
