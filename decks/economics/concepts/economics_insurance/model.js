// A pool of members ordered by expected cost, then studies of different size looking for a small effect.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const COST=[1,2,3,4,5,6];
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
// Each price rise sends away members whose expected cost is well below the price.
export function pool({all,raise}){
 const rounds=[COST];
 let price=raise?4:3.5;
 for(let i=0;i<3;i++){
  const now=rounds.at(-1),stay=all||!raise?now:now.filter(v=>v>=price-1);
  rounds.push(stay);price=mean(stay)+1;
 }
 const left=rounds.at(-1);
 return {rounds,left,average:mean(left),unravels:left.length<=2};
}
// A study finds a change only if it is big enough to see through the noise of its size.
export function study({large,effect}){return {found:effect&&large,effect}}
export const tasks={
 keep:{
  make(r){const want=pick(r,['unravel','stay']);return {task:'keep',want,all:want==='unravel',raise:false,show:['all','raise']}},
  q:s=>s.want==='unravel'?'Make this pool unravel until only the costliest members are left.':'The price goes up. Keep every member in the pool all the same.',
  solved:(s,c)=>c.raise&&c.all===(c.want==='stay'),
  answer:s=>({all:s.want==='stay',raise:true}),
  why:s=>s.want==='unravel'?'When joining is optional, each rise pushes out those who gain least, and the average cost climbs.':'A whole group or a joining rule stops healthy members leaving, although some pay more than they would choose.',
  real:'The price of stopping the exit is that some pay for cover they would not choose.'},
 study:{
  make(r){const want=pick(r,['miss','see']);return {task:'study',want,large:want==='miss',effect:false,show:['large','effect']}},
  q:s=>s.want==='miss'?'Build a study that finds no clear change although insurance does have a modest effect.':'Build a study able to detect a modest real effect.',
  solved:(s,c)=>c.effect&&c.large===(c.want==='see'),
  answer:s=>({large:s.want==='see',effect:true}),
  why:s=>s.want==='miss'?'A small study’s range is wide enough to hide a modest effect.':'A large study narrows the range enough to separate a modest effect from none.',
  real:'No clear change in one measure does not show that insurance does nothing.'},
};
export const figures={
 exit:{all:false,raise:true,show:['all']},
 range:{large:false,effect:true,show:['large']},
};
export const button='Run the year';
export const settings=s=>shown([
 toggle('all','Joining','Optional','Required'),
 toggle('raise','Price','Held','Raised'),
 toggle('large','Study','Small','Large'),
 toggle('effect','True effect','None','Modest'),
],s);
export function timeline(g,c){return c.large!=null?range(g,c):members(g,c)}
function members(g,c){
 const r=pool(c),cols=[C.mint,C.cyan,C.sky,C.lilac,C.purple,C.night];
 g.slab(0,-.6,10.6,2.6,C.mist,.1);
 const people=COST.map((v,i)=>{const p=g.person(-4.4+i*1.76,-.6,cols[i]);g.label(String(v),-4.4+i*1.76,0,-2.9,'num');return p});
 g.label('Expected cost',0,0,-4.6);
 const tag=g.label('Members 6',-2.4,0,3.9),avg=g.label('Average 3.5',2.4,0,3.9);
 const events=[1,2,3].map(i=>a=>{
  const stay=r.rounds[i];
  COST.forEach((v,k)=>{if(!stay.includes(v)){const to=[people[k].position.x,0,2.1];if(a&&r.rounds[i-1].includes(v))g.move(people[k],to,550,.5);else people[k].position.set(...to)}});
  tag.set('Members '+stay.length,stay.length<6?'bad':'');avg.set('Average '+mean(stay).toFixed(1),mean(stay)>3.5?'bad':'');
  const gone=r.rounds[i-1].length-stay.length;
  return 'Year '+i+': '+(gone?'the healthiest leave, so the average climbs.':'nobody else leaves.');
 });
 events.push(()=>r.unravels?'Only the costliest remain. The pool has unravelled.':'The pool holds together.');
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.unravels,'Six members, from healthy to costly. Those who step forward have left.',events,850);
}
function range(g,c){
 const r=study(c),half=c.large?.9:3.4,mid=c.effect?1.8:0;
 g.slab(0,0,10,.5,C.floor,.1);
 const zero=g.group(-1,0,0);g.box(zero,.14,1.7,.14,.03,g.mat(C.dark),0,.85,0);
 g.label('No change',-1,0,-2.5);
 const dots=Array.from({length:c.large?40:8},(_,i)=>g.ball(-1+mid+Math.sin(i*7.3)*(c.large?1.8:2.8),.35,1.2+((i*5)%8)*.22,C.purple,.14));
 dots.forEach(o=>o.visible=false);
 const bar=g.group(-1+mid,.9,0);g.box(bar,half*2,.3,.5,.08,g.mat(C.blue),0,0,0);bar.visible=false;
 g.label('Study’s likely range',0,0,4.6);
 const tag=g.label('',1.5,0,-4.4);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.found,'Each dot is a person studied. The post marks no change.',[
  a=>{dots.forEach(o=>{o.visible=true;if(a)g.hop(o)});return (c.large?'Many':'Few')+' people are studied, and they vary a lot.'},
  a=>{bar.visible=true;if(a)g.tween(550,q=>bar.scale.x=.05+.95*q);return c.large?'Many people give a narrow range.':'Few people give a wide range.'},
  a=>{const over=Math.abs(mid)<half;tag.set(over?'No clear change':'Clear change',over?'':'green');if(over&&a)g.shake(zero);
   return over?(c.effect?'The range covers the post, although a real effect exists.':'The range covers the post. There was no effect.'):'The range clears the post, so the effect is detected.'},
 ],950);
}
export const miss={
 keep:(s,c)=>!c.raise?'The price was held, so nobody has a new reason to leave. The case needs a rise.':c.want==='unravel'?'With joining required, healthy members cannot leave, so the pool does not unravel.':'Joining is optional, so the healthiest leave and the average cost climbs.',
 study:(s,c)=>!c.effect?'There is no true effect in this setup, so it cannot show what a study does with a real one.':c.want==='miss'?'A large study is narrow enough to detect this effect, so it does find a change.':'A small study has a range so wide that the modest effect is hidden.',
};
