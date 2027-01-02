import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Poor households per 1,000 in five past years, as two report editions estimate the same years.
const OLD=[78,74,70,67,64],NEW=[93,89,85,82,79];
export const series=edition=>edition==='new'?NEW:OLD;
export const compare=({first,second})=>({change:series(second)[4]-series(first)[0],same:first===second});
export const clear=({gap,width})=>gap>2*width;
export const tasks={
 fair:{
  make(r){const first=pick(r,['old','new']);return {task:'fair',first,second:first==='old'?'new':'old',show:['first','second']}},
  q:()=>'Compare the first year with the last year so that any change reflects the estimate of the years, not a new method.',
  solved:(s,c)=>compare(c).same,
  answer:()=>({first:'new',second:'new'}),
  why:()=>'Years read from one edition share its method, so their difference is not created by a revision.',
  real:'Quote the edition with the figure.'},
 ranges:{
  make(r){return {task:'ranges',mid:pick(r,[210,240]),gap:30,width:60,show:['gap','width']}},
  q:()=>'Two countries have estimated rates with ranges. Make the data clearly show which rate is higher.',
  solved:(s,c)=>clear(c),
  answer:()=>({gap:90,width:20}),
  why:()=>'A large gap between narrow ranges leaves no overlap, so the ordering is clear.',
  real:'Overlap does not prove equality either.'},
};
export const miss={
 fair:()=>'The two years come from different editions, so part of the difference is the change of method, not of the world.',
 ranges:(s,c)=>'With a gap of '+c.gap+' and ranges of plus or minus '+c.width+', the ranges overlap, so the order is not clear.',
};
export const figures={line:{edition:'old',show:['edition']}};
export const button='Draw the estimates';
export const settings=s=>shown([
 choices('edition','Report edition',{old:'Earlier',new:'Newer'}),
 choices('first','First year from',{old:'Earlier',new:'Newer'}),
 choices('second','Last year from',{old:'Earlier',new:'Newer'}),
 ['gap','Gap in middles',[[30,'30'],[90,'90']]],
 ['width','Range each way',[[20,'20'],[60,'60']]],
],s);

export function timeline(g,c){
 if(c.task==='ranges'){
  const X=v=>(v-c.mid-45)*.035;
  const row=(z,v,col,name)=>{g.slab(X(v),z,c.width*2*.035,.8,col,.2);g.disc(X(v),.25,z,.3,.25,C.dark);g.label(name,X(v),0,z-1.5)};
  g.link([-5,4],[5,4],C.dark,.08);
  const tag=g.label('',0,0,4.9);
  return steps({},tasks.ranges.solved(c,c),'Each bar is a range around the middle estimate. Look for overlap.',[
   ()=>{row(-2.4,c.mid,C.sky,'Country one');return 'Country one: the middle estimate is '+c.mid+'.'},
   ()=>{row(1.4,c.mid+c.gap,C.gold,'Country two');return 'Country two: the middle estimate is '+(c.mid+c.gap)+'.'},
   ()=>{tag.set(clear(c)?'No overlap':'Overlap','pill '+(clear(c)?'green':'gold'));return clear(c)?'The ranges do not touch, so the order is clear.':'The ranges overlap, so the order is not clear.'},
  ],1100);
 }
 const X=i=>-4+i*2,H=v=>(v-55)*.1;
 g.link([X(0)-.6,0],[X(4)+.6,0],C.steel,.12);
 const post=(i,v,col,a)=>{g.box(g.root,.3,H(v)+.4,.3,.05,g.mat(C.mist),X(i),(H(v)+.4)/2,0);const band=g.box(g.root,1.1,.9,.6,.15,g.mat(C.pale),X(i),H(v),0),dot=g.disc(X(i),H(v),0,.36,.4,col);if(a)g.hop(dot)};
 for(let i=0;i<5;i++)g.label('Y'+(i+1),X(i),0,2.4);
 const tag=g.label('',0,0,-4.2);
 if(c.task==='fair'){
  const r=compare(c);
  return steps(r,tasks.fair.solved(c,c),'Each post is an estimate with its range. Only the two end years are compared.',[
   a=>{post(0,series(c.first)[0],c.first==='new'?C.purple:C.blue,a);return 'Year one from the '+(c.first==='new'?'newer':'earlier')+' edition: '+series(c.first)[0]+'.'},
   a=>{post(4,series(c.second)[4],c.second==='new'?C.purple:C.blue,a);return 'Year five from the '+(c.second==='new'?'newer':'earlier')+' edition: '+series(c.second)[4]+'.'},
   ()=>{tag.set('Change '+r.change,'pill');return r.same?'One method for both years, so the change can be compared.':'Two methods are mixed, so the change is not a real one.'},
  ],1200);
 }
 const values=series(c.edition);
 return steps({},true,'Five past years. Switching edition redraws the line while the years stay put.',[
  a=>{values.forEach((v,i)=>post(i,v,c.edition==='new'?C.purple:C.blue,a));tag.set((c.edition==='new'?'Newer':'Earlier')+' edition','pill');return 'This edition gives year three as '+values[2]+' per 1000.'},
  ()=>c.edition==='new'?'Every past year was recalculated. No household changed.':'A newer edition may revise every one of these past years.',
 ],1100);
}
