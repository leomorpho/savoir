// One fixed cyclone track over a coast with homes and shelters. Pure rules, then the coast from above.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative: the same storm each time. shelters: warnings and shelters work. rich: many costly buildings by the shore.
export function sim({shelters=false,rich=0,people=8}){
 return {dead:shelters?1:people-2,damage:rich?9:3};
}
export const tasks={
 aim:{
  make:r=>({task:'aim',goal:pick(r,[0,1]),act:0,show:['act']}),
  q:s=>s.goal?'A coast wants to reduce the money lost when cyclones of the same strength arrive. Which change targets that?':'A coast wants fewer people to die when cyclones of the same strength arrive. Which change targets that?',
  solved:(s,c)=>c.act===c.goal+1,
  answer:s=>({act:s.goal+1}),
  why:s=>s.goal?'Damage follows how much costly property stands where wind and water strike.':'Deaths follow whether people are warned and can reach safety.',
  real:'One success does not guarantee the other.'},
 outcome:{
  make:r=>({task:'outcome',people:pick(r,[7,8,9]),shelters:false,rich:0,show:['shelters','rich']}),
  q:()=>'Could one coast set a record for property damage and still lose very few lives to the same storm? What would it need?',
  goals:[
   {t:'few people die',ok:c=>c.shelters},
   {t:'the damage bill is high',ok:c=>c.rich===1}],
  solved:(s,c)=>c.shelters&&c.rich===1,
  answer:()=>({shelters:true,rich:1}),
  why:()=>'Warnings and shelters save people, while many costly buildings raise the bill. The two move for different reasons.',
  real:'A damage record alone does not prove that storms became stronger.'},
};
export const figures={coast:{shelters:true,rich:0,people:8,show:['rich']}};
export const button='Send the storm';
export const settings=s=>shown([
 ['shelters','Warnings, shelters',[[false,'None'],[true,'In place']]],
 options('rich','Shore buildings',['Few','Many costly']),
 options('act','Change',['Choose','Warnings, shelters','Build less there','Record the wind']),
],s);
export function timeline(g,c){
 const aim=c.task==='aim';
 const shelters=aim?c.act===1:c.shelters,rich=aim?(c.act===2?0:1):c.rich,people=c.people||8;
 const r=sim({shelters,rich,people});
 g.slab(0,-3.4,10,3,C.sky,.08);g.slab(0,1.4,10,5.6,C.mint,.12);
 g.label('Sea',-4,0,-3.6);g.label('Shelter',3.8,0,4.6);g.label('Shore homes',-2.6,0,4.6);
 const shelter=g.group(3.6,.12,2.4);g.box(shelter,1.8,.9,1.4,.08,g.mat(shelters?C.green:C.mute),0,.45,0);
 const homes=Array.from({length:rich?9:3},(_,i)=>{const o=g.group(-3.8+(i%5)*1.1,.12,-.8+Math.floor(i/5)*1.2),m=g.mat(C.wood);g.box(o,.7,.6,.7,.05,m,0,.3,0);return {o,m}});
 const folk=Array.from({length:people},(_,i)=>{const p=g.person(-3.4+(i%5)*1.1,2.2+Math.floor(i/5)*.9,C.purple);p.scale.setScalar(.55);return p});
 const storm=g.disc(-4.4,2,-3.6,1,.4,C.white);
 const lost=g.label('',2,0,-1.2,'num none');
 const events=[
  a=>{
   if(!shelters)return 'No warning spreads. People stay in weak homes.';
   folk.slice(1).forEach((p,i)=>{const to=[2.9+(i%4)*.45,.12,1.6+Math.floor(i/4)*.5];if(a)g.move(p,to,700,.6);else p.position.set(...to)});
   return 'A warning spreads, and people walk to the shelter.';
  },
  a=>{if(a)g.move(storm,[.5,2,-.5],900);else storm.position.set(.5,2,-.5);
   homes.forEach(({o,m})=>{m.color.set(C.down);if(a)g.shake(o)});
   return 'The same storm strikes, and homes along the shore break.'},
  ()=>{
   const dead=shelters?0:r.dead;folk.slice(0,shelters?r.dead:r.dead).forEach(p=>p.m.color.set(C.grey));
   lost.set('Deaths '+(shelters?'few':'many')+', damage '+(rich?'high':'low'),'num');lost.at(0,0,-5.4);
   return (shelters?'Few lives are lost':'Many lives are lost')+(rich?', and much property.':', and little property.');
  },
 ];
 const ok=c.task?tasks[c.task].solved(c,c):true;
 events.push(()=>c.task?(ok?'The change does what was wanted.':'That outcome was not reached.'):rich?'The bill rose, with the storm unchanged.':'Few buildings, a small bill, same storm.');
 return steps(r,ok,'One cyclone track, the same strength every time.',events,1300);
}
export const miss={
 aim:(s,c)=>!c.act?'No change was chosen. Deaths and money losses answer to different things.'
  :c.act===3?'Recording wind speeds changes neither who is warned nor what stands in the storm’s path.'
  :s.goal?'Shelters save lives but leave costly buildings standing where the storm strikes.':'Building less by the shore cuts damage but does not warn people or shelter them.',
 outcome:(s,c)=>!c.shelters?'Without warnings and shelters many people die, so the coast does not lose very few lives.'
  :'With few costly buildings the bill stays low, so there is no damage record.',
};
