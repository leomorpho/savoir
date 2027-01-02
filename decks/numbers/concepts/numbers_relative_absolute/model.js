import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const doubled=({base})=>({before:base,after:base*2,added:base});
// A price of 100 is cut, then raised from the lower price.
export const price=({cut,rise})=>({low:100-cut,end:Math.round((100-cut)*(100+rise)/100)});
export const tasks={
 added:{
  make(r){return {task:'added',want:pick(r,[10,20]),base:1,show:['base']}},
  q:s=>'Both headlines say the risk doubles. Find the starting risk where doubling adds '+s.want+' people in every 100.',
  solved:(s,c)=>doubled(c).added===s.want,
  answer:s=>({base:s.want}),
  why:s=>'Doubling adds as many people as there were at the start, so a start of '+s.want+' in 100 adds '+s.want+'.',
  real:'Ask for the starting risk before judging a relative change.'},
 back:{
  make(r){return {task:'back',cut:pick(r,[20,50]),rise:pick(r,[10,50]),show:['rise']}},
  q:s=>'A price of 100 is cut by '+s.cut+'%. Choose the rise that brings it back to 100.',
  solved:(s,c)=>price(c).end===100,
  answer:s=>({rise:s.cut===20?25:100}),
  why:s=>'The rise is measured from '+(100-s.cut)+', a smaller base, so it must be '+(s.cut===20?25:100)+'% to regain '+s.cut+'.',
  real:'After a fall, the same percentage rise does not get you back.'},
};
export const miss={
 added:(s,c)=>'Starting at '+c.base+' in 100, doubling gives '+doubled(c).after+', which adds '+doubled(c).added+' people, not '+s.want+'.',
 back:(s,c)=>'A rise of '+c.rise+'% from '+price(c).low+' ends at '+price(c).end+', not at the starting 100. The base has changed.',
};
export const figures={crowd:{base:1,show:['base']}};
export const button='Apply the change';
export const settings=s=>shown([
 ['base','Starting risk in 100',[[1,'1'],[5,'5'],[10,'10'],[20,'20']]],
 ['rise','Rise',[[10,'10%'],[25,'25%'],[50,'50%'],[100,'100%']]],
],s);

export function timeline(g,c){
 if(c.task==='back'){
  const r=price(c),bar=(x,v,col)=>g.box(g.root,1.8,v/25,1.4,.1,g.mat(col),x,v/50+.1,0);
  bar(-3.5,100,C.steel);g.label('Start 100',-3.5,0,2.6);
  const low=g.label('',0,0,2.6),end=g.label('',3.5,0,2.6);
  return steps(r,tasks.back.solved(c,c),'Three bars: the starting price, the price after the cut, and after the rise.',[
   a=>{const o=bar(0,r.low,C.red);if(a)g.hop(o);low.set('Cut to '+r.low,'pill');return 'A cut of '+c.cut+'% takes the price to '+r.low+'.'},
   a=>{const o=bar(3.5,r.end,r.end===100?C.green:C.gold);if(a)g.hop(o);end.set('Rise to '+r.end,'pill');return 'A rise of '+c.rise+'% is measured from '+r.low+'.'},
   ()=>r.end===100?'Back to 100.':r.end<100?'Still short of the start.':'Now above the start.',
  ],1100);
 }
 const r=doubled(c);
 const dots=[];for(let i=0;i<100;i++)dots.push(g.disc(-3.6+(i%10)*.8,0,-3.6+Math.floor(i/10)*.72,.27,.18,C.mute));
 const tag=g.label('At risk ?',0,0,-5.2,'pill');
 const colour=(from,to,col,a)=>{for(let i=from;i<to;i++){dots[i].m.color.set(col);if(a)g.hop(dots[i])}};
 return steps(r,c.task?tasks.added.solved(c,c):true,'A crowd of 100 people. The same headline, doubled, follows any start.',[
  a=>{colour(0,r.before,C.gold,a);tag.set('Before: '+r.before,'pill');return 'Before: '+r.before+' in 100 are affected.'},
  a=>{colour(r.before,r.after,C.red,a);tag.set('After: '+r.after,'pill');return 'Doubled: '+r.after+' in 100 are affected.'},
  ()=>'Relative change: doubled. Absolute change: '+r.added+' more in every 100.',
 ],1100);
}
