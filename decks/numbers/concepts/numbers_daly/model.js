// Two stacks: years lost by early death, and years in poor health counted by a judged fraction.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

// A common long illness with few deaths, beside a deadlier condition.
export const score=(measure,which)=>({deaths:[1,6],years:[1,5],daly:[9,6]})[measure][which];
export const ill=weight=>weight==='outside'?8:3;
export const other=6;
export const tasks={
 see:{
  make:r=>({task:'see',name:pick(r,['Back pain','Depression']),measure:'deaths',show:['measure']}),
  q:s=>s.name+' causes very few deaths but affects many people for years. Which measure can show it outweighing a deadlier condition?',
  solved:(s,c)=>score(c.measure,0)>score(c.measure,1),
  answer:()=>({measure:'daly'}),
  why:()=>'Only this measure counts time lived in poor health as well as years lost to death.',
  real:'A ranking brings disability into view but does not decide every priority.'},
 weight:{
  make:r=>{const goal=pick(r,['above','below']);return {task:'weight',goal,weight:goal==='above'?'living':'outside',show:['weight']}},
  q:s=>'Nobody’s health changes. Pick whose judgment of severity puts the long illness '+s.goal+' the other condition.',
  solved:(s,c)=>(ill(c.weight)>other)===(s.goal==='above'),
  answer:s=>({weight:s.goal==='above'?'outside':'living'}),
  why:s=>s.goal==='above'?'Outsiders in this case judge the condition more severe, so each year weighs more.':'People living with it judge it less severe here, so the same years count for less.',
  real:'A disability weight is a judgment from surveys, not a physical measurement.'},
};
export const miss={
 see:(s,c)=>c.measure==='deaths'?'Counting deaths ignores years lived in pain or distress, so the long illness barely shows.':'Years of life lost still come only from death. Time in poor health is missing.',
 weight:(s,c)=>c.weight==='living'?'With the milder judgment each year counts less, so the illness stays below the other condition.':'With the harsher judgment each year counts more, so the illness rises above the other one.',
};
export const figures={weight:{weight:'living',show:['weight']}};
export const button='Add up the years';
export const settings=s=>shown([
 choices('measure','Measure',{deaths:'Deaths',years:'Life years',daly:'DALYs'}),
 choices('weight','Judged by',{living:'People with it',outside:'Outsiders'}),
],s);
function column(g,x,from,n,col,a){for(let i=0;i<n;i++){const k=from+i;const b=g.slab(x+(k%2)*.9-.45,3-Math.floor(k/2)*1.15,.8,.95,col,.4);if(a)g.hop(b)}}
export function timeline(g,c){
 for(const x of [-2.8,2.8])g.slab(x,.6,2.1,5.7,C.floor,.08);
 if(c.task==='see'){
  const v=[score(c.measure,0),score(c.measure,1)],ok=v[0]>v[1];
  g.label(c.name,-2.8,0,4.7);g.label('Deadlier illness',2.8,0,4.7);
  const total=g.label('Measure',0,0,-4.8);
  return steps({},ok,'Watch which column is taller under the chosen measure.',[
   a=>{column(g,2.8,0,v[1],C.off,a);return 'The deadlier condition builds its column.'},
   a=>{column(g,-2.8,0,v[0],C.purple,a);total.set(v[0]+' against '+v[1]);return ok?'Counting time in poor health puts the long illness on top.':'The long illness stays small under this measure.'},
  ],1300);
 }
 const v=ill(c.weight),ok=c.task?(v>other)===(c.goal==='above'):true;
 g.label('Long illness',-2.8,0,4.7);g.label('Other condition',2.8,0,4.7);
 const total=g.label('Years lost',0,0,-4.8);
 return steps({},ok,'Dark blocks are deaths. Purple blocks are years ill, counted as a fraction.',[
  a=>{column(g,2.8,0,other,C.off,a);column(g,-2.8,0,1,C.off,a);return 'Years lost by death are the same whoever is asked.'},
  a=>{column(g,-2.8,1,v-1,C.purple,a);total.set(v+' against '+other);return v>other?'The harsher weight makes the illness stack the taller one.':'The milder weight leaves the illness stack the shorter one.'},
 ],1300);
}
