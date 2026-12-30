// A carbon budget. Hypothetical units of CO2 over six decades, starting at 20 a decade.
import {C} from '../../../../cards/stage.js';
import {pick,bar,travel} from '../../kit.js';
const PATHS={stay:[20,20,20,20,20,20],half:[10,10,10,10,10,10],zero:[15,10,5,0,0,0]};
export function sim({level,when}){
 const later=when==='later',plan=PATHS[level];
 // Starting later keeps today's level for two decades first.
 const path=later?[20,20,...plan].slice(0,6):plan;
 const totals=path.reduce((a,v)=>[...a,a.at(-1)+v],[0]).slice(1);
 return {path,total:totals[5],totals,stopped:path[5]===0};
}
const fits=(r,budget)=>r.total<=budget;
export const tasks={
 keep:{
  make(r){const budget=pick(r,[30,60,70]);return {task:'keep',budget,level:'stay',when:'now',show:['level','when']}},
  q:s=>'Six decades of emissions must total no more than '+s.budget+' units. Today’s level is 20 each decade. Choose a plan that fits.',
  solved:(s,c)=>fits(sim(c),s.budget),
  answer:s=>({30:{level:'zero',when:'now'},60:{level:'half',when:'now'},70:{level:'zero',when:'later'}})[s.budget],
  why:()=>'The budget limits the sum of every decade. A later or shallower cut leaves more emitted, so a smaller budget needs a faster, deeper one.',
  real:'Every year of emissions uses up part of a fixed total.'},
 stop:{
  make(r){const budget=pick(r,[40,80]);return {task:'stop',budget,level:'half',when:'now',show:['level','when']}},
  q:s=>'Warming must stop rising by the last decade, within a total of '+s.budget+' units. Which plan does that '+(s.budget===80?'while allowing the latest start':'at all')+'?',
  solved:(s,c)=>{const r=sim(c);return r.stopped&&fits(r,s.budget)&&(s.budget!==80||c.when==='later')},
  answer:s=>({level:'zero',when:s.budget===80?'later':'now'}),
  why:()=>'Temperature stops rising only when emissions reach net zero. A budget also limits how much may be emitted before then.',
  real:'Halving emissions still adds to the total. Only net zero stops it growing.'},
};
export const figures={
 halving:{level:'stay',when:'now',show:['level']},
 delay:{level:'zero',when:'now',show:['when']},
};
export const button='Pass six decades';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('level','Cut to',{stay:'No cut',half:'Half',zero:'Zero'}),
 ['when','Starts',[['now','Now'],['later','Later']]],
],s);
const X=-4.5,K=.075;
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],budget=c.budget||60;
 g.label('Each decade<i>units</i>',-3.8,0,-4.2);g.label('All emitted',-3.8,0,-.1);g.label('Warming',-3.8,0,2.3);
 // the path: one column for each decade
 r.path.forEach((v,i)=>{if(v)g.slab(-3.9+i*1.3,-2,.8,v*.09,C.gold,.25)});
 g.slab(X+budget*K,1.3,.09,1.5,C.red,.7);
 g.label('budget '+budget,X+budget*K,0,3.9,'pill bad');
 const heat=g.ball(X,.2,3,C.gold,.28);
 const total=g.label('0',X+.5,0,1.3,'num');
 const events=r.path.map((v,i)=>a=>{
  const before=i?r.totals[i-1]:0,after=r.totals[i];
  if(v)travel(g,[-3.9+i*1.3-v*K/2,-2],[X+before*K,1.3],v*K-.03,after>budget?C.red:C.gold,a,{d:1});
  total.set(String(after));total.at(X+after*K+.55,0,1.3);
  if(a)g.move(heat,[X+after*K,.2,3],500);else heat.position.x=X+after*K;
  if(after>budget)heat.m.color.set(C.red);
  return 'Decade '+(i+1)+': '+(v?v+' more units. Warming moves up with the total.':'nothing is added, so warming holds.');
 });
 events.push(()=>{const over=r.total>budget;return 'Total '+r.total+(over?', past the budget of '+budget+'.':', within the budget of '+budget+'.')+(r.stopped?' Emissions reached zero.':' Emissions never reached zero.')});
 return steps(r,task?task.solved(c,c):r.total<=budget,'Each column is one decade’s emissions. They pile into one running total that warming follows.',events,1000);
}
