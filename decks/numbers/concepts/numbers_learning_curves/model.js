// Identical units made in runs against big one-off projects, and what a plan assumes about future price.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const RUNS=3;
// Illustrative prices, 10 at the start. Only repeated, identical units reliably carry lessons on.
export function curve({design='same',count='many'}){
 const learns=design==='same'&&count==='many';
 return {learns,price:[0,1,2,3].map(i=>learns?Math.round(10*.75**i*10)/10:10)};
}
// The future either keeps falling or levels off; a plan is safe only if it looked at both.
export function plan({assume='fixed',future='falls'}){
 const seen={fixed:['flat'],falling:['falls'],both:['falls','flat']}[assume];
 return {seen,covered:seen.includes(future),robust:seen.length===2};
}
export const tasks={
 repeat:{
  make:r=>({task:'repeat',...pick(r,[{design:'changed',count:'few'},{design:'changed',count:'many'},{design:'same',count:'few'}]),show:['design','count']}),
  q:()=>'Make lessons from each unit carry on to the next, so cost can fall.',
  solved:(s,c)=>curve(c).learns,
  answer:()=>({design:'same',count:'many'}),
  why:()=>'The same unit made many times lets a fix help the next batch. A few large projects changed on site rarely repeat.',
  real:'Even repeated production does not guarantee that prices keep falling.'},
 plan:{
  make:r=>({task:'plan',future:pick(r,['falls','flat']),assume:pick(r,['fixed','falling']),show:['assume']}),
  q:()=>'A young product is made in ever larger numbers. Nobody knows whether its price will keep falling. Make the plan hold either way.',
  solved:(s,c)=>plan(c).robust,
  answer:()=>({assume:'both'}),
  why:()=>'One held price can look far too dear later, and one falling path can be too hopeful. Testing both shows what depends on it.',
  real:'A past learning rate informs a plan but does not fix the future.'},
};
export const miss={
 repeat:(s,c)=>c.design!=='same'?'Each project was altered on site, so what one crew learned often did not fit the next one.'
  :'Only a few units were built. There were too few repeats for lessons to build up.',
 plan:(s,c)=>c.assume==='fixed'?'The plan held today’s price for twenty years. It never looked at what follows if cost keeps falling.'
  :'The plan counted on the price falling and never looked at what follows if it levels off.',
};
export const figures={doubling:{design:'same',count:'many',show:['design']}};
export const button='Build more';
export const settings=s=>shown([
 choices('design','Each unit',{same:'Same design',changed:'Changed on site'}),
 choices('count','How many',{few:'A few',many:'Many'}),
 choices('assume','Plan for',{fixed:'Fixed price',falling:'Falling price',both:'Both paths'}),
],s);
const col=(g,x,z,h,colour)=>{const o=g.group(x,.08,z);g.box(o,.7,h,.7,.04,g.mat(colour),0,h/2,0);return o};
function factory(g,c){
 const r=curve(c),panels=c.design==='same',n=c.count==='many'?[4,8,16,32]:[1,2,3,4];
 g.slab(-2.4,0,5,3.4,C.floor,.08);g.slab(3,0,4,3.4,C.mist,.08);
 g.label(panels?'Identical units':'One-off sites',-2.4,0,2.6);g.label('Unit cost',3,0,2.6);
 const tag=g.label('',0,0,-3.6,'num none');
 let made=0;
 const unit=(a)=>{const i=made++;
  const o=g.group(-4.4+(i%8)*.55,.1,-1.3+Math.floor(i/8)*.75);
  if(panels){g.box(o,.46,.1,.62,.02,g.mat(C.night),0,.05,0)}else{o.position.set(-4+(i%3)*1.5,.1,-.8+Math.floor(i/3)*1.5);g.box(o,.9,.6+(i%3)*.3,.9,.2,g.mat([C.steel,C.wood,C.lilac,C.blush][i%4]),0,.4,0)}
  if(a)g.hop(o)};
 const events=r.price.map((p,i)=>a=>{
  const want=panels?n[i]:i+1;while(made<Math.min(want,panels?32:4))unit(a);
  const o=col(g,1.6+i*.9,0,p*.28,r.learns?C.green:C.grey);if(a)g.hop(o);
  tag.set('Cost '+p,'num');
  return i===0?'The first '+(panels?'units':'project')+' set the starting cost, 10.':r.learns?'Lessons from earlier units lower the next ones.':panels?'Too few repeats to learn from.':'Each site is different, so little carries over.';
 });
 events.push(()=>r.learns?'Cost stepped down as the same unit was made again and again.':'Cost did not step down. Repetition of the same thing was missing.');
 return steps(r,c.task?tasks.repeat.solved(c,c):r.learns,'Watch what gets repeated, and what each new column costs.',events,900);
}
function planning(g,c){
 const r=plan(c),paths={flat:[10,10,10,10],falls:[10,7.5,5.6,4.2]};
 for(const [k,x] of [['flat',-2.6],['falls',2.6]]){
  g.slab(x,0,4.2,2,r.seen.includes(k)?C.pale:C.floor,.08);g.label(k==='flat'?'Price stays':'Price falls',x,0,2.2);
 }
 const tag=g.label('',0,0,-3.6,'num none');
 const draw=(k,x,colour,a)=>paths[k].forEach((p,i)=>{const o=col(g,x-1.4+i*.93,0,p*.28,colour);if(a)g.hop(o)});
 const events=[
  a=>{r.seen.forEach(k=>draw(k,k==='flat'?-2.6:2.6,C.blue,a));return 'Blue columns are the price paths the plan looked at.'},
  a=>{draw(c.future,c.future==='flat'?-2.6:2.6,r.covered?C.green:C.red,a);tag.set(c.future==='flat'?'It stayed':'It fell','num');return 'Years later, this is what happened to the price.'},
  ()=>r.robust?'Both paths were tested, so either outcome was in view.':r.covered?'This time the guess fit, but the other outcome was never tested.':'The plan never looked at this outcome.',
 ];
 return steps(r,c.task?tasks.plan.solved(c,c):r.robust,'The planner looks ahead twenty years. The future is still hidden.',events,1100);
}
export const timeline=(g,c)=>c.task==='plan'?planning(g,c):factory(g,c);
