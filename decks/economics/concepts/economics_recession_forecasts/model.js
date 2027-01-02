// A record of many calls laid out as tiles, then one shop's two possible years.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const CHANCE=[1/4,1/3,1/2,2/3];
export function record({chance,hits}){const expected=Math.round(CHANCE[chance]*12);return {expected,fits:expected===hits}}
// The shop needs one block of cash for a small loan and two for a big one when sales fall by one step.
export function shop({big,cash,fall}){const need=(big?2:1)*fall;return {need,survives:cash>=need,idle:cash-need}}
export const tasks={
 odds:{
  make(r){const hits=pick(r,[3,4,6,8]);return {task:'odds',hits,chance:hits===8?0:3,show:['chance']}},
  q:s=>'A forecaster gave the same odds of recession 12 separate times. A recession followed '+s.hits+' times. Which stated odds fit that record?',
  solved:(s,c)=>record(c).fits,
  answer:s=>({chance:[3,4,6,8].indexOf(s.hits)}),
  why:s=>'Over 12 calls, '+s.hits+' hits is what those odds lead one to expect. A single call could not show it.',
  real:'Judge stated odds over many calls, not one.'},
 plan:{
  make(r){const fall=pick(r,[1,2]);return {task:'plan',fall,big:false,cash:0,show:['big','cash']}},
  q:s=>'A shop owner wants the big loan. In a recession it would need '+(s.fall*2)+' blocks of cash to survive. Survive either year without holding extra.',
  solved:(s,c)=>c.big&&c.cash===2*c.fall,
  answer:s=>({big:true,cash:2*s.fall}),
  why:s=>'No date is known, so the plan must survive both years. '+(2*s.fall)+' blocks do that with none left idle.',
  real:'A plan that survives either result does not need a date.'},
};
export const figures={
 calls:{chance:3,hits:8,show:['chance']},
 years:{big:true,cash:0,fall:1,show:['cash']},
};
export const button='Play it out';
export const settings=s=>shown([
 options('chance','Stated odds',['1 in 4','1 in 3','1 in 2','2 in 3']),
 toggle('big','Loan','Small','Big'),
 options('cash','Cash held',['None','1','2','3','4']),
],s);
export function timeline(g,c){return c.hits?calls(g,c):years(g,c)}
function calls(g,c){
 const r=record(c);
 const at=i=>[-3+(i%4)*2,0,-2.2+Math.floor(i/4)*2];
 // which of the 12 years brought a recession: spread out, not sorted
 const order=[4,9,1,7,11,2,6,0,10,3,8,5];
 const tiles=Array.from({length:12},(_,i)=>{const o=g.slab(at(i)[0],at(i)[2],1.6,1.5,C.mist,.2);return o});
 const marks=Array.from({length:r.expected},(_,k)=>{const i=order[k];const o=g.group(at(i)[0],.24,at(i)[2]);g.box(o,1.3,.07,.14,.03,g.mat(C.mute),0,0,-.6);g.box(o,1.3,.07,.14,.03,g.mat(C.mute),0,0,.6);return o});
 const said=g.label('Each tile is one call',0,0,-4.3),tally=g.label('',0,0,3.9);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.fits,'Twelve calls, made in different years. The frames show how many the odds expect.',[
  a=>{marks.forEach(o=>{if(a)g.hop(o)});said.set('Odds expect '+r.expected+' of 12');return 'These odds expect about '+r.expected+' recessions in 12 calls.'},
  a=>{for(let k=0;k<c.hits;k++){const o=tiles[order[k]];o.m.color.set(C.gold);if(a)g.hop(o)}tally.set('Recessions: '+c.hits+' of 12');return 'Gold tiles are the years a recession did come.'},
  ()=>r.fits?'The record matches the odds, although many single calls had no recession.':'The record and the stated odds do not match.',
 ],1000);
}
function years(g,c){
 const r=shop(c),X=[-2.8,2.8];
 X.forEach((x,i)=>{g.slab(x,0,3.6,3.4,i?C.blush:C.mint,.1);g.label(i?'Recession':'Good year',x,0,-3)});
 const shops=X.map(x=>{const o=g.group(x,.1,-.4);g.box(o,1.8,1,1.2,.06,g.mat(C.wood),0,.5,0);g.box(o,2.1,.22,1.4,.05,g.mat(C.cyan),0,1.15,0);return o});
 const blocks=X.map(x=>Array.from({length:c.cash},(_,i)=>g.disc(x-1.2+i*.8,.15,1.1,.34,.3,C.green)));
 const need=g.label('',2.8,0,3),loan=g.label((c.big?'Big':'Small')+' loan',-2.8,0,3);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.survives,'Nobody knows which of these two years is coming.',[
  ()=>{loan.set((c.big?'Big':'Small')+' loan','blue');return 'In the good year, sales cover the loan either way.'},
  a=>{need.set('Needs '+r.need,r.survives?'':'bad');blocks[1].slice(0,r.need).forEach(o=>{if(a)g.tween(500,q=>o.scale.setScalar(1-q*.999));else o.visible=false});return 'In a recession sales fall, and cash has to fill the hole.'},
  a=>{if(!r.survives){if(a)g.tween(500,q=>shops[1].scale.y=1-.8*q);else shops[1].scale.y=.2}
   return !r.survives?'The cash runs out. The shop survives only if no recession comes.':r.idle>0?'It survives both, with some cash left idle.':'It survives both, with no cash left over.'},
 ],1000);
}
export const miss={
 odds:(s,c)=>'Those odds expect about '+record(c).expected+' recessions in 12 calls, but '+c.hits+' came.',
 plan:(s,c)=>{const r=shop(c);return !c.big?'The owner wants the big loan. A small one does not answer the question.':!r.survives?'In a recession the shop needs '+r.need+' blocks and holds '+c.cash+', so it fails.':'It survives, but holds '+r.idle+' more than it needs. The case asks for no extra.'},
};
