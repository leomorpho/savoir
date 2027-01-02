// A house and the street outside it, then a yearly total built from surveys and population estimates.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export function street({help}){return {food:help===1,sewer:help===2}}
// share: lacking households in ten. people: estimated households in hundreds.
export function total({fresh,revised}){
 const share=fresh?4:3,people=revised?4:3;
 return {share,people,count:share*people,was:9};
}
export const tasks={
 need:{
  make(r){const want=pick(r,['sewer','food']);return {task:'need',want,help:0,show:['help']}},
  q:s=>s.want==='sewer'?'A family above the money line has no sewer on its street. What would get it one?':'A family lacks food this month and shops are stocked. What would most directly help it?',
  solved:(s,c)=>c.help===(c.want==='sewer'?2:1),
  answer:s=>({help:s.want==='sewer'?2:1}),
  why:s=>s.want==='sewer'?'A sewer serves a whole street and needs public supply, which one family cannot simply buy.':'Where food is on sale, cash lets the family buy it.',
  real:'The right response depends on the missing thing.'},
 count:{
  make(r){const want=pick(r,['model','survey']);return {task:'count',want,fresh:want==='model',revised:want==='survey',show:['fresh','revised']}},
  q:s=>s.want==='model'?'Make the yearly total rise with no new evidence about conditions.':'Make the total rise because new surveys show more homes lacking basics.',
  solved:(s,c)=>c.want==='model'?!c.fresh&&c.revised:c.fresh&&!c.revised,
  answer:s=>({fresh:s.want==='survey',revised:s.want==='model'}),
  why:s=>s.want==='model'?'A larger population estimate times old survey rates gives a bigger total.':'Fresh surveys finding more deprivation raise the total with the population estimate unchanged.',
  real:'Ask which surveys were fresh and what was recalculated.'},
};
export const figures={
 street:{help:1,show:['help']},
 total:{fresh:false,revised:false,show:['revised']},
};
export const button='See what changes';
export const settings=s=>shown([
 options('help','Help given',['None','Cash','Public works']),
 toggle('fresh','Surveys','Old','Fresh'),
 toggle('revised','Population','Same estimate','Revised up'),
],s);
export function timeline(g,c){return c.help!=null?house(g,c):sheets(g,c)}
function house(g,c){
 const r=street(c);
 g.slab(-2.8,-.6,3.4,3,C.mint,.1);
 const h=g.group(-2.8,.1,-.8);g.box(h,1.9,1.1,1.4,.06,g.mat(C.wood),0,.55,0);g.box(h,1.4,1.4,1.3,.04,g.mat(C.brown),0,1.1,0).rotation.z=Math.PI/4;
 g.slab(1.6,1.2,6.6,1.2,C.grey,.08);
 const pipe=g.group(1.6,.35,1.2);g.box(pipe,6.4,.35,.35,.15,g.mat(C.blue),0,0,0);pipe.visible=false;
 const plate=g.disc(-2.8,.15,1.4,.7,.1,C.white),food=g.ball(-2.8,.55,1.4,C.gold,.35);food.visible=false;
 g.label('Home',-2.8,0,-4);g.label('Street sewer',2.2,0,2.9);g.label('Food',-2.8,0,2.9);
 const coins=g.group(2.2,0,-2);
 const stack=[0,1,2].map(i=>g.disc(2.2,.1+i*.25,-2,.5,.2,C.green));stack.forEach(o=>o.visible=false);
 const note=g.label(c.help===2?'Public works':'Family cash',2.2,0,-4);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.food||r.sewer,'A home with an empty plate, on a street with no sewer.',[
  a=>{if(c.help===1)stack.forEach(o=>{o.visible=true;if(a)g.hop(o)});return ['Nothing is given.','The family gets more cash.','The town pays for works on the street.'][c.help]},
  a=>{if(r.food){food.visible=true;if(a)g.hop(food);return 'The cash buys food from the shops.'}
   if(r.sewer){pipe.visible=true;if(a)g.tween(600,q=>pipe.scale.x=.05+.95*q);return 'A pipe is laid along the whole street.'}return 'Nothing arrives at the home or the street.'},
  ()=>r.food?'The plate is filled. The street still has no sewer.':r.sewer?'The sewer arrives. It did not depend on one family’s income.':'Both needs are still unmet.',
 ],950);
}
function sheets(g,c){
 const r=total(c);
 const blocks=Array.from({length:16},(_,i)=>{const o=g.group(-3+(i%8)*.86,.1,-1+Math.floor(i/8)*1.7);g.box(o,.66,.5,.9,.04,g.mat(C.sky),0,.25,0);g.box(o,.5,.5,.8,.03,g.mat(C.brown),0,.5,0).rotation.z=Math.PI/4;o.visible=i<9;return o});
 const sheet=g.group(-3.6,.1,2.9);g.box(sheet,1.4,.1,1.6,.02,g.mat(c.fresh?C.white:C.steel),0,0,0);
 g.label(c.fresh?'Fresh survey':'Old survey',-1.3,0,3.3);
 g.label('Homes lacking basics',0,0,-3.8);
 const sum=g.label('Total 9',2.8,0,3.3);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.count>r.was,'Last year the total was 9 hundred households.',[
  ()=>c.fresh?'New surveys find 4 homes in 10 lacking basics.':'No new surveys: the old rate of 3 in 10 is kept.',
  ()=>c.revised?'The population estimate is revised up.':'The population estimate is unchanged.',
  a=>{blocks.forEach((o,i)=>{o.visible=i<r.count;if(a&&o.visible&&i>=9)g.hop(o)});sum.set('Total '+r.count,r.count>9?'bad':'');
   return r.count>9&&!c.fresh?'The total rose, with no new evidence that life got worse.':r.count>9?'The total rose.':'The total is unchanged.'},
 ],950);
}
export const miss={
 need:(s,c)=>c.help===0?'Nothing is given, so the need stays unmet.':c.help===1?'Cash does not lay a sewer for a street. That needs shared, public supply.':'Works on the street take time and do not put food on this month’s plate.',
 count:(s,c)=>total(c).count<=9?'The total does not rise here. Neither the survey rate nor the estimate moved it.':c.fresh&&c.revised?'Both the survey and the estimate changed, so the rise cannot be put down to one of them.':c.want==='model'?'Fresh surveys are new evidence about conditions, which the question rules out.':'This rise comes from the revised estimate, not from new survey findings.',
};
