import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';

const names=['Homes','Market','Depot'];
// The three plans compete for exactly one site. Values are estimated net public benefits.
export function compare({values,build}){
 const other=values.map((_,i)=>i).filter(i=>i!==build).sort((i,j)=>values[j]-values[i]);
 const cost=values[other[0]];
 return {best:other[0],cost,worthwhile:values[build]>cost};
}
const cases=[[9,6,4],[4,8,6],[6,3,8]];
const sample=r=>cases[Math.floor(r()*cases.length)];
const order=s=>s.values.indexOf(Math.max(...s.values));
const explanation=c=>{
 const {best,cost}=compare(c);
 return names[best]+' would have been worth '+cost+' points. The town could only take one other plan, so this is the whole cost of using the land.';
};
export const tasks={
 choose:{
  make(r){
   const values=sample(r);
   return {task:'choose',values,build:(order({values})+1)%3,show:['build']};
  },
  q:()=>'The town ranks three plans by their net benefit. Build what is worth more than the best use left behind.',
  solved:(s,c)=>compare(c).worthwhile,
  answer:s=>({build:order(s)}),
  why:s=>explanation({...s,build:order(s)}),
  real:'Include the value of the site’s next best use even when the town already owns it.'
 },
 forgone:{
  make:r=>({task:'forgone',values:sample(r),build:Math.floor(r()*3),guess:0,show:['guess']}),
  q:s=>'The town picked <kbd>'+names[s.build]+'</kbd>. Which alternative sets the cost of the site?',
  solved:(s,c)=>c.guess===compare(s).best+1,
  answer:s=>({guess:compare(s).best+1}),
  why:explanation,
  real:'A runner-up matters even if it never appeared in the project budget.'
 }
};
export const miss={
 choose:(s,c)=>names[c.build]+' brings '+c.values[c.build]+' points, but the same lot could have earned '+compare(c).cost+' with a different plan.',
 forgone:(s,c)=>c.guess===s.build+1?'That is the project the town chose. The cost comes from the best plan it cannot build now.':explanation(s)
};
export const figures={site:{values:cases[0],build:2,show:['build']}};
export const button='Build on the lot';
export const settings=s=>shown([options('build','Build',names),options('guess','Best plan given up',['Choose',...names])],s);

// Miniatures of the proposals move onto the same street corner.
function proposal(g,i,x,z){
 const o=g.group(x,0,z);
 const box=(x,y,z,w,h,d,col)=>g.box(o,w,h,d,.035,g.mat(col),x,y,z);
 if(i===0){
  for(const a of [-.6,.6]){
   box(a,.5,0,1,.95,1.4,C.wood);
   for(const side of [-1,1])box(a+side*.26,1.13,0,.74,.12,1.62,C.brown).rotation.z=-side*.64;
   box(a,.31,.72,.28,.58,.07,C.night);
   box(a,.77,.72,.37,.18,.07,C.white);
  }
 }else if(i===1){
  for(const side of [-1,1])box(side*.9,.64,0,.09,1.28,.1,C.brown);
  box(0,.33,.29,2,.58,.7,C.wood);
  for(let k=-3;k<=3;k++)box(k*.32,1.28,0,.32,.14,1.45,k%2?C.white:C.cyan).rotation.x=.22;
 }else{
  box(0,.57,0,2.25,1.08,1.4,C.steel);
  box(0,1.13,0,2.45,.15,1.6,C.night);
  for(const side of [-1,1])for(let k=0;k<4;k++)box(side*.52,.14+.21*k,.73,.82,.17,.06,C.white);
 }
 return o;
}
export function timeline(g,c){
 const r=compare(c),X=i=>(i-1)*3.45;
 const models=names.map((n,i)=>{
  g.label(n+' · '+c.values[i],X(i),0,-6.9);
  g.slab(X(i),-3.2,2.9,2.15,C.mist);
  return proposal(g,i,X(i),-3.2);
 });
 g.slab(0,2.8,5.7,3.4,C.mint);
 g.slab(0,5.1,10.2,.9,C.off);
 for(let i=-3;i<=3;i++)g.slab(i*1.48,5.1,.76,.09,C.white,.25);
 const label=g.label('One lot',0,0,-.9);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.worthwhile,'One lot, three plans. More points mean more benefit after construction costs.',[
  a=>{
   const o=models[c.build];
   if(a)g.move(o,[0,.24,3],620,.65);else o.position.set(0,.24,3);
   label.set(names[c.build]+' · '+c.values[c.build]);
   return 'The chosen plan takes the site. Neither of the other two can go there now.';
  },
  a=>{
   const weaker=models.find((_,i)=>i!==r.best&&i!==c.build);
   if(a)g.tween(520,t=>weaker.scale.setScalar(1-.97*t));else weaker.visible=false;
   return 'Of the two alternatives, only the more valuable one was the next best use.';
  },
  a=>{
   const x=X(r.best);
   for(const sign of [-1,1])g.slab(x+sign*1.42,-3.2,.11,2.3,C.gold,.32);
   if(a)g.hop(models[r.best]);
   return names[r.best]+' was worth '+r.cost+' points. That is what using the lot gave up.';
  }
 ],1250);
}
