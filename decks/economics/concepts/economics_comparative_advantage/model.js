import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// The office needs 24 pages in an 8 hour day. The lawyer is faster at typing, but only the lawyer argues cases.
export function office({who,speed=6}){
 const typing=who==='lawyer'?Math.ceil(24/speed):0;
 return {cases:8-typing,typing,pages:24};
}
// A day of translating or designing: Ana 6 pages or 6 layouts, Ben 2 pages or 4 layouts.
export function pair({ana,ben}){
 return {pages:(ana==='translate'?6:0)+(ben==='translate'?2:0),layouts:(ana==='design'?6:0)+(ben==='design'?4:0)};
}
export const tasks={
 type:{
  make(r){return {task:'type',need:pick(r,[7,8]),who:'lawyer',speed:pick(r,[6,8]),show:['who','speed']}},
  q:s=>'The office needs 24 pages typed today. Get at least '+s.need+' hours of case work as well.',
  solved:(s,c)=>office(c).cases>=s.need,
  answer:()=>({who:'assistant'}),
  why:()=>'The assistant types all 24 pages, so the lawyer gives all 8 hours to cases. A faster lawyer still loses case hours by typing.',
  real:'Ask what the faster person would otherwise be doing with that time.'},
 split:{
  make(r){const [pages,layouts]=pick(r,[[6,4],[5,4],[6,3]]);return {task:'split',pages,layouts,ana:'design',ben:pick(r,['design','translate']),show:['ana','ben']}},
  q:s=>'Ana does 6 pages or 6 layouts a day, Ben 2 pages or 4 layouts. Get at least '+s.pages+' pages and '+s.layouts+' layouts.',
  solved:(s,c)=>{const r=pair(c);return r.pages>=s.pages&&r.layouts>=s.layouts},
  answer:()=>({ana:'translate',ben:'design'}),
  why:()=>'A page costs Ben two layouts but Ana only one. Ana translates and Ben designs, giving 6 pages and 4 layouts.',
  real:'Being faster at both does not mean it pays to do both.'},
};
export const miss={
 type:(s,c)=>'The lawyer spends '+office(c).typing+' hours typing, leaving '+office(c).cases+' for cases. Typing faster does not give those hours back.',
 split:(s,c)=>{const r=pair(c);return 'This gives '+r.pages+' pages and '+r.layouts+' layouts. One of the targets is missed because of who gave up what.'},
};
export const figures={desks:{who:'lawyer',speed:6,show:['who']}};
export const button='Work the day';
export const settings=s=>shown([
 choices('who','Who types',{lawyer:'Lawyer',assistant:'Assistant'}),
 ['speed','Lawyer pages an hour',[[6,'6'],[8,'8']]],
 choices('ana','Ana',{translate:'Translates',design:'Designs'}),
 choices('ben','Ben',{translate:'Translates',design:'Designs'}),
],s);

export function timeline(g,c){
 const split=c.task==='split',r=split?pair(c):office(c);
 const desk=(x,name,col)=>{
  g.slab(x,-2.6,3.6,1.6,C.wood,.6);g.person(x,-4,col);g.label(name,x,0,-6.3);
 };
 desk(-2.8,split?'Ana':'Lawyer',C.blue);desk(2.8,split?'Ben':'Assistant',C.purple);
 // Finished work piles up in two trays.
 for(const x of [-2.8,2.8])g.slab(x,2.3,3.4,2.6,C.mist);
 const left=g.label(split?'Pages 0':'Case hours 0',-2.8,0,4.9),right=g.label(split?'Layouts 0':'Pages typed 0',2.8,0,4.9);
 const pile=(x,n,col,a)=>{for(let i=0;i<n;i++){const t=g.slab(x-1+(i%3),2.3+(Math.floor(i/3)%2?-.6:.6),.8,.9,col,.22);t.position.y=.25+Math.floor(i/6)*.25;if(a)g.hop(t)}};
 const sheet=(x,text)=>{const t=g.label(text,x,0,-.6,'pill');return t};
 let events;
 if(split){
  events=[
   ()=>{sheet(-2.8,c.ana==='translate'?'Translating':'Designing');sheet(2.8,c.ben==='translate'?'Translating':'Designing');return 'Each takes one job for the whole day.'},
   a=>{pile(-2.8,r.pages,C.blue,a);left.set('Pages '+r.pages);return 'Translated pages pile up on the left: '+r.pages+'.'},
   a=>{pile(2.8,r.layouts,C.cyan,a);right.set('Layouts '+r.layouts);return 'Layouts pile up on the right: '+r.layouts+'.'},
   ()=>c.ana==='translate'&&c.ben==='design'?'Ben gives up less for a layout, so Ben designs and Ana translates. Both piles are healthy.':'One pile comes up short. Compare what each gives up for the other job.',
  ];
 }else{
  events=[
   ()=>{sheet(c.who==='lawyer'?-2.8:2.8,'Typing '+(c.who==='lawyer'?r.typing:8)+' h');return c.who==='lawyer'?'The lawyer stops arguing cases to type.':'The slower assistant takes the typing.'},
   a=>{pile(2.8,8,C.cyan,a);right.set('Pages typed '+r.pages);return 'All 24 pages get typed either way.'},
   a=>{pile(-2.8,r.cases,C.green,a);left.set('Case hours '+r.cases);return 'Case hours that are left: '+r.cases+' of 8.'},
   ()=>c.who==='assistant'?'The assistant gives up little by typing, so the office gets all 8 case hours.':'The lawyer types quickly but pays for it with '+r.typing+' case hours.',
  ];
 }
 return steps(r,c.task?tasks[c.task].solved(c,c):c.who==='assistant',split?'Watch the two piles: pages on the left, layouts on the right.':'Watch how many case hours survive when someone has to type.',events,1000);
}
