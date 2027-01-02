// A wired village in the evening, and a signal that reaches people who still are not online.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
export function evening({hours='few',stove='wood'}){return {fridge:hours==='all',smoke:stove==='wood'}}
export function online({barrier='phone',fix='none'}){return {online:fix===barrier}}
export const tasks={
 serve:{
  make:r=>({task:'serve',...pick(r,[{hours:'few',stove:'wood'},{hours:'all',stove:'wood'},{hours:'few',stove:'clean'}]),show:['hours','stove']}),
  q:()=>'Every house already has a wire. Keep the shop fridge cold all evening and get the cooking smoke out of the homes.',
  solved:(s,c)=>evening(c).fridge&&!evening(c).smoke,
  answer:()=>({hours:'all',stove:'clean'}),
  why:()=>'A fridge needs power that stays on, and smoke comes from the cooking fire. A wire alone fixes neither.',
  real:'What counts as access depends on how it is defined.'},
 signal:{
  make:r=>({task:'signal',barrier:pick(r,['phone','skills']),fix:'mast',show:['fix']}),
  q:s=>'The signal already reaches this person, who '+(s.barrier==='phone'?'cannot afford a suitable phone and data':'has a phone and data but does not know how to use them')+'. Get them online.',
  solved:(s,c)=>online(c).online,
  answer:s=>({fix:s.barrier}),
  why:s=>'Coverage was never the gap. Here the barrier is '+(s.barrier==='phone'?'the cost of a phone and data':'skill')+', so that is what has to change.',
  real:'Having no reason to go online can be another barrier.'},
};
export const miss={
 serve:(s,c)=>c.hours!=='all'?'Power still cuts out for much of the evening, so the fridge warms although the wire is there.'
  :'The power now lasts, but cooking is still done over wood indoors, and the smoke stays.',
 signal:(s,c)=>c.fix==='mast'?'A stronger mast reaches further, but this person was already within range. Nothing changed for them.'
  :c.fix==='none'?'Nothing was changed, so the barrier that kept this person offline is still there.'
  :'That removes a barrier this person did not have. The one they do have remains.',
};
export const figures={village:{hours:'few',stove:'wood',show:['hours']}};
export const button='Evening falls';
export const settings=s=>shown([
 choices('hours','Power supply',{few:'A few hours',all:'All evening'}),
 choices('stove','Cooking on',{wood:'Wood fire',clean:'Clean stove'}),
 choices('fix','Change',{none:'Nothing',mast:'Bigger mast',phone:'Phone and data',skills:'Lessons'}),
],s);
const house=(g,x,z)=>{const o=g.group(x,0,z);g.box(o,1.6,1,1.1,.05,g.mat(C.wood),0,.5,0);g.box(o,1.2,1.2,1.2,.04,g.mat(C.brown),0,1,0).rotation.z=Math.PI/4;return o};
function village(g,c){
 const r=evening(c),xs=[-3.6,0,3.6];
 xs.forEach(x=>house(g,x,-1.6));
 g.link([-4.6,-.4],[4.6,-.4],C.night,.1);
 const bulbs=xs.map(x=>g.ball(x,.55,-.85,C.grey,.24));
 g.slab(-2.6,2.3,1.6,1.4,C.mist,.1);const fridge=g.box(g.group(-2.6,0,2.3),1,1.5,.8,.1,g.mat(C.white),0,.9,0);
 g.disc(2.6,.05,2.3,.6,.2,c.stove==='wood'?C.brown:C.steel);
 g.label('Shop fridge',-2.6,0,3.9);g.label('Kitchen',2.6,0,3.9);
 const events=[
  a=>{bulbs.forEach(b=>{b.m.color.set(C.gold);if(a)g.hop(b)});return 'The wire is live. Bulbs light in every house.'},
  a=>{if(!r.fridge){bulbs.forEach(b=>b.m.color.set(C.grey));fridge.material=g.mat(C.blush);cross(g,-2.6,2,2.9,.7).rotation.x=.9;return 'After a few hours the power cuts. The fridge warms.'}
   return 'The power stays on, and the fridge stays cold.'},
  a=>{if(r.smoke){for(let i=0;i<5;i++){const s=g.ball(2.6+(i%2)*.4-.2,.6+i*.38,2.3-i*.18,C.off,.2+i*.04);if(a)g.hop(s)}return 'Cooking on wood still fills the home with smoke.'}
   const f=g.ball(2.6,.5,2.3,C.cyan,.2);if(a)g.hop(f);return 'A clean stove cooks without the smoke.'},
 ];
 return steps(r,c.task?tasks.serve.solved(c,c):r.fridge,'Every house is counted as connected. Watch what actually works.',events,1100);
}
function mast(g,c){
 const r=online(c),tall=c.fix==='mast';
 g.box(g.group(-3.8,0,-1.6),.25,tall?3.4:2.4,.25,.04,g.mat(C.dark),0,tall?1.7:1.2,0);
 for(let i=1;i<=(tall?4:3);i++)g.disc(-3.8+i*1.7,.02,-1.6+i*.5,.3,.05,C.sky);
 g.label('Mast',-3.8,0,-.1);
 const p=g.person(1.3,.8,C.cyan);g.label(c.barrier==='phone'?'No phone or data':'Never learned how',1.3,0,2.4);
 const tag=g.label('',0,0,3.9,'num none');
 const events=[
  ()=>'The signal already reaches this person’s home.',
  a=>{if(c.fix==='phone'){const o=g.box(g.group(2.5,.9,.8),.4,.75,.1,.04,g.mat(C.night),0,0,0);if(a)g.hop(p);return 'A suitable phone and data are provided.'}
   if(c.fix==='skills'){g.person(2.9,.8,C.purple);return 'Someone teaches how to use it.'}
   return c.fix==='mast'?'A bigger mast is built.':'Nothing is changed.'},
  a=>{tag.set(r.online?'Online':'Still offline','num');if(r.online){const dot=g.ball(1.3,2.5,.8,C.green,.28);if(a)g.hop(dot)}return r.online?'The barrier that mattered is gone.':'Coverage is there, and this person is still offline.'},
 ];
 return steps(r,c.task?tasks.signal.solved(c,c):r.online,'A dotted trail is the mobile signal. Watch the person it reaches.',events,1100);
}
export const timeline=(g,c)=>c.task==='signal'?mast(g,c):village(g,c);
