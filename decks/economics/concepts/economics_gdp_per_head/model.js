import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Output per head is 10. What reaches the middle resident household depends on who owns it and how it is shared.
export function flows({owner,split}){
 const home=owner==='home'?10:4,middle=Math.round(home*(split==='even'?1:.4));
 return {head:10,home,middle};
}
// Ten residents; commuters sleep abroad. Each worker produces 2.
export function border({commuters,residents=10}){
 return {output:2*(residents+commuters),head:2*(residents+commuters)/residents};
}
export const tasks={
 middle:{
  make(r){const goal=pick(r,['full','few']);return {task:'middle',goal,owner:'abroad',split:goal==='full'?'top':'even',show:['owner','split']}},
  q:s=>s.goal==='full'?'Output per head is 10. Arrange things so the middle household gets its full 10.':'Output per head is 10. Keep the income at home but leave the middle household behind.',
  solved:(s,c)=>s.goal==='full'?flows(c).middle===10:c.owner==='home'&&c.split==='top',
  answer:s=>s.goal==='full'?{owner:'home',split:'even'}:{owner:'home',split:'top'},
  why:s=>s.goal==='full'?'The middle gets 10 only when output belongs to residents and is shared evenly.':'Income can stay in the country and still go mostly to a few, so the middle gets little.',
  real:'Median household income follows the household in the middle.'},
 commute:{
  make(r){return {task:'commute',target:pick(r,[3,4]),commuters:0,show:['commuters']}},
  q:s=>'Each worker makes 2. A country has 10 residents. Make output per head exactly '+s.target+'.',
  solved:(s,c)=>border(c).head===s.target,
  answer:s=>({commuters:s.target===3?5:10}),
  why:s=>'Commuters add output but not residents, so output per head becomes '+s.target+' without anyone working harder.',
  real:'Part of that output leaves again as commuters’ wages.'},
};
export const miss={
 middle:(s,c)=>{const r=flows(c);return 'Residents receive '+r.home+' per head and the middle household '+r.middle+', while output per head still reads 10.'},
 commute:(s,c)=>'With '+c.commuters+' commuters, output per head is '+border(c).head+', not '+s.target+'. Commuters count in output but not in residents.',
};
export const figures={flow:{owner:'abroad',split:'even',show:['owner']}};
export const button='Follow the money';
export const settings=s=>shown([
 choices('owner','Factory owned',{home:'At home',abroad:'Abroad'}),
 choices('split','Shared',{even:'Evenly',top:'Mostly top'}),
 ['commuters','Commuters',[[0,'0'],[5,'5'],[10,'10']]],
],s);

export function timeline(g,c){
 if(c.task==='commute'){
  const r=border(c);
  g.link([1,-5],[1,4.5],C.gold,.4);g.label('Border',1,0,-6.2);
  g.slab(-2.6,-2.8,5,2.4,C.steel,.5);g.label('Factory',-2.6,0,-5.4);
  for(let i=0;i<10;i++)g.person(-4.6+(i%5)*.9,.8+Math.floor(i/5)*1.5,C.blue).scale.setScalar(.7);
  g.label('10 residents',-2.8,0,4.8);
  const comm=[];for(let i=0;i<c.commuters;i++){const p=g.person(2.6+(i%4)*.8,-.5+Math.floor(i/4)*1.4,C.purple);p.scale.setScalar(.7);comm.push(p)}
  if(c.commuters)g.label('Commuters',3.9,0,4.8);
  const tag=g.label('',3.4,0,-3.4);
  return steps(r,tasks.commute.solved(c,c),'Commuters sleep abroad and work here. Watch the output per head.',[
   a=>{comm.forEach((p,i)=>place(g,p,-4.4+(i%5)*.9,.5,-2.8+Math.floor(i/5)*.9,a));return c.commuters?'By day the commuters join the factory.':'Only residents work here.'},
   ()=>{tag.set('Output '+r.output,'pill');return 'Output counts every worker inside the border: '+r.output+'.'},
   ()=>{tag.set('Per head '+r.head,'pill blue');return 'It is divided by the 10 residents only: '+r.head+' per head.'},
  ],1200);
 }
 const r=flows(c);
 g.slab(-2.8,-3.2,4,2,C.steel,1);g.label('Factory',-2.8,0,-5.6);
 g.link([.9,-5],[.9,4.5],C.gold,.3);g.label('Abroad',3.5,0,-5.6);
 g.slab(3.4,-3,2.8,2,C.mist);
 const homes=[0,1,2,3,4].map(i=>{const p=g.person(-4.6+i*1.1,1.8,i===2?C.pink:C.mute);return p});
 g.label('Middle home',-2.4,0,4.6);
 const head=g.label('Per head 10',-2.8,0,-1.3,'pill'),mid=g.label('',3.3,0,2.6);
 return steps(r,c.task?tasks.middle.solved(c,c):r.middle===10,'The factory’s output counts as 10 per head. Follow the coins.',[
  a=>{if(c.owner==='abroad')for(let i=0;i<6;i++){const o=g.ball(-2.8+i*.3,1.4,-3.2,C.gold,.24);place(g,o,2.4+(i%3)*.8,.4,-3.4+Math.floor(i/3)*.8,a)}return c.owner==='abroad'?'Profits go to foreign owners.':'The profits stay with residents.'},
  a=>{const n=r.home;homes.forEach((p,i)=>{const share=c.split==='even'?n/10:i===4?n/3:n/25;const o=g.disc(p.position.x,0,p.position.z+.9,.3,Math.max(.1,share*1),C.gold);if(a)g.hop(o)});return c.split==='even'?'What is left is shared evenly.':'What is left goes mostly to one house.'},
  ()=>{mid.set('Middle gets '+r.middle,'pill '+(r.middle===10?'green':'bad'));return 'Output per head says 10. The middle home receives '+r.middle+'.'},
 ],1200);
}
